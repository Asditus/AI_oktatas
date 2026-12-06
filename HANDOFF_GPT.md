# Collaboration Handoff Notes for GPT (`TeachAI`)

Last updated: 2026-12-06

## 1. Baseline Assessment of Existing Work

When taking over `F:\Codex\TeachAI`, four commits were already present (`7d3f5f4`, `0bf4232`, `cf6d4a4`, `091c1ac`) plus two uncommitted local items:
- Modified `style.css`: added `.art{overflow:clip;background-color:var(--paper)}` to prevent mobile horizontal overflow.
- Untracked `test.cjs`: model unit tests + Playwright end-to-end course walkthrough (`1280px`, `360px`, `320px`).

### What Already Matched the Plan Well
- **Architecture & UX**: Zero-backend static HTML/CSS/vanilla JS site (`index.html`, `style.css`, `app.js`, `model.js`, `questions.js`, `tokens.js`) with local-only `localStorage` persistence (`TeachAI.1`) and responsive design.
- **Reproducible Data**: `tools/tokens.py` + `tokens.js` using actual `Qwen2.5-0.5B-Instruct` tokenizer splits and IDs; `model.js` providing an inspectable 3-input neuron, 9-weight softmax trainer, autoregressive toy chooser, and deterministic bus rotation.
- **Core Modules**:
  - Module 1: Luca cake vs. microphone contrast, ungraded predictions, `pair` and `clue` checks.
  - Module 2: Audio-mixer neuron with `A/B/C` signal and weight sliders, `Lab.muteMiddle` multi-value check (`[0, 2, 5]`), 24 clickable Qwen blocks.
  - Module 3: 3-view toggle (`Szöveg` / `Tokenek` / `Azonosítók`), 100-dot sampling grid, autoregressive prefix builder.
  - Module 4: 51-step masked next-token training + locked-weight context experiment.
  - Module 5: Luca's message debunking the 16-candles hallucination + `fact`, `clap`, `creative` checks.
  - Module 6: Student-generated bus schedule (`Borz`, `Hiúz`, `Vidra`), clearly labeled simulation, schedule revision + evidence selection.
  - Module 7: 6 auto-graded tasks (`f1`–`f6`), topic-level status, and fresh retry items (`r1`–`r6`).

### Gaps & Bugs Identified Against the Plan
1. **Home scroll-morph backward jump (`app.js`)**: `#morph` initialized at `value="100"` (`--split: 50%`), while the `scroll` listener set `morph(Math.min(100, 50 + window.scrollY * .55))`. Scrolling down 1px jumped the slider from `100` back to `50` (`--split: 75%`).
2. **Module 1 opening prompt (`app.js`)**: Missing the planned prompt hook (*„Már sejted, mi következik, pedig még nem is olvastad. Miből találtad ki?”*).
3. **Module 2 Step 2 visual (`app.js`)**: `two()` jumped from the single-neuron mixer straight to text + 24 Qwen blocks without visually showing Step 2 (*„Több neuron együtt. A kép távolodik. Láthatóvá válik, hogy az egyik egység eredménye más egységek bemenete lehet.”*).
4. **Module 3 percentage framing (`app.js`)**: Missing the explicit question explaining what `%` measures (*„Az eddigi szöveg után mekkora esélyt ad a modell annak, hogy éppen ez a darab következik?”*).
5. **Module 4 stage labels & exact phrasing (`app.js`)**:
   - `weights(w)` displayed `🔒 rögzítve` inside `1 / Tanítás` as soon as `s.n >= 51`.
   - `contexts[2]` used *„Nem volt gyertya a tortán.”* instead of the plan's *„A tortán egyetlen gyertya sem volt.”*.
   - Missing the explicit takeaway wording on corrections updating context without retraining weights.
6. **Module 5 side-by-side comparison (`app.js`)**: Missing the two-column side-by-side contrast between the student's initial expectation and what Luca's message actually supports.
7. **Module 7 closing network trace (`app.js`, `style.css`)**: `done(7)` only re-rendered `brain()` instead of an interactive trace allowing the student to follow a prompt's path from text/context → tokens → fixed-weight 24 blocks → next token.
8. **Git/Release hygiene**: Uncommitted `style.css` fix and untracked `test.cjs`, no `README.md`, no git tag, and no `origin` remote configured yet (`Asditus/AI_oktatas`).

