import zipfile
from xml.etree import ElementTree as ET

path = r'c:\Users\Administrator\Desktop\毕业论文2.docx'
W = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'

with zipfile.ZipFile(path) as z:
    xml = z.read('word/document.xml')
root = ET.fromstring(xml)
body = root.find(W + 'body')
items = []
for child in body:
    tag = child.tag.split('}')[-1]
    if tag == 'p':
        texts = []
        for t in child.iter(W + 't'):
            if t.text:
                texts.append(t.text)
            if t.tail:
                texts.append(t.tail)
        text = ''.join(texts).strip()
        has_img = child.find('.//'+W+'drawing') is not None or child.find('.//'+W+'pict') is not None
        items.append(('p', text, has_img))
    elif tag == 'tbl':
        texts = []
        for t in child.iter(W + 't'):
            if t.text:
                texts.append(t.text)
            if len(''.join(texts)) > 150:
                break
        items.append(('tbl', ''.join(texts)[:150].strip(), False))

out = r'c:\Users\Administrator\Desktop\to-do-list\docs\_thesis2_structure.txt'
fig = 0
tbl = 0
with open(out, 'w', encoding='utf-8') as f:
    for i, (kind, text, has_img) in enumerate(items):
        if kind == 'tbl':
            tbl += 1
            f.write(f'[{i}] TABLE#{tbl}: {text[:120]}\n')
        elif has_img:
            fig += 1
            f.write(f'[{i}] IMAGE#{fig}: ctx="{text[:100]}"\n')
        elif text and ('Рисунок' in text or 'Таблица' in text):
            f.write(f'[{i}] CAPTION: {text}\n')
    f.write(f'\nTOTAL images: {fig}, tables: {tbl}, elements: {len(items)}\n')

print('done', fig, tbl)
