import type { CalendarMonthData } from "../types/calendar";

interface CalendarHeaderProps {
  data: CalendarMonthData;
}

const MONTH_EN = [
  "", "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
];

function formatDayRanges(days: number[]): string {
  if (!days.length) return "-";
  return `${days.join(", ")}일`;
}

export function CalendarHeader({ data }: CalendarHeaderProps) {
  return (
    <header className="cal-header-panel">
      <div className="header-left">
        <div className="port-title">
          {data.year} {data.port.region} · {data.port.name} 조석달력
        </div>
        <div className="big-month">
          <span className="big-month-num">{data.month}월</span>
          <span className="big-month-en">{MONTH_EN[data.month]}</span>
        </div>
      </div>

      <div className="header-right">
        <div className="summary-badges">
          <div className="summary-pill">
            <span className="pill-tag-sari">사리</span>
            <span>{formatDayRanges(data.summary.sari_days)}</span>
          </div>
          <div className="summary-pill">
            <span className="pill-tag-jogeum">조금</span>
            <span>{formatDayRanges(data.summary.jogeum_days)}</span>
          </div>
        </div>
        {data.is_estimated && (
          <div className="est-banner">
            ※ {data.year}년 공식 예보 발표 전으로 천문 조석 모델 추정치가 표시됩니다.
          </div>
        )}
      </div>
    </header>
  );
}
