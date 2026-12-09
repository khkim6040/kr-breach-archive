import ArchiveClient from "@/components/ArchiveClient";
import ThemeToggle from "@/components/ThemeToggle";
import { getAllIncidents } from "@/lib/incidents";
import { formatKoreanDate } from "@/lib/types";

const REPO_URL = "https://github.com/khkim6040/kr-breach-archive";

export default function Home() {
  const incidents = getAllIncidents();
  const latest = incidents[0];
  const lastUpdated = incidents.reduce(
    (value, incident) => (incident.updatedAt > value ? incident.updatedAt : value),
    "",
  );

  return (
    <>
      <header className="sticky top-0 z-30 h-14 border-b border-line bg-page backdrop-blur">
        <div className="mx-auto flex h-full max-w-6xl items-center gap-3 px-5 sm:px-8">
          <a href="#top" className="flex items-center gap-2.5" aria-label="맨 위로">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-fg font-mono text-[11px] font-bold text-page">
              KR
            </span>
            <span className="text-sm font-semibold tracking-tight">KR Breach Archive</span>
          </a>
          <span className="hidden items-center gap-2 md:flex">
            <span className="h-4 w-px bg-line" aria-hidden="true" />
            <span className="text-xs text-muted">한국 기업의 보안 침해·개인정보 유출 기록</span>
          </span>
          <nav className="ml-auto flex items-center gap-2">
            <a
              href={`${REPO_URL}#readme`}
              className="hidden rounded-lg px-2 py-1.5 text-sm text-muted transition-colors hover:text-fg sm:block"
            >
              데이터 추가 방법
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-fg transition-colors hover:bg-page"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
              </svg>
              GitHub
            </a>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main id="top" className="pb-20">
        <section className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-14">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            Incident Archive · 2026
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            한국 기업 보안 유출사고 아카이브
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px]">
            기업의 보안 침해와 개인정보 유출 사고를 발생일, 규모, 유출 항목, 사고 경위와 대응까지
            한 건씩 기록합니다. 모든 기록은{" "}
            <code className="rounded border border-line bg-surface px-1 py-0.5 font-mono text-[12px] text-fg">
              data/incidents/
            </code>{" "}
            아래 JSON 파일 하나로 관리되고, 공개된 공지·보도로 확인된 사실만 담습니다.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <span>
              최근 갱신 {lastUpdated ? formatKoreanDate(lastUpdated) : "—"}
            </span>
            {latest && (
              <>
                <span aria-hidden="true">·</span>
                <span>최신 사고 {latest.company}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>출처는 각 사고의 관련 기사·공지 링크 참조</span>
          </div>
        </section>

        <div className="mt-8">
          <ArchiveClient incidents={incidents} />
        </div>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-muted">
              숫자와 항목은 기업 공지·보도로 확인된 범위만 적습니다. 확인 중인 사고는 &lsquo;확인
              중&rsquo;으로 표시하고, 추가 확인 시 갱신합니다.
            </p>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted underline decoration-line underline-offset-2 hover:text-fg"
            >
              github.com/khkim6040/kr-breach-archive
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
