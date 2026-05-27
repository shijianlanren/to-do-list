# -*- coding: utf-8 -*-
"""Remove ALL figure captions, then insert exactly one below each image."""
import re
from docx import Document
from docx.oxml import OxmlElement

SRC = r"c:\Users\Administrator\Desktop\毕业论文2_полный.docx"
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
    return "".join(
        (t.text or "") + (t.tail or "") for t in p_el.iter(W + "t")
    ).strip()


def has_image(p_el):
    return (
        p_el.find(".//" + W + "drawing") is not None
        or p_el.find(".//" + W + "pict") is not None
    )


def is_caption_text(t):
    return bool(t and re.match(r"^Рисунок\s+", t))


def make_caption(text):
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


doc = Document(SRC)
body = doc.element.body

removed = 0
for p_el in list(body.findall(W + "p")):
    if has_image(p_el):
        continue
    if is_caption_text(para_text(p_el)):
        body.remove(p_el)
        removed += 1

fig_i = 0
for p_el in body.findall(W + "p"):
    if not has_image(p_el):
        continue
    if fig_i < len(CAPTIONS):
        p_el.addnext(make_caption(CAPTIONS[fig_i]))
        fig_i += 1

doc.save(OUT)
print(f"Removed {removed} old captions, inserted {fig_i} below images")
