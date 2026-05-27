# -*- coding: utf-8 -*-
import zipfile
from xml.etree import ElementTree as ET

path = r"c:\Users\Administrator\Desktop\毕业论文2_все_таблицы.docx"
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"

with zipfile.ZipFile(path) as z:
    xml = z.read("word/document.xml")
root = ET.fromstring(xml)
body = root.find(W + "body")

items = []
for idx, child in enumerate(body):
    tag = child.tag.split("}")[-1]
    if tag == "p":
        texts = []
        for t in child.iter(W + "t"):
            if t.text:
                texts.append(t.text)
            if t.tail:
                texts.append(t.tail)
        text = "".join(texts).strip()
        items.append(("p", idx, text))
    elif tag == "tbl":
        texts = []
        for t in child.iter(W + "t"):
            if t.text:
                texts.append(t.text)
        full = "".join(texts)
        # first row cells
        rows = child.findall(".//" + W + "tr")
        first_rows = []
        for r in rows[:3]:
            cells = []
            for tc in r.findall(W + "tc"):
                ct = "".join(
                    x.text or "" for x in tc.iter(W + "t")
                ).strip()
                if ct:
                    cells.append(ct[:40])
            if cells:
                first_rows.append(" | ".join(cells))
        items.append(("tbl", idx, full[:200], first_rows))

out = r"c:\Users\Administrator\Desktop\to-do-list\docs\_all_tables_scan_fixed.txt"
with open(out, "w", encoding="utf-8") as f:
    tbl_n = 0
    prev_paras = []
    for it in items:
        if it[0] == "p":
            prev_paras = (prev_paras + [it[2]])[-5:]
            if it[2] and ("Таблица" in it[2] or "таблица" in it[2].lower()):
                f.write(f"\n--- CAPTION PARA [{it[1]}]: {it[2]}\n")
        elif it[0] == "tbl":
            tbl_n += 1
            f.write(f"\n{'='*60}\nTABLE #{tbl_n} at body index {it[1]}\n")
            f.write("Context before:\n")
            for p in prev_paras:
                if p:
                    f.write(f"  > {p[:120]}\n")
            f.write("First rows:\n")
            for row in it[3]:
                f.write(f"  | {row}\n")
            f.write(f"Has caption in prev 5? {any('Таблица' in p for p in prev_paras)}\n")

print("tables:", tbl_n, "written to", out)
