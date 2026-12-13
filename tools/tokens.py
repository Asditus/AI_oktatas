"""Regenerate the fixed examples from llama.cpp's Qwen2 vocabulary GGUF.
The tokenizer below covers only our space-separated Latin words and punctuation.
Optional HF check: python tools/tokens.py --check-hf (requires tokenizers).
"""
import io, struct, sys, json, re, hashlib
from pathlib import Path

out = Path(__file__).resolve().parents[1] / 'LearnAI' / 'tokens.js'
samples = ['torta', 'tortákról', 'Torta!', 'Luca tortája.', 'csokoládétorta', 'gyertya', 'Luca énekel.', 'Az ég kék.', 'A macska alszik.']
if sys.argv[1] == '--check-hf':
    from tokenizers import Tokenizer
    model = Tokenizer.from_pretrained("Qwen/Qwen2.5-0.5B-Instruct")
    data = json.loads(out.read_text(encoding="utf8").split(" = ")[1].rstrip(';\n'))
    for text, pairs in data.items():
        assert model.encode(text).ids == [p[1] for p in pairs], text
    sys.exit()

raw = Path(sys.argv[1]).read_bytes()
assert hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest() == '541e475bc94532defa0bb38dfabf6dfaae1fe8ae'
f = io.BytesIO(raw)
def number(fmt):
    return struct.unpack('<' + fmt, f.read(struct.calcsize(fmt)))[0]
def value(t):
    if t == 8:
        return f.read(number('Q')).decode()
    if t == 9:
        kind = number('I')
        return [value(kind) for _ in range(number('Q'))]
    return number("BbHhIif?__Qqd"[t])
f.seek(16)
meta = {value(8): value(number('I')) for _ in range(number('Q'))}
vocab = {v:i for i,v in enumerate(meta['tokenizer.ggml.tokens'])}
ranks = {v:i for i,v in enumerate(meta['tokenizer.ggml.merges'])}
visible = [*range(33,127),*range(161,173),*range(174,256)]
extra = [b for b in range(256) if b not in visible]
encode = {b: chr(b if b in visible else 256 + extra.index(b)) for b in range(256)}
decode = {v:k for k,v in encode.items()}
def tokenize(text):
    result = []
    for part in re.findall(r' ?[^\W\d_]+|[.!]', text):
        pieces = [encode[b] for b in part.encode()]
        while len(pieces)>1:
            rank,i = min((ranks.get(a+' '+b, float('inf')),i) for i,(a,b) in enumerate(zip(pieces,pieces[1:])))
            if rank == float('inf'):
                break
            pieces[i:i+2] = [pieces[i]+pieces[i+1]]
        result.extend((bytes(decode[c] for c in p).decode(),vocab[p]) for p in pieces)
    assert ''.join(r[0] for r in result)==text
    return result
out.write_text('const TOKENS = '+json.dumps({s:tokenize(s) for s in samples},ensure_ascii=False)+';\n',encoding='utf8',newline='\n')
