#!/usr/bin/env python3
"""Python port of scripts/validate.mjs (Node is unavailable in this environment).

Checks: file name pattern, required string fields, affectedCount type,
severity enum, date formats, id == file name, leakedItems uniqueness,
timeline entries, sources fields/URLs, duplicate ids, and the same warnings.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "data", "incidents")

required_strings = [
    "id", "company", "sector", "incidentDate", "disclosedDate", "updatedAt",
    "affectedText", "severity", "summary", "response",
]
severities = {"critical", "high", "medium"}
date_pattern = re.compile(r"^\d{4}-\d{2}-\d{2}$")
file_pattern = re.compile(r"^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\.json$")

errors = []
warnings = []
ids = {}

if not os.path.isdir(DATA_DIR):
    print(f"data/incidents 디렉터리가 없습니다: {DATA_DIR}")
    sys.exit(1)

files = sorted(f for f in os.listdir(DATA_DIR) if f.endswith(".json"))

for file in files:
    full = os.path.join(DATA_DIR, file)
    try:
        with open(full, encoding="utf-8") as fh:
            data = json.load(fh)
    except Exception as exc:  # noqa: BLE001
        errors.append(f"{file}: JSON 파싱 실패 ({exc})")
        continue

    if not file_pattern.match(file):
        errors.append(f"{file}: 파일명은 YYYY-MM-DD-slug.json 형식이어야 합니다.")

    for key in required_strings:
        val = data.get(key)
        if not isinstance(val, str) or val.strip() == "":
            errors.append(f'{file}: "{key}" 필드가 비어 있거나 문자열이 아닙니다.')

    if data.get("affectedCount") is not None and "affectedCount" in data:
        ac = data["affectedCount"]
        if isinstance(ac, bool) or not isinstance(ac, (int, float)):
            errors.append(f'{file}: "affectedCount"는 숫자 또는 null이어야 합니다.')
    elif "affectedCount" not in data:
        errors.append(f'{file}: "affectedCount" 필드가 없습니다. 규모 미확정이면 null로 두세요.')

    if data.get("severity") and data["severity"] not in severities:
        errors.append(f'{file}: "severity"는 critical | high | medium 중 하나여야 합니다.')

    for key in ["incidentDate", "disclosedDate", "updatedAt"]:
        val = data.get(key)
        if isinstance(val, str) and not date_pattern.match(val):
            errors.append(f'{file}: "{key}"는 YYYY-MM-DD 형식이어야 합니다.')

    if data.get("incidentDate") and data.get("disclosedDate") and data["disclosedDate"] < data["incidentDate"]:
        warnings.append(f"{file}: disclosedDate가 incidentDate보다 빠릅니다.")

    if data.get("incidentDate") and data.get("updatedAt") and data["updatedAt"] < data["incidentDate"]:
        warnings.append(f"{file}: updatedAt이 incidentDate보다 빠릅니다.")

    if file_pattern.match(file):
        date_prefix = file[:10]
        if data.get("incidentDate") and data["incidentDate"] != date_prefix:
            warnings.append(
                f"{file}: 파일명 날짜({date_prefix})와 incidentDate({data['incidentDate']})가 다릅니다."
            )
        expected_id = file[:-5]
        if data.get("id") and data["id"] != expected_id:
            errors.append(f'{file}: "id"({data["id"]})가 파일명({expected_id})과 다릅니다.')

    items = data.get("leakedItems")
    if not isinstance(items, list) or len(items) == 0:
        errors.append(f'{file}: "leakedItems"는 최소 1개 이상의 문자열 배열이어야 합니다.')
    elif any((not isinstance(i, str)) or i.strip() == "" for i in items):
        errors.append(f'{file}: "leakedItems"에 빈 값이나 문자열이 아닌 값이 있습니다.')
    else:
        seen = set()
        for item in items:
            if item in seen:
                errors.append(f'{file}: "leakedItems"에 중복 항목이 있습니다 ("{item}").')
            seen.add(item)

    timeline = data.get("timeline")
    if not isinstance(timeline, list) or len(timeline) == 0:
        errors.append(f'{file}: "timeline"은 최소 1개 이상의 항목이 필요합니다.')
    else:
        for idx, entry in enumerate(timeline):
            if not isinstance(entry, dict) or not isinstance(entry.get("description"), str) or entry["description"].strip() == "":
                errors.append(f"{file}: timeline[{idx}].description이 비어 있습니다.")
            if not isinstance(entry, dict) or not isinstance(entry.get("date"), str) or not date_pattern.match(entry["date"]):
                errors.append(f"{file}: timeline[{idx}].date가 YYYY-MM-DD 형식이 아닙니다.")

    sources = data.get("sources")
    if not isinstance(sources, list) or len(sources) == 0:
        errors.append(f'{file}: "sources"는 최소 1개 이상의 출처가 필요합니다.')
    else:
        for idx, src in enumerate(sources):
            for key in ["title", "publisher", "url", "date"]:
                val = src.get(key) if isinstance(src, dict) else None
                if not isinstance(val, str) or val.strip() == "":
                    errors.append(f"{file}: sources[{idx}].{key}가 비어 있습니다.")
            if isinstance(src, dict) and isinstance(src.get("url"), str) and not re.match(r"^https?://", src["url"]):
                errors.append(f"{file}: sources[{idx}].url이 http(s) URL이 아닙니다.")
            if isinstance(src, dict) and isinstance(src.get("date"), str) and not date_pattern.match(src["date"]):
                errors.append(f"{file}: sources[{idx}].date가 YYYY-MM-DD 형식이 아닙니다.")

    if data.get("id"):
        if data["id"] in ids:
            errors.append(f'{file}: "id"({data["id"]})가 {ids[data["id"]]}와 중복됩니다.')
        else:
            ids[data["id"]] = file

for w in warnings:
    print(f"⚠️  {w}")

if errors:
    for e in errors:
        print(f"❌ {e}")
    print(f"\n검증 실패: 사고 {len(files)}건 중 오류 {len(errors)}개")
    sys.exit(1)

print(f"✅ 검증 통과: 사고 {len(files)}건 (경고 {len(warnings)}개)")
