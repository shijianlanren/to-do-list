# -*- coding: utf-8 -*-
"""Insert or replace ПРИЛОЖЕНИЕ 3 in thesis docx."""
import re
import shutil
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

SRC = r"c:\Users\Administrator\Desktop\毕业论文2_полный.docx"
OUT = r"c:\Users\Administrator\Desktop\毕业论文2_полный_приложение3.docx"
BACKUP = r"c:\Users\Administrator\Desktop\毕业论文2_полный_backup.docx"

GITHUB_USER = "shijianlanren"
REPO = "to-do-list"
BASE = f"https://github.com/{GITHUB_USER}/{REPO}"

LINES = [
    ("ПРИЛОЖЕНИЕ 3", False),
    ("", False),
    (
        f"{BASE} – ссылка на сервер (каталог backend)",
        True,
    ),
    (
        f"{BASE} – ссылка на веб-приложение (каталог react)",
        True,
    ),
    (
        f"{BASE} – ссылка на мобильное приложение (каталог ToDoList)",
        True,
    ),
]


def para_text(p):
    return "".join(r.text or "" for r in p.runs).strip()


def add_hyperlink(paragraph, url, text):
    part = paragraph.part
    r_id = part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), r_id)
    new_run = OxmlElement("w:r")
    r_pr = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "0563C1")
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    r_pr.append(color)
    r_pr.append(underline)
    new_run.append(r_pr)
    t = OxmlElement("w:t")
    t.text = text
    new_run.append(t)
    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


def remove_appendix3_blocks(doc):
    """Remove existing ПРИЛОЖЕНИЕ 3 section through end or until next major section."""
    to_remove = []
    in_app3 = False
    for i, p in enumerate(doc.paragraphs):
        t = para_text(p)
        if re.match(r"^ПРИЛОЖЕНИЕ\s*3\s*$", t, re.I):
            in_app3 = True
            to_remove.append(p._element)
            continue
        if in_app3:
            if re.match(r"^ПРИЛОЖЕНИЕ\s*[12АБВГ]\s*$", t, re.I):
                break
            if t.startswith("https://github.com") or not t or "ссылка на" in t:
                to_remove.append(p._element)
                continue
            if t and not t.startswith("http"):
                break
            to_remove.append(p._element)
    for el in to_remove:
        parent = el.getparent()
        if parent is not None:
            parent.remove(el)


def append_appendix3(doc):
    for text, is_link in LINES:
        p = doc.add_paragraph()
        if is_link and " – " in text:
            url, _, desc = text.partition(" – ")
            add_hyperlink(p, url, text)
        else:
            p.add_run(text)


shutil.copy2(SRC, BACKUP)
doc = Document(SRC)
remove_appendix3_blocks(doc)
append_appendix3(doc)
doc.save(OUT)
print(f"Saved: {OUT}")
print(f"Backup: {BACKUP}")
print(f"Repo URL: {BASE}")
