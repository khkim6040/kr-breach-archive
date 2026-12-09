export type Severity = "critical" | "high" | "medium";

export interface TimelineEntry {
  date: string;
  description: string;
}

export interface Source {
  title: string;
  publisher: string;
  url: string;
  date: string;
}

export interface Incident {
  id: string;
  company: string;
  sector: string;
  incidentDate: string;
  disclosedDate: string;
  updatedAt: string;
  affectedCount: number | null;
  affectedText: string;
  severity: Severity;
  leakedItems: string[];
  summary: string;
  timeline: TimelineEntry[];
  response: string;
  sources: Source[];
}

export function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  return `${year}.${month}.${day}`;
}

export function formatKoreanDate(date: string): string {
  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return date;
  return `${year}년 ${Number(month)}월 ${Number(day)}일`;
}

export function formatNumber(value: number): string {
  return value.toLocaleString("ko-KR");
}

export function severityLabel(severity: Severity): string {
  switch (severity) {
    case "critical":
      return "매우 심각";
    case "high":
      return "심각";
    default:
      return "주의";
  }
}
