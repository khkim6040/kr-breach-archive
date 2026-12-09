import fs from "node:fs";
import path from "node:path";
import type { Incident } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data", "incidents");

/**
 * data/incidents/*.json 을 모두 읽어 최신 사고 순으로 돌려준다.
 * 빌드 시점에 실행되므로 파일을 하나 추가하고 커밋하면 사이트에 그대로 반영된다.
 */
export function getAllIncidents(): Incident[] {
  if (!fs.existsSync(DATA_DIR)) return [];

  const files = fs
    .readdirSync(DATA_DIR)
    .filter((file) => file.endsWith(".json"))
    .sort();

  const incidents = files.map((file) => {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf8");
    return JSON.parse(raw) as Incident;
  });

  return incidents.sort((a, b) => {
    if (a.incidentDate === b.incidentDate) {
      return a.company.localeCompare(b.company, "ko");
    }
    return b.incidentDate.localeCompare(a.incidentDate);
  });
}
