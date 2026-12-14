#Requires -Version 7.0

[CmdletBinding(SupportsShouldProcess)]
param(
    [Parameter(Mandatory)]
    [ValidatePattern('^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$')]
    [string] $Version,

    [Parameter(Mandatory)]
    [ValidateNotNullOrEmpty()]
    [string] $Message,

    [string[]] $Files,
    [switch] $BrowserTests,
    [ValidateRange(1, 20)]
    [int] $TimeoutMinutes = 8
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$root = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$releaseVersion = $Version.TrimStart('v', 'V')
$tag = "v$releaseVersion"
$tagRef = "refs/tags/$tag"
$branchRef = 'refs/heads/main'
$remoteRef = 'refs/remotes/origin/main'
$footer = [regex]'(?i)<footer\b[^>]*>\s*(TeachAI|LearnAI)(?:\s|&nbsp;)*\/(?:\s|&nbsp;)*(\d+\.\d+\.\d+)'
$manifest = Get-Content -Raw -Encoding utf8 -LiteralPath (Join-Path $PSScriptRoot 'release.json') | ConvertFrom-Json
$publicFiles = @($manifest.site) + @($manifest.offline) + @($manifest.development)
$privateNote = 'docs/neuron-v1.4.3-handoff.md'
$archiveBranch = "refs/heads/archive/local-before-$tag"
$releaseDir = Join-Path $root ".work/releases/$tag"
$assetName = "TeachAI-$releaseVersion-offline.zip"
$assetPath = Join-Path $releaseDir $assetName

function Invoke-Git {
    & git -C $root --literal-pathspecs @args
    if ($LASTEXITCODE -ne 0) { throw "Git $($args[0]) failed (exit $LASTEXITCODE)." }
}

# Build a release tree from a specified parent without staging anything in the user's index.
function New-ReleaseTree([string] $Parent, [string] $IndexFile) {
    $previousIndex = $env:GIT_INDEX_FILE
    try {
        $env:GIT_INDEX_FILE = $IndexFile
        Invoke-Git read-tree $Parent
        $entries = @($releaseFiles | Where-Object {
            (Test-Path -LiteralPath (Join-Path $root $_) -PathType Leaf) -or (Invoke-Git ls-files '--' $_)
        })
        Invoke-Git add -A '--' @entries
        Invoke-Git write-tree
    }
    finally { $env:GIT_INDEX_FILE = $previousIndex }
}

function Invoke-GitHub([string] $Endpoint, [string] $Method = 'Get', $Body = $null, [switch] $AllowMissing) {
    $parameters = @{
        Uri = "$api/$Endpoint"
        Method = $Method
        Headers = $headers
        TimeoutSec = 20
        MaximumRedirection = 0
        SkipHttpErrorCheck = $true
        StatusCodeVariable = 'status'
    }
    if ($null -ne $Body) {
        $parameters.ContentType = 'application/json; charset=utf-8'
        $parameters.Body = $Body | ConvertTo-Json -Compress
    }
    try { $result = Invoke-RestMethod @parameters }
    catch { throw "Cannot reach the GitHub API endpoint '$Endpoint'. Check the terminal's network access." }
    if ($status -eq 404 -and $AllowMissing) { return $null }
    if ($status -lt 200 -or $status -ge 300) {
        throw "GitHub $Method $Endpoint returned HTTP $status. Check repository permissions and Pages settings."
    }
    return $result
}

function Wait-Pages([string] $Commit, [string] $Site) {
    $deadline = [DateTime]::UtcNow.AddMinutes($TimeoutMinutes)
    $built = $false
    do {
        if (-not $built) {
            $deployment = Invoke-GitHub "pages/deployments/$Commit" -AllowMissing
            if ($deployment.status -in @('succeed', 'success')) { $built = $true }
            elseif ($deployment.status -in @('failed','failure','error','errored','cancelled','canceled')) {
                throw "Pages deployment for $Commit ended with status $($deployment.status)."
            }
            if (-not $built) {
                $build = Invoke-GitHub 'pages/builds?per_page=10' -AllowMissing |
                    Where-Object { $_.commit -eq $Commit } | Select-Object -First 1
                if ($build.status -eq 'built') { $built = $true }
                elseif ($build.status -eq 'errored') { throw "Pages could not build $Commit." }
            }
        }
        if ($built) {
            $ready = $true
            foreach ($app in 'TeachAI','LearnAI') {
                try {
                    $url = [Uri]::new([Uri] $Site, "$app/?release=$Commit")
                    $result = Invoke-WebRequest -Uri $url -TimeoutSec 15 -SkipHttpErrorCheck
                    $match = $footer.Match([string] $result.Content)
                    if ($result.StatusCode -ne 200 -or $match.Groups[1].Value -cne $app -or
                        $match.Groups[2].Value -ne $releaseVersion) { $ready = $false }
                }
                catch { $ready = $false }
            }
            if ($ready) { return }
        }
        Start-Sleep -Seconds 8
    } while ([DateTime]::UtcNow -lt $deadline)
    throw "Both Pages entry points have not served $tag from $Commit. Retry with the identical version and message."
}

function Invoke-Check([string] $Tool, [string[]] $Arguments) {
    & $Tool @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Check failed: $Tool $($Arguments -join ' ')" }
}

function Assert-Unstaged([string] $ExpectedHead) {
    if ((Invoke-Git rev-parse HEAD) -ne $ExpectedHead -or
        (Invoke-Git symbolic-ref --quiet HEAD) -ne $branchRef) { throw 'HEAD changed during release.' }
    & git -C $root diff --cached --quiet HEAD
    if ($LASTEXITCODE -ne 0) { throw 'The index has staged work. It was not changed.' }
}

function Publish-OfflineKit($Release) {
    $already = $Release.assets | Where-Object { $_.name -ceq $assetName } | Select-Object -First 1
    if ($already) {
        if ($already.state -ne 'uploaded' -or $already.size -le 0) { throw 'Existing asset is incomplete.' }
        Write-Host "Keeping the existing asset $($already.browser_download_url)"
        return
    }
    $upload = "https://uploads.github.com/repos/$repository/releases/$($Release.id)/assets?name=$assetName"
    $asset = Invoke-RestMethod -Uri $upload -Headers $headers -Method Post -ContentType 'application/zip' -InFile $assetPath -TimeoutSec 150 -MaximumRedirection 0
    $digest = 'sha256:' + (Get-FileHash -LiteralPath $assetPath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($asset.state -ne 'uploaded' -or $asset.size -ne (Get-Item -LiteralPath $assetPath).Length -or
        ($asset.digest -and $asset.digest -ne $digest)) { throw 'Uploaded asset validation failed.' }
    Write-Host $asset.browser_download_url
}

if ([string]::IsNullOrWhiteSpace($Message)) { throw 'The commit message is empty.' }
if ((Invoke-Git rev-parse --show-toplevel) -ne ($root -replace '\\', '/')) { throw 'Unexpected worktree.' }
if (Invoke-Git ls-files --unmerged) { throw 'Resolve the Git conflicts before releasing.' }
$localHead = Invoke-Git rev-parse HEAD
Assert-Unstaged $localHead
if ((Get-Content -LiteralPath (Join-Path $root 'package.json') -Raw | ConvertFrom-Json).version -ne $releaseVersion) {
    throw 'Set package, lock, both footers and cache versions together before releasing.'
}
# Use the reviewed manifest by default. A partial selection still has to build
# a complete, verified release with the exact same public file set.
$allowed = $publicFiles + @($manifest.retired)
$releaseFiles = if ($Files) { @($Files | Select-Object -Unique) } else { $allowed }
$releaseFiles = @($releaseFiles)
foreach ($file in $releaseFiles) {
    if ($file -cnotin $allowed -or $file -match '(^/|\\|:|(^|/)\.\.(/|$)|[\x00-\x1f])') {
        throw "Unapproved release path: $file"
    }
}
$check = @('tests/site.cjs')
Push-Location -LiteralPath $root
try { Invoke-Check 'node' $check } finally { Pop-Location }
if (-not $PSCmdlet.ShouldProcess("origin/main, $tag, Pages and offline kit", "Test and publish $releaseVersion")) { return }

$remoteUrl = Invoke-Git config --get remote.origin.url
if ($remoteUrl -notmatch '^https://github\.com/(?<owner>[a-zA-Z0-9-]+)/(?<repo>[a-zA-Z0-9._-]+?)(?:\.git)?/?$') {
    throw 'The origin remote must be an HTTPS GitHub repository.'
}
$repository = "$($Matches.owner)/$($Matches.repo)"
$api = "https://api.github.com/repos/$repository"
$headers = @{
    Accept = 'application/vnd.github+json'
    'X-GitHub-Api-Version' = '2026-03-10'
    'User-Agent' = 'TeachAI-release'
}

$oldPrompt = $env:GIT_TERMINAL_PROMPT
$oldInteractive = $env:GCM_INTERACTIVE
$oldNodePath = $env:NODE_PATH
$env:GIT_TERMINAL_PROMPT = '0'
$env:GCM_INTERACTIVE = 'Never'
$oldTest = $env:TEACHAI_TEST_URL
$oldShots = $env:TEACHAI_SHOTS
$tempDir = $null
try {
    if ($repository -ne 'Asditus/AI_oktatas') { throw "Unexpected deployment repository: $repository" }
    $env:TEACHAI_TEST_URL = $null
    Write-Host "Checking origin/main for $tag..."
    $previousRemote = Invoke-Git rev-parse $remoteRef
    Invoke-Git fetch --no-tags origin ("${branchRef}:${remoteRef}")
    $remoteHead = Invoke-Git rev-parse $remoteRef

    # Reuse the HTTPS credential without displaying it or passing it as a CLI argument.
    $token = $env:GH_TOKEN
    if (-not $token) {
        $record = "protocol=https`nhost=github.com`npath=$repository.git`n`n" |
            & git -C $root credential fill 2>$null
        if ($LASTEXITCODE -eq 0) {
            $token = ($record | Where-Object { $_ -clike 'password=*' } | Select-Object -First 1) -creplace '^password=', ''
        }
        $record = $null
    }
    if (-not $token) { throw 'Sign in to GitHub with Git Credential Manager, or supply GH_TOKEN for the release API.' }
    $headers.Authorization = "Bearer $token"
    $token = $null
    $pages = Invoke-GitHub 'pages'
    if ($pages.source.branch -ne 'main' -or $pages.source.path -ne '/' -or $pages.build_type -ne 'legacy') {
        throw 'GitHub Pages must publish from the root of main for this release script.'
    }

    $remoteTags = @(Invoke-Git ls-remote --tags origin $tagRef "$tagRef^{}")
    $remoteTag = if ($remoteTags.Count) { ($remoteTags[-1] -split '\s+')[0] }
    $localTag = Invoke-Git tag --list $tag
    if ($localTag -and -not $remoteTag) { throw "The local tag $tag already exists. Choose a new version." }


    if ($remoteTag -and $remoteTag -ne $remoteHead) { throw "The remote tag $tag is not the tip of main." }
    if ($previousRemote -ne $remoteHead -and -not $remoteTag) { throw 'Remote advanced. Review origin/main and reconcile changes first.' }
    $base = if ($remoteTag -and $localHead -ne $remoteHead) { Invoke-Git rev-parse "$remoteHead^" } else { $remoteHead }
    $extra = @(Invoke-Git diff --name-only $base $localHead | Where-Object { $_ -cne $privateNote })
    if ($extra.Count) { throw "Local and remote base files differ: $($extra -join ', ')" }
    $tempDir = Join-Path $releaseDir ([guid]::NewGuid().ToString('N'))
    [void] [IO.Directory]::CreateDirectory($tempDir)
    $publishTree = New-ReleaseTree $remoteHead (Join-Path $tempDir 'release.index')
    $paths = @(Invoke-Git ls-tree -r --name-only $publishTree)
    $unexpected = @(Compare-Object $publicFiles $paths -CaseSensitive)
    if ($unexpected.Count) { throw "Check public manifest: $($unexpected.InputObject -join ', ')" }
    Invoke-Git diff -M --check $base $publishTree
    if ($remoteTag) {
        if ((Invoke-Git rev-parse "$remoteTag^{tree}") -ne $publishTree -or
            ((Invoke-Git show -s --format=%B $remoteTag) -join "`n").Trim() -cne $Message.Trim()) {
            throw "$tag already identifies another release. Choose a new version."
        }
        $releaseCommit = $remoteTag
    }
    else {
        if ((Invoke-Git rev-parse "$remoteHead^{tree}") -eq $publishTree) { throw 'No change to the published site.' }
        $releaseCommit = Invoke-Git commit-tree $publishTree -p $remoteHead -m $Message
    }
    if ($localTag -and (Invoke-Git rev-parse "$tagRef^{commit}") -ne $releaseCommit) {
        throw "The local tag $tag points to a different commit."
    }

    Write-Host "Testing the exact release tree $publishTree..."
    $archive = Join-Path $tempDir 'release.zip'
    $testRoot = Join-Path $tempDir 'site'
    Invoke-Git archive --format=zip -o $archive $publishTree
    [IO.Compression.ZipFile]::ExtractToDirectory($archive, $testRoot)
    $env:NODE_PATH = (@((Join-Path $root 'node_modules'), $oldNodePath) | Where-Object { $_ }) -join [IO.Path]::PathSeparator
    $env:TEACHAI_SHOTS = Join-Path $tempDir 'shots'
    Push-Location -LiteralPath $testRoot
    try {
        Invoke-Check 'node' $check
        Invoke-Check 'node' @('test.cjs', '--browser')
        Invoke-Check 'node' @('tests/vision.cjs')
        Invoke-Check 'node' @('tests/guide.cjs')
        Invoke-Check 'node' @('tests/gestures.cjs')
        if ($BrowserTests) {
            $savedShots = $env:TEACHAI_SHOTS
            $env:TEACHAI_SHOTS = $null
            Invoke-Check 'node' @('tests/vision.cjs', '--cpu')
            $env:TEACHAI_SHOTS = $savedShots
        }
        Invoke-Check 'python' @('tools/lesson_pack.py', '--shots', $env:TEACHAI_SHOTS, '--out', $assetPath)
        $kit = Join-Path $tempDir 'kit'
        [IO.Compression.ZipFile]::ExtractToDirectory($assetPath, $kit)
        $env:TEACHAI_TEST_URL = ([Uri]::new($kit + [IO.Path]::DirectorySeparatorChar)).AbsoluteUri
        $env:TEACHAI_SHOTS = $null
        Invoke-Check 'node' @('tests/guide.cjs')
        Invoke-Check 'node' @('tests/vision.cjs')
        $env:TEACHAI_TEST_URL = $null
    } finally { Pop-Location }

    Assert-Unstaged $localHead
    if ((New-ReleaseTree $remoteHead (Join-Path $tempDir 'recheck.index')) -ne $publishTree) {
        throw 'Release files changed during the tests. Rerun after reviewing the changes.'
    }
    # The historic local and published commits may differ by one private note.
    # Preserve the old local branch, never publish its history or clean the worktree.
    if ($localHead -ne $base) {
        $backup = Invoke-Git for-each-ref '--format=%(objectname)' $archiveBranch
        if ($backup -and $backup -ne $localHead) { throw "Archive branch already in use: $archiveBranch" }
        if (-not $backup) { Invoke-Git branch ($archiveBranch.Substring(11)) $localHead }
    }
    if (-not $remoteTag) {
        Write-Host "Pushing main and $tag together..."
        Invoke-Git push --atomic origin ("${releaseCommit}:${branchRef}") ("${releaseCommit}:${tagRef}")
    }
    Assert-Unstaged $localHead
    if ($localHead -ne $releaseCommit) {
        Invoke-Git update-ref -m "release $tag" $branchRef $releaseCommit $localHead
        Invoke-Git read-tree $releaseCommit
    }
    if (-not $localTag) { Invoke-Git tag $tag $releaseCommit }

    Write-Host "Waiting for GitHub Pages to serve $tag..."
    Wait-Pages $releaseCommit $pages.html_url
    Push-Location -LiteralPath $testRoot
    try {
        for ($attempt = 1; $attempt -le 4; $attempt++) {
            try { Invoke-Check 'node' @('tests/site.cjs', '--live'); break }
            catch {
                if ($attempt -eq 4) { throw }
                Start-Sleep -Seconds 10
            }
        }
    } finally { Pop-Location }
    $release = Invoke-GitHub "releases/tags/$tag" -AllowMissing
    if (-not $release) {
        $release = Invoke-GitHub 'releases' 'Post' @{
            tag_name = $tag
            target_commitish = $releaseCommit
            name = "TeachAI és LearnAI $tag"
            body = "$Message`n`n[Tanóra]($($pages.html_url)TeachAI/) · [Diákbelépés]($($pages.html_url)d/) · [Képeskönyv]($($pages.html_url)LearnAI/) · [Tanári leirat](https://github.com/$repository/blob/$tag/docs/tananyag/oramenet.md) · [Óravezető]($($pages.html_url)docs/tananyag/oravezeto.pdf) · [Változások](https://github.com/$repository/blob/$tag/docs/valtozasok.md)`n`nAz offline ZIP kicsomagolása után nyisd meg a START.html fájlt."
        }
    }
    Publish-OfflineKit $release
    Write-Host "Published $tag ($releaseCommit) at $($pages.html_url)"
    Write-Host $release.html_url
}
finally {
    $headers.Remove('Authorization')
    $env:GIT_TERMINAL_PROMPT = $oldPrompt
    $env:GCM_INTERACTIVE = $oldInteractive
    $env:NODE_PATH = $oldNodePath
    $env:TEACHAI_TEST_URL = $oldTest
    $env:TEACHAI_SHOTS = $oldShots
}
