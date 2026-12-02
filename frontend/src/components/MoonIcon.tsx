interface MoonIconProps {
  phase: number; // 0.0 (new) -> 0.5 (full) -> 1.0 (new)
  size?: number;
}

export function MoonIcon({ phase, size = 16 }: MoonIconProps) {
  // 간단한 SVG 달 위상 표현
  const illum = phase <= 0.5 ? phase * 2 : (1 - phase) * 2; // 0 ~ 1
  const isWaxing = phase <= 0.5;
  const rx = Math.abs(1 - 2 * illum) * 8;
  const sweep = illum > 0.5 ? 1 : 0;
  const d = isWaxing
    ? `M 10 2 A 8 8 0 0 1 10 18 A ${rx} 8 0 0 ${sweep === 1 ? 1 : 0} 10 2`
    : `M 10 2 A 8 8 0 0 0 10 18 A ${rx} 8 0 0 ${sweep === 1 ? 0 : 1} 10 2`;

  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.5" fill="#1e293b" />
      <path d={d} fill="#facc15" />
    </svg>
  );
}
