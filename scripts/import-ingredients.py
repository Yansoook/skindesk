"""Read-only XLSX import. No Excel dependencies; never edits the source workbook.
Usage: python scripts/import-ingredients.py [workbook.xlsx]
Outputs are candidate data, not expert-approved ingredient safety assessments.
"""
import sys, json, zipfile, re, hashlib
import xml.etree.ElementTree as ET
from pathlib import Path
from collections import Counter

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'docs/SkinDesk_база_ингредиентов_1000_записей.xlsx'
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}

def read_sheets(path):
    with zipfile.ZipFile(path) as z:
        strings = [''.join(x.itertext()) for x in ET.fromstring(z.read('xl/sharedStrings.xml'))] if 'xl/sharedStrings.xml' in z.namelist() else []
        rels = {r.attrib['Id']: r.attrib['Target'] for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
        result = {}
        for sheet in ET.fromstring(z.read('xl/workbook.xml')).find('m:sheets', NS):
            target = rels[sheet.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']]
            target = target.lstrip('/') if target.startswith('/') else 'xl/' + target
            rows = []
            for row in ET.fromstring(z.read(target)).findall('.//m:sheetData/m:row', NS):
                cells = {}
                for c in row:
                    col = 0
                    for ch in re.match('[A-Z]+', c.attrib['r'])[0]: col = col * 26 + ord(ch) - 64
                    v = c.find('m:v', NS)
                    inline = c.find('m:is', NS)
                    value = v.text if v is not None else ''.join(inline.itertext()) if inline is not None else ''
                    cells[col - 1] = strings[int(value)] if c.attrib.get('t') == 's' else value or ''
                rows.append([cells.get(i, '') for i in range(max(cells, default=-1) + 1)])
            result[sheet.attrib['name']] = rows
        return result

def convert(sheets):
    required = ['База_1000', 'Ингредиенты', 'Сочетания', 'Методика', 'Поля']
    if any(k not in sheets for k in required): raise ValueError('Отсутствует обязательный лист')
    rows = sheets['База_1000'][1:]
    if any(len(r) != 11 for r in rows): raise ValueError('Ожидалось 11 столбцов в База_1000')
    groups = Counter(r[0] for r in rows)
    unique, aliases, contexts, rules = {}, [], [], []
    for index, r in enumerate(rows, 2):
        kind, inci, ru, group, function, skin, risk, note, confidence, limitation, source = r
        record = dict(inci=inci.strip(), name=ru, category=group, function=function, skin=skin, caution=risk, note=note, limitation=limitation, sourceNote=source, sourceRow=index)
        if kind == 'Ингредиент':
            if not re.fullmatch(r'[A-Za-z0-9 /(),.\-+]+', inci) or re.search('сценарий|проверки', inci, re.I):
                raise ValueError('Некорректный INCI в строке ' + str(index))
            key = re.sub(r'\s+', ' ', inci.casefold().strip())
            if key not in unique: unique[key] = record | {'duplicateRows': []}
            else: unique[key]['duplicateRows'].append(index)
        elif kind == 'Алиас / распознавание': aliases.append(record)
        elif kind == 'Правило сочетания': rules.append(record)
        elif kind == 'Правило контекста': contexts.append(record)
        else: raise ValueError('Неизвестный тип записи: ' + kind)
    return {'version': 'inci-import-2026.10.27', 'verification': 'supplied-unverified', 'sourceFile': SOURCE.name,
            'sha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(), 'counts': dict(groups),
            'ingredients': list(unique.values()), 'aliases': aliases, 'combinationCandidates': rules,
            'contextCandidates': contexts, 'methodology': sheets['Методика'][1:]}

if __name__ == '__main__':
    data = convert(read_sheets(SOURCE))
    # All raw candidates stay auditable, apart from the runtime ingredient catalogue.
    out = ROOT / 'src/data/ingredient-import.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
    runtime = {k: data[k] for k in ['version', 'sourceFile', 'sha256', 'counts', 'ingredients']}
    (ROOT / 'src/data/ingredient-import.js').write_text('export default ' + json.dumps(runtime, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
    print(json.dumps({'rows': data['counts'], 'uniqueIngredients': len(data['ingredients']), 'output': str(out)}, ensure_ascii=False))
