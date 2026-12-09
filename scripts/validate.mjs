#!/usr/bin/env node
/**
 * data/incidents/*.json 검증 스크립트.
 *   npm run validate
 *
 * 파일명 규칙(YYYY-MM-DD-slug.json), 필수 필드, 날짜 형식, URL 형식,
 * id 중복 여부를 확인한다. 오류가 있으면 exit code 1로 끝난다.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data", "incidents");

const requiredStrings = [
  "id",
  "company",
  "sector",
  "incidentDate",
  "disclosedDate",
  "updatedAt",
  "affectedText",
  "severity",
  "summary",
  "response",
];
const severities = new Set(["critical", "high", "medium"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const filePattern = /^\d{4}-\d{2}-\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*\.json$/;

const errors = [];
const warnings = [];
const ids = new Map();

if (!fs.existsSync(DATA_DIR)) {
  console.error(`data/incidents 디렉터리가 없습니다: ${DATA_DIR}`);
  process.exit(1);
}

const files = fs.readdirSync(DATA_DIR).filter((file) => file.endsWith(".json"));

for (const file of files) {
  const fullPath = path.join(DATA_DIR, file);
  let data;

  try {
    data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch (error) {
    errors.push(`${file}: JSON 파싱 실패 (${error.message})`);
    continue;
  }

  if (!filePattern.test(file)) {
    errors.push(`${file}: 파일명은 YYYY-MM-DD-slug.json 형식이어야 합니다.`);
  }

  for (const key of requiredStrings) {
    if (typeof data[key] !== "string" || data[key].trim() === "") {
      errors.push(`${file}: "${key}" 필드가 비어 있거나 문자열이 아닙니다.`);
    }
  }

  if (data.affectedCount !== null && data.affectedCount !== undefined) {
    if (typeof data.affectedCount !== "number" || !Number.isFinite(data.affectedCount)) {
      errors.push(`${file}: "affectedCount"는 숫자 또는 null이어야 합니다.`);
    }
  } else if (data.affectedCount === undefined) {
    errors.push(`${file}: "affectedCount" 필드가 없습니다. 규모 미확정이면 null로 두세요.`);
  }

  if (data.severity && !severities.has(data.severity)) {
    errors.push(`${file}: "severity"는 critical | high | medium 중 하나여야 합니다.`);
  }

  for (const key of ["incidentDate", "disclosedDate", "updatedAt"]) {
    if (typeof data[key] === "string" && !datePattern.test(data[key])) {
      errors.push(`${file}: "${key}"는 YYYY-MM-DD 형식이어야 합니다.`);
    }
  }

  if (data.incidentDate && data.disclosedDate && data.disclosedDate < data.incidentDate) {
    warnings.push(`${file}: disclosedDate가 incidentDate보다 빠릅니다.`);
  }

  if (data.incidentDate && data.updatedAt && data.updatedAt < data.incidentDate) {
    warnings.push(`${file}: updatedAt이 incidentDate보다 빠릅니다.`);
  }

  if (filePattern.test(file)) {
    const datePrefix = file.slice(0, 10);
    if (data.incidentDate && data.incidentDate !== datePrefix) {
      warnings.push(
        `${file}: 파일명 날짜(${datePrefix})와 incidentDate(${data.incidentDate})가 다릅니다.`,
      );
    }
    const expectedId = file.replace(/\.json$/, "");
    if (data.id && data.id !== expectedId) {
      errors.push(`${file}: "id"(${data.id})가 파일명(${expectedId})과 다릅니다.`);
    }
  }

  if (!Array.isArray(data.leakedItems) || data.leakedItems.length === 0) {
    errors.push(`${file}: "leakedItems"는 최소 1개 이상의 문자열 배열이어야 합니다.`);
  } else if (data.leakedItems.some((item) => typeof item !== "string" || item.trim() === "")) {
    errors.push(`${file}: "leakedItems"에 빈 값이나 문자열이 아닌 값이 있습니다.`);
  } else {
    const seen = new Set();
    for (const item of data.leakedItems) {
      if (seen.has(item)) {
        errors.push(`${file}: "leakedItems"에 중복 항목이 있습니다 ("${item}").`);
      }
      seen.add(item);
    }
  }

  if (!Array.isArray(data.timeline) || data.timeline.length === 0) {
    errors.push(`${file}: "timeline"은 최소 1개 이상의 항목이 필요합니다.`);
  } else {
    data.timeline.forEach((entry, index) => {
      if (!entry || typeof entry.description !== "string" || entry.description.trim() === "") {
        errors.push(`${file}: timeline[${index}].description이 비어 있습니다.`);
      }
      if (!entry || typeof entry.date !== "string" || !datePattern.test(entry.date)) {
        errors.push(`${file}: timeline[${index}].date가 YYYY-MM-DD 형식이 아닙니다.`);
      }
    });
  }

  if (!Array.isArray(data.sources) || data.sources.length === 0) {
    errors.push(`${file}: "sources"는 최소 1개 이상의 출처가 필요합니다.`);
  } else {
    data.sources.forEach((source, index) => {
      for (const key of ["title", "publisher", "url", "date"]) {
        if (!source || typeof source[key] !== "string" || source[key].trim() === "") {
          errors.push(`${file}: sources[${index}].${key}가 비어 있습니다.`);
        }
      }
      if (source && typeof source.url === "string" && !/^https?:\/\//.test(source.url)) {
        errors.push(`${file}: sources[${index}].url이 http(s) URL이 아닙니다.`);
      }
      if (source && typeof source.date === "string" && !datePattern.test(source.date)) {
        errors.push(`${file}: sources[${index}].date가 YYYY-MM-DD 형식이 아닙니다.`);
      }
    });
  }

  if (data.id) {
    if (ids.has(data.id)) {
      errors.push(`${file}: "id"(${data.id})가 ${ids.get(data.id)}와 중복됩니다.`);
    } else {
      ids.set(data.id, file);
    }
  }
}

for (const warning of warnings) {
  console.warn(`⚠️  ${warning}`);
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(`❌ ${error}`);
  }
  console.error(`\n검증 실패: 사고 ${files.length}건 중 오류 ${errors.length}개`);
  process.exit(1);
}

console.log(`✅ 검증 통과: 사고 ${files.length}건 (경고 ${warnings.length}개)`);
