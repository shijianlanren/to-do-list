# -*- coding: utf-8 -*-
"""Remove malformed duplicate table captions (Таблица  — ... without number)."""
import re
from docx import Document

SRC = r"c:\Users\Administrator\Desktop\毕业论文2_все_таблицы.docx"
OUT = r"c:\Users\Administrator\Desktop\毕业论文2_все_таблицы.docx"

MALFORMED = re.compile(
    r"^Таблица\s+—\s+|^Таблица\s+—\s|^Таблица\s+—[^0-9А-Яа-я5]"
)

# More precise: "Таблица  —" or "Таблица —" without digit/5.x right after dash
BAD = re.compile(r"^Таблица\s+—\s")

doc = Document(SRC)
removed = 0
to_remove = []
for p in doc.paragraphs:
    t = p.text.strip()
    if BAD.match(t) or t.startswith("Таблица  —"):
        to_remove.append(p._element)
        removed += 1

for el in to_remove:
    parent = el.getparent()
    if parent is not None:
        parent.remove(el)

doc.save(OUT)
print(f"Removed {removed} duplicate captions")
