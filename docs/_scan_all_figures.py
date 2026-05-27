# -*- coding: utf-8 -*-
import zipfile
from xml.etree import ElementTree as ET

path = r"c:\Users\Administrator\Desktop\毕业论文2_полный.docx"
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
        has_img = (
            child.find(".//" + W + "drawing") is not None
            or child.find(".//" + W + "pict") is not None
        )
        items.append(("p", idx, text, has_img))
    elif tag == "tbl":
        items.append(("tbl", idx, "", False))

out = r"c:\Users\Administrator\Desktop\to-do-list\docs\_all_figures_scan_final.txt"
fig_n = 0
with open(out, "w", encoding="utf-8") as f:
    prev = []
    for it in items:
        if it[0] == "p":
            if it[3]:
                fig_n += 1
                f.write(f"\n{'='*50}\nFIGURE #{fig_n} body[{it[1]}]\n")
                f.write("Caption BEFORE (in prev 3 paras):\n")
                for p in prev[-3:]:
                    if "Рисунок" in p or "рисунок" in p.lower():
                        f.write(f"  [CAPTION-BEFORE] {p}\n")
                    elif p:
                        f.write(f"  > {p[:100]}\n")
                f.write(f"Inline text in image para: '{it[2][:80]}'\n")
            if it[2] and ("Рисунок" in it[2] or it[2].startswith("– Диаграмма Ганта")):
                f.write(f"\n--- CAPTION-ONLY PARA [{it[1]}]: {it[2]}\n")
            prev = (prev + [it[2]])[-6:]
        elif it[0] == "tbl":
            prev = (prev + ["[TABLE]"]) [-6:]

print("figures:", fig_n)
