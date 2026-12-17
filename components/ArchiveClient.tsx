"use client";

import { useMemo, useState } from "react";
import {
  formatDate,
  formatKoreanDate,
  formatNumber,
  severityLabel,
  type Incident,
  type Severity,
} from "@/lib/types";

const severityStyles: Record<Severity, string> = {
  critical: "border-danger/35 bg-danger-soft text-danger",
  high: "border-warn/35 bg-warn-soft text-warn",
  medium: "border-calm/35 bg-calm-soft text-calm",
};

const REPO_URL = "https://github.com/khkim6040/kr-breach-archive";

export default function ArchiveClient({ incidents }: { incidents: Incident[] }) {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("all");
  const [sector, setSector] = useState("all");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showAllItems, setShowAllItems] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const years = useMemo(
    () =>
      Array.from(new Set(incidents.map((incident) => incident.incidentDate.slice(0, 4)))).sort(
        (a, b) => b.localeCompare(a),
      ),
    [incidents],
  );

  const sectors = useMemo(
    () =>
      Array.from(new Set(incidents.map((incident) => incident.sector))).sort((a, b) =>
        a.localeCompare(b, "ko"),
      ),
    [incidents],
  );

  const itemStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const incident of incidents) {
      for (const item of incident.leakedItems) {
        counts.set(item, (counts.get(item) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .map(([item, count]) => ({ item, count }))
      .sort((a, b) => b.count - a.count || a.item.localeCompare(b.item, "ko"));
  }, [incidents]);

  const visibleItemStats = showAllItems ? itemStats : itemStats.slice(0, 12);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return incidents.filter((incident) => {
      if (year !== "all" && !incident.incidentDate.startsWith(year)) return false;
      if (sector !== "all" && incident.sector !== sector) return false;
      if (
        selectedItems.length > 0 &&
        !selectedItems.every((item) => incident.leakedItems.includes(item))
      ) {
        return false;
      }
      if (q) {
        const haystack = [
          incident.company,
          incident.sector,
          incident.summary,
          incident.response,
          incident.affectedText,
          ...incident.leakedItems,
          ...incident.timeline.map((entry) => entry.description),
          ...incident.sources.map((source) => `${source.title} ${source.publisher}`),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [incidents, query, year, sector, selectedItems]);

  const lastUpdated = useMemo(
    () =>
      incidents.reduce(
        (latest, incident) => (incident.updatedAt > latest ? incident.updatedAt : latest),
        "",
      ),
    [incidents],
  );

  const knownCount = useMemo(
    () => incidents.filter((incident) => typeof incident.affectedCount === "number"),
    [incidents],
  );

  const knownTotal = useMemo(
    () => knownCount.reduce((sum, incident) => sum + (incident.affectedCount ?? 0), 0),
    [knownCount],
  );

  const hasFilter =
    query.trim() !== "" || year !== "all" || sector !== "all" || selectedItems.length > 0;

  function toggleItem(item: string) {
    setSelectedItems((current) =>
      current.includes(item) ? current.filter((value) => value !== item) : [...current, item],
    );
  }

  function toggleExpanded(id: string) {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function resetFilters() {
    setQuery("");
    setYear("all");
    setSector("all");
    setSelectedItems([]);
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      {/* 요약 카드 */}
      <section aria-label="아카이브 요약" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium tracking-wide text-muted">기록된 사고</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">
            {formatNumber(incidents.length)}
            <span className="ml-1 text-base font-normal text-muted">건</span>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            {incidents.length > 0
              ? `최신 사고 ${formatKoreanDate(incidents[0].incidentDate)}`
              : "첫 사고를 기다리는 중"}
          </p>
        </article>

        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium tracking-wide text-muted">최근 업데이트</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight">
            {lastUpdated ? formatDate(lastUpdated) : "—"}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            유출 항목 태그 {formatNumber(itemStats.length)}종
          </p>
        </article>

        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium tracking-wide text-muted">유출 항목 분포</p>
          <ul className="mt-2 space-y-1">
            {itemStats.slice(0, 3).map(({ item, count }) => (
              <li key={item} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate text-fg">{item}</span>
                <span className="font-mono text-xs text-muted">{count}건</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs leading-relaxed text-muted">사고에 포함된 횟수 기준</p>
        </article>

        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-medium tracking-wide text-muted">숫자로 확인된 피해 규모</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">
            {formatNumber(knownTotal)}
            <span className="ml-1 text-base font-normal text-muted">명</span>
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            규모가 공개된 {knownCount.length}건 합계 · 확인 중인 사고는 제외
          </p>
        </article>
      </section>

      {/* 필터 & 검색 */}
      <section
        aria-label="검색 및 필터"
        className="mt-8 rounded-xl border border-line bg-surface p-4 sm:p-5 lg:sticky lg:top-14 lg:z-20"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.2-3.2" strokeLinecap="round" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="기업명·요약·경위·유출 항목 검색"
              aria-label="기업명, 요약, 사고 경위, 유출 항목 검색"
              className="w-full rounded-lg border border-line bg-page py-2 pl-9 pr-3 text-sm placeholder:text-muted/80"
            />
          </div>

          <div className="flex gap-2">
            <label className="sr-only" htmlFor="filter-year">
              연도
            </label>
            <select
              id="filter-year"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              className="rounded-lg border border-line bg-page px-3 py-2 text-sm"
            >
              <option value="all">전체 연도</option>
              {years.map((value) => (
                <option key={value} value={value}>
                  {value}년
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="filter-sector">
              산업군
            </label>
            <select
              id="filter-sector"
              value={sector}
              onChange={(event) => setSector(event.target.value)}
              className="rounded-lg border border-line bg-page px-3 py-2 text-sm"
            >
              <option value="all">전체 산업군</option>
              {sectors.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>

            {hasFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-line bg-page px-3 py-2 text-sm text-muted transition-colors hover:text-fg"
              >
                초기화
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-muted">유출 항목</span>
          {visibleItemStats.map(({ item, count }) => {
            const active = selectedItems.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(item)}
                aria-pressed={active}
                className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                  active
                    ? "border-accent bg-accent text-white"
                    : "border-line bg-page text-muted hover:text-fg"
                }`}
              >
                {item}
                <span className={`ml-1 font-mono text-[10px] ${active ? "text-white/80" : "text-muted/70"}`}>
                  {count}
                </span>
              </button>
            );
          })}
          {itemStats.length > 12 && (
            <button
              type="button"
              onClick={() => setShowAllItems((value) => !value)}
              className="rounded-full border border-dashed border-line px-2.5 py-1 text-xs text-muted transition-colors hover:text-fg"
            >
              {showAllItems ? "접기" : `전체 ${itemStats.length}종 보기`}
            </button>
          )}
          {selectedItems.length > 0 && (
            <span className="ml-1 text-xs text-muted">
              선택한 항목을 모두 포함한 사고만 표시
            </span>
          )}
        </div>

        <p className="mt-3 border-t border-line pt-3 text-xs text-muted" aria-live="polite">
          전체 {formatNumber(incidents.length)}건 중{" "}
          <span className="font-medium text-fg">{formatNumber(filtered.length)}건</span> 표시
        </p>
      </section>

      {/* 사고 타임라인 카드 */}
      <section aria-label="사고 목록" className="mt-6 space-y-5 pb-4">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-line bg-surface px-6 py-16 text-center">
            <p className="text-sm text-muted">조건에 맞는 사고가 없습니다.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-3 rounded-lg border border-line px-3 py-1.5 text-sm text-fg transition-colors hover:bg-page"
            >
              필터 초기화
            </button>
          </div>
        )}

        {filtered.map((incident) => (
          <article
            key={incident.id}
            id={incident.id}
            className="scroll-mt-40 overflow-hidden rounded-xl border border-line bg-surface"
          >
            <header
              onClick={() => toggleExpanded(incident.id)}
              className={`cursor-pointer px-5 py-4 sm:px-6 ${
                expandedIds.has(incident.id) ? "border-b border-line" : ""
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted">
                <time dateTime={incident.incidentDate} className="font-mono">
                  {formatDate(incident.incidentDate)}
                </time>
                <span aria-hidden="true">·</span>
                <span>{incident.sector}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${severityStyles[incident.severity]}`}
                >
                  {severityLabel(incident.severity)}
                </span>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleExpanded(incident.id);
                  }}
                  aria-expanded={expandedIds.has(incident.id)}
                  aria-controls={`incident-details-${incident.id}`}
                  aria-label={`${incident.company} 상세 ${expandedIds.has(incident.id) ? "접기" : "보기"}`}
                  className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-page px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:text-fg"
                >
                  {expandedIds.has(incident.id) ? "접기" : "자세히 보기"}
                  <svg
                    viewBox="0 0 20 20"
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      expandedIds.has(incident.id) ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
                <h2 className="text-xl font-semibold tracking-tight">{incident.company}</h2>
                <span className="min-w-0 max-w-full break-words rounded-md border border-line bg-page px-2 py-0.5 font-mono text-xs text-fg">
                  {incident.affectedText}
                </span>
              </div>
            </header>

            <div
              id={`incident-details-${incident.id}`}
              hidden={!expandedIds.has(incident.id)}
              className="grid gap-6 px-5 py-5 sm:px-6 lg:grid-cols-[1.15fr_1fr]"
            >
              <p className="text-sm leading-relaxed text-muted lg:col-span-2">
                {incident.summary}
              </p>

              <section aria-label="사고 경위">
                <h3 className="text-xs font-semibold tracking-wide text-muted">사고 경위</h3>
                <ol className="mt-3 space-y-3 border-l border-line pl-4">
                  {incident.timeline.map((entry, index, timeline) => {
                    const isDisclosure =
                      entry.date === incident.disclosedDate &&
                      timeline.findIndex((item) => item.date === incident.disclosedDate) === index;
                    return (
                      <li key={`${entry.date}-${index}`} className="relative">
                        <span
                          className="absolute -left-[21px] top-1.5 h-1.5 w-1.5 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <time dateTime={entry.date} className="font-mono text-[11px] text-muted">
                            {formatDate(entry.date)}
                          </time>
                          {isDisclosure && (
                            <span className="rounded border border-line px-1 text-[10px] text-muted">
                              공개
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm leading-relaxed">{entry.description}</p>
                      </li>
                    );
                  })}
                </ol>
              </section>

              <div className="space-y-5">
                <section aria-label="유출 항목">
                  <h3 className="text-xs font-semibold tracking-wide text-muted">
                    유출 항목 <span className="font-mono">{incident.leakedItems.length}</span>
                  </h3>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {incident.leakedItems.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-line bg-page px-2.5 py-1 text-xs"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-[11px] leading-relaxed text-muted">
                    최초 공지 {formatDate(incident.disclosedDate)} · 마지막 업데이트{" "}
                    {formatDate(incident.updatedAt)}
                  </p>
                </section>

                <section aria-label="보상 및 대응">
                  <h3 className="text-xs font-semibold tracking-wide text-muted">보상·대응</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{incident.response}</p>
                </section>

                <section aria-label="관련 기사 및 공지">
                  <h3 className="text-xs font-semibold tracking-wide text-muted">관련 기사·공지</h3>
                  <ul className="mt-2 space-y-1.5">
                    {incident.sources.map((source) => (
                      <li key={source.url} className="text-sm leading-snug">
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
                        >
                          {source.title}
                        </a>
                        <span className="ml-1.5 text-xs text-muted">
                          {source.publisher} · {formatDate(source.date)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                <p className="text-[11px] text-muted">
                  <a
                    href={`${REPO_URL}/blob/main/data/incidents/${incident.id}.json`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-line underline-offset-2 hover:text-fg"
                  >
                    이 사고의 데이터 파일(JSON)
                  </a>
                </p>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
