# -*- coding: utf-8 -*-
"""Add/fix ALL 21 figure captions BELOW images."""
import re
from docx import Document
from docx.oxml import OxmlElement
from docx.text.paragraph import Paragraph

SRC = r"c:\Users\Administrator\Desktop\毕业论文2_все_таблицы.docx"
OUT = r"c:\Users\Administrator\Desktop\毕业论文2_полный.docx"

CAPTIONS = [
    "Рисунок 1 – Схема работы системы: авторизация, управление задачами и статистика",
    "Рисунок 2 – Диаграмма вариантов использования: функции пользователя",
    "Рисунок 3 – Диаграмма компонентов серверной части системы",
    "Рисунок 4 – Диаграмма классов предметной области",
    "Рисунок 5 – Диаграмма последовательности: создание задачи и уведомление",
    "Рисунок 6 – Диаграмма состояний жизненного цикла задачи",
    "Рисунок 7 – Диаграмма развёртывания: клиенты, сервер, MySQL и push-сервис",
    "Рисунок 8 – Макет интерфейса веб-приложения (редактирование списков)",
    "Рисунок 9 – Макет интерфейса веб-приложения (главная страница и задачи)",
    "Рисунок 10 – Структура каталогов серверной части (backend)",
    "Рисунок 11 – Схема архитектуры REST API",
    "Рисунок 12 – Результат автоматического теста Spring Boot (mvn test)",
    "Рисунок 13 – Скриншот Postman: регистрация пользователя",
    "Рисунок 14 – Скриншот Postman: проверка REST API",
    "Рисунок 15 – Структура каталогов веб-приложения (react)",
    "Рисунок 16 – Скриншот работающего веб-приложения",
    "Рисунок 17 – Структура каталогов мобильного приложения (ToDoList)",
    "Рисунок 18 – Скриншот главного экрана Android-приложения",
    "Рисунок 5.1 – Организационная структура проекта",
    "Рисунок 5.2 – Диаграмма Ганта проекта (до оптимизации сроков)",
    "Рисунок 5.3 – Диаграмма Ганта проекта (после оптимизации сроков)",
]

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def para_text(p_el):
    parts = []
    for t in p_el.iter(W + "t"):
        if t.text:
            parts.append(t.text)
        if t.tail:
            parts.append(t.tail)
    return "".join(parts).strip()


def has_image(p_el):
    return (
        p_el.find(".//" + W + "drawing") is not None
        or p_el.find(".//" + W + "pict") is not None
    )


def is_caption_text(t):
    if not t:
        return False
    return bool(
        re.match(r"^Рисунок\s+", t)
        or t.startswith("– Диаграмма Ганта")
        or t.startswith("(вставить диаграмму Ганта")
    )


def make_caption_paragraph(text):
    new_p = OxmlElement("w:p")
    pPr = OxmlElement("w:pPr")
    jc = OxmlElement("w:jc")
    jc.set(W + "val", "center")
    pPr.append(jc)
    new_p.append(pPr)
    r = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = text
    r.append(t)
    new_p.append(r)
    return new_p


def set_para_text(p_el, text):
    for t in p_el.iter(W + "t"):
        t.text = ""
    # clear and set first run
    runs = p_el.findall(W + "r")
    if runs:
        ts = runs[0].findall(W + "t")
        if ts:
            ts[0].text = text
        else:
            nt = OxmlElement("w:t")
            nt.text = text
            runs[0].append(nt)
    else:
        r = OxmlElement("w:r")
        nt = OxmlElement("w:t")
        nt.text = text
        r.append(nt)
        p_el.append(r)


doc = Document(SRC)
body = doc.element.body

# Clean placeholder lines first
for p_el in list(body.findall(W + "p")):
    t = para_text(p_el)
    if t.startswith("– Диаграмма Ганта") or t.startswith("(вставить диаграмму Ганта"):
        body.remove(p_el)

fig_i = 0
inserted = 0
updated = 0
removed_above = 0

children = list(body)
idx = 0
while idx < len(children):
    child = children[idx]
    if child.tag != W + "p" or not has_image(child):
        idx += 1
        continue

    if fig_i >= len(CAPTIONS):
        print("WARNING: extra image, no caption")
        idx += 1
        continue

    cap = CAPTIONS[fig_i]

    # Remove caption above image
    if idx > 0 and children[idx - 1].tag == W + "p":
        prev_t = para_text(children[idx - 1])
        if is_caption_text(prev_t):
            body.remove(children[idx - 1])
            children = list(body)
            idx -= 1
            removed_above += 1

    # Refresh children after removal
    children = list(body)
    child = children[idx]

    # Caption below?
    if idx + 1 < len(children) and children[idx + 1].tag == W + "p":
        next_t = para_text(children[idx + 1])
        if is_caption_text(next_t):
            set_para_text(children[idx + 1], cap)
            updated += 1
            idx += 1
            fig_i += 1
            idx += 1
            continue

    # Insert caption below
    new_cap = make_caption_paragraph(cap)
    child.addnext(new_cap)
    inserted += 1
    fig_i += 1
    children = list(body)
    idx += 2  # skip image + new caption

doc.save(OUT)
print(f"Saved {OUT}")
print(f"figures={fig_i}, inserted={inserted}, updated={updated}, removed_above={removed_above}")