---

## 2. Changes Made & Rationale

### `app.js`
- **`start()` & `act('trace')`**: Added `trace: 0` state and `trace` action handler so Module 7's closing trace persists across renders and announces step changes to `#live`.
- **`brain()` & `scroll` listener**: Changed initial `--split` to `72%` (`#morph` `value="56"`) and scroll mapping to `56 + window.scrollY * 0.35`. This keeps the half-morph aesthetic on initial load while making page scroll advance smoothly toward `100` (`50%`) without jumping backward.
- **`one()`**: Added the opening question *„Már sejted, mi következik, pedig még nem is olvastad. Miből találtad ki?”* before the Luca scene picker.
- **`layerDiagram(result)` & `two()`**: Added a live dark SVG diagram in `"Egy valódi hálózat"` showing the student's current neuron output (`result`) feeding 3 neurons in the next layer and onward into the 24 Qwen blocks.
- **`three()`**: Added the exact probability framing sentence in `"Építs mondatot!"`.
- **`contexts[2]`, `weights(w, locked)`, `four()`**:
  - Updated `contexts[2]` to *„A tortán egyetlen gyertya sem volt. Luca a tortája fölé hajolt, és…”*.
  - Parameterized `weights(w, locked)` so `1. szakasz · Tanítás` labels weights as trainable (`tanítható (módosulhat)`) while `2. szakasz · Használat` labels them locked (`🔒 rögzítve (változatlan)`).
  - Included the exact takeaway sentence (*„Amikor kijavítod a chatbotot, a javításodat már a következő válaszában felhasználhatja. Ehhez nem kell újratanulnia a súlyait.”*).
- **`five()`**: Added a `.cols` side-by-side block after opening Luca's message comparing initial expectation vs. message-supported facts, and aligned the closing note's 90%-token-vs-truth statement.
- **`traceSteps`, `traceView()`, `seven()`**: Added an interactive 4-step network trace (`1. Kontextus`, `2. Tokenek`, `3. Rögzített súlyok`, `4. Következő token`) inside the Module 7 completion box, highlighting each stage on the SVG path.

### `style.css`
- Added `margin: 1rem 0` to `.cols` so both Module 5 and Module 6 two-column blocks have consistent spacing.
- Added `.tracebox` margin and `.tracebox .lime` border styling for the Module 7 interactive trace.
- Included the previously uncommitted `.art{overflow:clip;background-color:var(--paper)}` rule.

### `test.cjs`
- Extended the browser end-to-end test in Module 7 to click `trace` steps `1` and `3`, assert the `.tracebox .readout` updates, and re-verify zero horizontal overflow at `1280px`, `360px`, and `320px`.

### `README.md` & `HANDOFF_GPT.md`
- Added `README.md` documenting the course, file layout, local test commands, and GitHub Pages configuration.
- Added `HANDOFF_GPT.md` (this file) for agent-to-agent continuity.

---

## 3. Verification Status

- `node test.cjs` → **Passed** (`Model checks passed`).
- `node test.cjs --browser` (with cached Playwright in `NODE_PATH`) → **Passed** at `1280px`, `360px`, and `320px` with zero page errors and zero horizontal overflow.

## 4. Repository Migration & GitHub Pages Deployment

- GitHub repository `https://github.com/Asditus/AI_oktatas` was initialized on GitHub with **SHA-256** object format (`a270679...`, containing `LICENSE` and a 2-line `README.md`), whereas the initial local repo in `F:\Codex\TeachAI` was created with default **SHA-1** object format.
- To preserve the full commit sequence (`7d3f5f4`, `0bf4232`, `cf6d4a4`, `091c1ac`, and the final release commit) while enabling fast-forward push to `origin/main`, all commits were replayed bit-for-bit onto `origin/main`'s SHA-256 base (`a270679...`) with original authors and timestamps, tagged `v1.0.0`, and `F:\Codex\TeachAI\.git` was updated to track `origin/main`.
- **Environment note (TLS/Proxy)**: If pushing over HTTPS from an environment with a local intercepting proxy (`GIT_SSL_CAINFO` set), pass `-c http.sslBackend=openssl` so Git uses `GIT_SSL_CAINFO` instead of Windows `schannel`.
- **Live GitHub Pages URL**: `https://asditus.github.io/AI_oktatas/` (serving `main` branch `/ (root)`).

