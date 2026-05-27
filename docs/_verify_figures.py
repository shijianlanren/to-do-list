# -*- coding: utf-8 -*-
import re
import zipfile
from xml.etree import ElementTree as ET

path = r"c:\Users\Administrator\Desktop\毕业论文2_полный.docx"
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

with zipfile.ZipFile(path) as z:
    root = ET.fromstring(z.read("word/document.xml"))
body = root.find(W + "body")

def pt(p):
    return "".join(
        (t.text or "") + (t.tail or "") for t in p.iter(W + "t")
    ).strip()

def img(p):
    return p.find(".//" + W + "drawing") is not None or p.find(".//" + W + "pict") is not None

ok = 0
bad = 0
fig = 0
children = list(body)
for i, ch in enumerate(children):
    if ch.tag != W + "p" or not img(ch):
        continue
    fig += 1
    nxt = children[i + 1] if i + 1 < len(children) else None
    nxt_t = pt(nxt) if nxt is not None and nxt.tag == W + "p" else ""
    if re.match(r"^Рисунок\s+", nxt_t):
        ok += 1
        print(f"OK #{fig}: {nxt_t[:70]}")
    else:
        bad += 1
        print(f"BAD #{fig}: next='{nxt_t[:50]}'")

orphans = 0
for i, ch in enumerate(children):
    if ch.tag != W + "p" or img(ch) or not re.match(r"^Рисунок\s+", pt(ch)):
        continue
    prev = children[i - 1] if i > 0 else None
    if prev is not None and prev.tag == W + "p" and img(prev):
        continue  # valid caption directly below image
    orphans += 1
    print(f"ORPHAN: {pt(ch)[:70]}")

print(f"\nTotal images={fig}, ok_below={ok}, bad={bad}, orphan_captions={orphans}")
