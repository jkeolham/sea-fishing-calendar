import { useEffect, useRef, useState } from "react";
import { compassLabel, weatherIcon, windArrowRotation } from "../hooks/useMarineWeather";
import type { DayWeather, HourlyWeather, TidePoint } from "../types/calendar";

interface TideCurveChartProps {
  tides: TidePoint[];
  weatherDay?: DayWeather | null;
  weatherLoading?: boolean;
}

function toMinutes(timeStr: string): number {
  const [hh, mm] = timeStr.split(":").map(Number);
  return (hh || 0) * 60 + (mm || 0);
}

function formatMinutes(totalMin: number): string {
  const clamped = Math.max(0, Math.min(1439, Math.round(totalMin)));
  const hh = Math.floor(clamped / 60);
  const mm = clamped % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function interpolateTideLevel(tides: TidePoint[], minute: number): number {
  if (tides.length === 0) return 0;
  if (tides.length === 1) return tides[0].level_cm;

  const pts = tides.map((t) => ({ min: toMinutes(t.time), level: t.level_cm }));
  const first = pts[0];
  const second = pts[1];
  const last = pts[pts.length - 1];
  const prev = pts[pts.length - 2];

  const leftSpan = Math.max(240, second.min - first.min);
  const rightSpan = Math.max(240, last.min - prev.min);

  const extended = [
    ...(first.min - leftSpan > 0 ? [{ min: first.min - leftSpan * 2, level: first.level }] : []),
    { min: first.min - leftSpan, level: second.level },
    ...pts,
    { min: last.min + rightSpan, level: prev.level },
    ...(last.min + rightSpan < 1440 ? [{ min: last.min + rightSpan * 2, level: last.level }] : []),
  ];

  for (let i = 0; i < extended.length - 1; i++) {
    const a = extended[i];
    const b = extended[i + 1];
    if (minute >= a.min && minute <= b.min) {
      const span = b.min - a.min || 1;
      const ratio = (minute - a.min) / span;
      const val = (a.level + b.level) / 2 - ((b.level - a.level) / 2) * Math.cos(Math.PI * ratio);
      return Math.round(val);
    }
  }
  return pts[pts.length - 1].level;
}

function findNearestHour(hours: HourlyWeather[], minute: number): HourlyWeather | null {
  if (!hours.length) return null;
  const targetH = Math.round(minute / 60);
  return hours.reduce((best, cur) =>
    Math.abs(cur.hour - targetH) < Math.abs(best.hour - targetH) ? cur : best
  );
}

export function TideCurveChart({ tides, weatherDay, weatherLoading }: TideCurveChartProps) {
  const [hoverMin, setHoverMin] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const focusDaytime = () => {
    const el = scrollRef.current;
    if (!el) return;
    // 전체 24시간 중 05:00~17:00(12시간)이 화면에 보이도록 5/24 위치로 스크롤
    el.scrollLeft = Math.round((el.scrollWidth || 720) * (5 / 24));
  };

  useEffect(() => {
    focusDaytime();
  }, [tides]);

  if (tides.length === 0) {
    return (
      <div style={{ padding: 16, textAlign: "center", fontSize: 12, color: "#94a3b8", background: "#132642", borderRadius: 12 }}>
        표시할 조석 데이터가 없습니다.
      </div>
    );
  }

  const levels = tides.map((t) => t.level_cm);
  const minLvl = Math.min(...levels);
  const maxLvl = Math.max(...levels);
  const spread = maxLvl - minLvl;

  const step = maxLvl <= 120 ? 30 : maxLvl <= 350 ? 100 : 200;
  const yMax = Math.max(step * 3, Math.ceil((maxLvl + step * 0.25) / step) * step);
  const yTicks = [0, Math.round(yMax / 3), Math.round((yMax * 2) / 3), yMax];

  // 24시간 전체 SVG 폭(720)을 200% 컨테이너에 렌더링 -> 화면에는 12시간(360) 폭 노출
  const W = 720;
  const H = 165;
  const padL = 24;
  const padR = 24;
  const padT = 22;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xOf = (min: number) => padL + (min / 1440) * plotW;
  const yOf = (lvl: number) => padT + plotH - (Math.max(0, Math.min(yMax, lvl)) / yMax) * plotH;

  const curvePts: Array<{ x: number; y: number }> = [];
  for (let m = 0; m <= 1440; m += 15) {
    curvePts.push({ x: xOf(m), y: yOf(interpolateTideLevel(tides, m)) });
  }
  const linePath = curvePts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L ${xOf(1440).toFixed(1)} ${(padT + plotH).toFixed(1)} L ${xOf(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const handlePointer = (clientX: number, rect: DOMRect) => {
    const relX = ((clientX - rect.left) / rect.width) * W;
    const min = Math.round(((relX - padL) / plotW) * 1440);
    if (min >= 0 && min <= 1440) {
      setHoverMin(min);
    }
  };

  const hoverLevel = hoverMin !== null ? interpolateTideLevel(tides, hoverMin) : null;
  const hoverWeather = hoverMin !== null && weatherDay ? findNearestHour(weatherDay.hours, hoverMin) : null;
  const hoverX = hoverMin !== null ? xOf(hoverMin) : 0;
  const hoverY = hoverLevel !== null ? yOf(hoverLevel) : 0;

  // 3시간 간격 시간대별 날씨 슬롯 (00, 03, 06, 09, 12, 15, 18, 21시)
  const slotHours = weatherDay
    ? weatherDay.hours.filter((h) => h.hour % 3 === 0)
    : [];
  const displaySlots = slotHours.length > 0 ? slotHours : weatherDay?.hours || [];

  const maxWind = weatherDay?.hours.length
    ? Math.max(...weatherDay.hours.map((h) => h.wind_speed_ms))
    : null;
  const waveVals = (weatherDay?.hours || []).map((h) => h.wave_height_m).filter((v): v is number => v !== null);
  const maxWave = waveVals.length ? Math.max(...waveVals) : null;
  const waterVals = (weatherDay?.hours || []).map((h) => h.water_temp_c).filter((v): v is number => v !== null);
  const avgWater = waterVals.length
    ? (waterVals.reduce((a, b) => a + b, 0) / waterVals.length).toFixed(1)
    : null;

  return (
    <div style={{ background: "#132642", borderRadius: 12, padding: "12px 10px", marginBottom: 16 }}>
      {/* 상단 만·간조 4열 요약 */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${Math.min(4, tides.length)}, minmax(0, 1fr))`,
          gap: 6,
          textAlign: "center",
          marginBottom: 8,
        }}
      >
        {tides.slice(0, 4).map((t) => (
          <div key={t.datetime} style={{ background: "rgba(7, 18, 34, 0.45)", borderRadius: 8, padding: "6px 4px" }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: t.type === "high" ? "#fb7185" : "#60a5fa" }}>
              {t.type === "high" ? "▲ 만조" : "▼ 간조"}
            </div>
            <div style={{ fontSize: 14, fontWeight: 900, color: "#f8fafc" }}>{t.time}</div>
            <div style={{ fontSize: 10.5, color: "#cbd5e1" }}>{t.level_cm}cm</div>
          </div>
        ))}
      </div>

      {/* 12시간 뷰 안내 & 05~17시 포커스 버튼 */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, padding: "0 2px" }}>
        <span style={{ fontSize: 10.5, color: "#93c5fd" }}>
          ← 좌우 스크롤 (12시간 창 · 기본 05~17시) →
        </span>
        <button
          type="button"
          onClick={focusDaytime}
          style={{
            background: "rgba(15, 157, 154, 0.25)",
            border: "1px solid rgba(15, 157, 154, 0.6)",
            color: "#99f6e4",
            fontSize: 10.5,
            fontWeight: 700,
            borderRadius: 6,
            padding: "2px 8px",
            cursor: "pointer",
          }}
        >
          05~17시
        </button>
      </div>

      {weatherLoading && (
        <div style={{ fontSize: 11, color: "#94a3b8", textAlign: "center", padding: "4px 0" }}>
          바다날씨 예보 불러오는 중...
        </div>
      )}

      {/* 12시간 창 가로 스크롤 영역 (내부 200% 폭 = 24시간) */}
      <div
        ref={scrollRef}
        data-testid="tide-scroll-container"
        style={{
          overflowX: "auto",
          WebkitOverflowScrolling: "touch",
          borderRadius: 8,
          background: "rgba(7, 18, 34, 0.35)",
          padding: "6px 0 4px",
        }}
      >
        <div style={{ width: "200%", minWidth: 680 }}>
          {displaySlots.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${displaySlots.length}, minmax(0, 1fr))`,
                gap: 4,
                padding: "0 12px 6px",
                textAlign: "center",
                borderBottom: "1px solid rgba(148,163,184,0.14)",
                marginBottom: 4,
              }}
            >
              {displaySlots.map((h) => (
                <div key={h.hour} style={{ lineHeight: 1.25 }}>
                  <div style={{ fontSize: 10.5, color: "#93c5fd", fontWeight: 700 }}>
                    {String(h.hour).padStart(2, "0")}시
                  </div>
                  <div style={{ fontSize: 13 }}>
                    {weatherIcon(h.weather_code)}{" "}
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#f8fafc" }}>
                      {Math.round(h.temp_c)}°
                    </span>
                  </div>
                  <div style={{ fontSize: 10.5, color: h.wind_speed_ms >= 9 ? "#fb7185" : "#cbd5e1", fontWeight: 700 }}>
                    <span style={{ display: "inline-block", transform: `rotate(${windArrowRotation(h.wind_dir_deg)}deg)` }}>
                      ↑
                    </span>{" "}
                    {h.wind_speed_ms.toFixed(1)}m/s
                  </div>
                  {h.wave_height_m !== null && (
                    <div style={{ fontSize: 9.5, color: "#7dd3fc" }}>{h.wave_height_m.toFixed(1)}m</div>
                  )}
                </div>
              ))}
            </div>
          )}

          <svg
            viewBox={`0 0 ${W} ${H}`}
            style={{ width: "100%", height: "auto", display: "block" }}
            onMouseMove={(e) => handlePointer(e.clientX, e.currentTarget.getBoundingClientRect())}
            onMouseLeave={() => setHoverMin(null)}
            onClick={(e) => handlePointer(e.clientX, e.currentTarget.getBoundingClientRect())}
          >
            <defs>
              <linearGradient id="tideAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.06" />
              </linearGradient>
            </defs>

            {/* 05:00~17:00 주간 하이라이트 배경 */}
            <rect
              x={xOf(5 * 60)}
              y={padT}
              width={xOf(17 * 60) - xOf(5 * 60)}
              height={plotH}
              fill="rgba(56, 189, 248, 0.05)"
            />

            {yTicks.map((tick) => {
              const y = yOf(tick);
              return (
                <g key={tick}>
                  <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="rgba(148,163,184,0.18)" strokeDasharray="3 3" />
                  <text x={padL + 3} y={y - 3} textAnchor="start" fontSize="9.5" fill="#94a3b8">
                    {tick}cm
                  </text>
                </g>
              );
            })}

            {/* 3시간 간격 X축 눈금 */}
            {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((hr) => (
              <line
                key={hr}
                x1={xOf(hr * 60)}
                y1={padT}
                x2={xOf(hr * 60)}
                y2={padT + plotH}
                stroke="rgba(148,163,184,0.1)"
              />
            ))}

            <path d={areaPath} fill="url(#tideAreaGrad)" />
            <path d={linePath} fill="none" stroke="#38bdf8" strokeWidth="2.6" strokeLinecap="round" />

            {tides.map((t) => {
              const m = toMinutes(t.time);
              const cx = xOf(m);
              const cy = yOf(t.level_cm);
              const color = t.type === "high" ? "#fb7185" : "#60a5fa";
              return (
                <g key={t.datetime}>
                  <circle cx={cx} cy={cy} r="4.5" fill="#0b192c" stroke={color} strokeWidth="2.4" />
                  <text x={cx} y={Math.max(12, cy - 8)} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={color}>
                    {t.level_cm}cm
                  </text>
                  <text x={cx} y={H - 7} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#e2e8f0">
                    {t.time}
                  </text>
                </g>
              );
            })}

            {hoverMin !== null && hoverLevel !== null && (
              <g>
                <line x1={hoverX} y1={padT} x2={hoverX} y2={padT + plotH} stroke="#fbbf24" strokeDasharray="2 2" />
                <circle cx={hoverX} cy={hoverY} r="5" fill="#fbbf24" stroke="#0b192c" strokeWidth="1.5" />
                <rect
                  x={Math.min(W - 160, Math.max(padL, hoverX - 78))}
                  y={Math.max(2, hoverY - 26)}
                  width={hoverWeather ? "156" : "92"}
                  height="20"
                  rx="6"
                  fill="#0284c7"
                />
                <text
                  x={Math.min(W - 82, Math.max(padL + 78, hoverX))}
                  y={Math.max(15, hoverY - 12)}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  {formatMinutes(hoverMin)} {hoverLevel}cm
                  {hoverWeather
                    ? ` · ${Math.round(hoverWeather.temp_c)}° ${compassLabel(hoverWeather.wind_dir_deg)} ${hoverWeather.wind_speed_ms.toFixed(1)}m/s`
                    : ""}
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* 하단 요약 뱃지들 */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, marginTop: 8 }}>
        <span
          style={{
            background: "#9a3412",
            color: "#ffedd5",
            fontSize: 11,
            fontWeight: 800,
            padding: "4px 12px",
            borderRadius: 999,
          }}
        >
          최대 조차 {spread}cm
        </span>
        {maxWind !== null && (
          <span
            style={{
              background: maxWind >= 9 ? "#9f1239" : "#1e3a5f",
              color: "#e2e8f0",
              fontSize: 11,
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: 999,
            }}
          >
            💨 최대 {maxWind.toFixed(1)}m/s{maxWave !== null ? ` · 파고 ${maxWave.toFixed(1)}m` : ""}
          </span>
        )}
        {avgWater !== null && (
          <span
            style={{
              background: "#0f766e",
              color: "#ccfbf1",
              fontSize: 11,
              fontWeight: 700,
              padding: "4px 10px",
              borderRadius: 999,
            }}
          >
            🌊 수온 {avgWater}°C
          </span>
        )}
      </div>
    </div>
  );
}
