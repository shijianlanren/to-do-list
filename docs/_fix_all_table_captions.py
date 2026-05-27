# -*- coding: utf-8 -*-
"""
Insert/fix ALL table captions in thesis docx.
Captions go BEFORE each content table (not title page).
"""
from docx import Document
from docx.oxml import OxmlElement
from docx.text.paragraph import Paragraph
from docx.table import Table
from copy import deepcopy
import re

SRC = r"c:\Users\Administrator\Desktop\毕业论文2.docx"
OUT = r"c:\Users\Administrator\Desktop\毕业论文2_все_таблицы.docx"

# Captions keyed by first-row signature (unique substring)
CAPTION_BY_SIGNATURE = [
    ("Функция|Google Tasks|Microsoft To Do", "Таблица 1 – Сравнение основных функций систем-аналогов и разработанной системы"),
    ("Приложение|Интерфейс пользователя|Удобство", "Таблица 2 – Многокритериальная оценка аналогов по критериям"),
    ("Определения, обозначения|Расшифровка", "Таблица А – Определения, обозначения и сокращения"),
    ("Назначение|Код цвета|Описание|Применение", "Таблица 3 – Цветовая гамма системы (веб- и мобильный клиент)"),
    ("Название назначения|Пример|Гарнитура", "Таблица 4 – Шрифты, используемые в веб- и мобильном интерфейсе"),
    ("Бизнес-операция|Аутентификация по логину", "Таблица 5 – Спецификация REST API: вход пользователя (Login)"),
    ("Бизнес-операция|Получить все задачи указанного", "Таблица 6 – Спецификация REST API: получение задач списка"),
    ("Бизнес-операция|Создать пользовательский список", "Таблица 7 – Спецификация REST API: создание списка дел"),
    ("Бизнес-операция|Получить все напоминания", "Таблица 8 – Спецификация REST API: напоминания пользователя"),
    ("Тип|Интеграционный (контекст Spring)", "Таблица 9 – Автоматический интеграционный тест серверной части (Spring Boot)"),
    ("ID|Название|Шаги|Ожидаемый результат|API-1", "Таблица 10 – Ручные тест-кейсы REST API (Postman)"),
    ("ID|Сценарий|Шаги|Ожидание|WEB-1", "Таблица 11 – Тест-кейсы функционального тестирования веб-приложения"),
    ("ID|Кейс|Ожидание|MOB-1", "Таблица 12 – Тест-кейсы функционального тестирования Android-приложения"),
    ("Этап|Содержание работ|Результат|Анализ предметной", "Таблица 5.1 – Основные этапы разработки проекта"),
    ("Участник проекта|Основные обязанности|Научный руководитель", "Таблица 5.2 – Распределение обязанностей участников проекта"),
    ("Название задачи|Длительность (дни)|Начало|Анализ требований", "Таблица 5.3 – Календарный план проекта"),
    ("Программное средство|Назначение|IntelliJ", "Таблица 5.4 – Используемые программные средства"),
    ("Ресурс|Характеристика|Процессор", "Таблица 5.5 – Аппаратные ресурсы проекта"),
    ("Вид работ|Трудозатраты (час)|Анализ требований", "Таблица 5.6 – Трудоёмкость выполнения проекта"),
    ("ID|Наименование риска|Вероятность|Изменение требований", "Таблица 5.7 – Реестр рисков проекта"),
    ("Вид тестирования|Назначение|Модульное тестирование", "Таблица 5.8 – Виды тестирования системы"),
    ("Параметр|Традиционные методы|Разработанная система|Централизованное", "Таблица 5.9 – Сравнение традиционных методов и разработанной системы"),
]

SKIP_SIGNATURES = [
    "«Система управления задачами»",  # title page decorative table
]


def iter_block_items(parent):
    for child in parent.element.body:
        if child.tag.endswith("p"):
            yield Paragraph(child, parent)
        elif child.tag.endswith("tbl"):
            yield Table(child, parent)


def table_signature(tbl):
    rows = []
    for row in tbl.rows[:3]:
        cells = [c.text.strip().replace("\n", "|") for c in row.cells]
        rows.append("|".join(cells))
    return "||".join(rows)


def match_caption(sig):
    for pattern, caption in CAPTION_BY_SIGNATURE:
        parts = pattern.split("|")
        if all(p in sig for p in parts):
            return caption
    return None


def is_caption_paragraph(text):
    t = text.strip()
    return bool(re.match(r"^Таблица\s+[\dА-Яа-яA-Za-z.]+", t))


def insert_paragraph_before(element, text, doc):
    """Insert new paragraph before table element."""
    new_p = OxmlElement("w:p")
    new_r = OxmlElement("w:r")
    new_t = OxmlElement("w:t")
    new_t.text = text
    new_r.append(new_t)
    new_p.append(new_r)
    element.addprevious(new_p)
    return Paragraph(new_p, doc)


def set_paragraph_text(p, text):
    for run in p.runs:
        run.text = ""
    if p.runs:
        p.runs[0].text = text
    else:
        p.add_run(text)


doc = Document(SRC)
inserted = 0
updated = 0
skipped = 0

blocks = list(iter_block_items(doc))
prev_para = None

for i, block in enumerate(blocks):
    if not isinstance(block, Table):
        if isinstance(block, Paragraph):
            prev_para = block
        continue

    sig = table_signature(block)
    if any(s in sig for s in SKIP_SIGNATURES):
        skipped += 1
        prev_para = None
        continue

    caption = match_caption(sig)
    if not caption:
        print("NO MATCH:", sig[:100])
        continue

    if prev_para and is_caption_paragraph(prev_para.text):
        if prev_para.text.strip() != caption:
            set_paragraph_text(prev_para, caption)
            updated += 1
    else:
        insert_paragraph_before(block._tbl, caption, doc)
        inserted += 1
    prev_para = None

doc.save(OUT)
print(f"Saved: {OUT}")
print(f"inserted={inserted}, updated={updated}, skipped_title={skipped}")
