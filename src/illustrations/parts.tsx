// Reusable SVG drawing primitives for illustrations and diagrams.
import type { ReactNode } from 'react';

export const C = {
  sky: '#cfe8f7',
  sky2: '#e9f5fc',
  sun: '#f6c344',
  sunGlow: '#fbe3a1',
  grass: '#7cc26b',
  grass2: '#5aa65a',
  hill: '#a5d96a',
  forest: '#164b3a',
  green: '#2e9d67',
  lime: '#a5d96a',
  water: '#4aa3d8',
  water2: '#2f7fb5',
  panel: '#24406b',
  panelLine: '#5d86c4',
  metal: '#c9d3d9',
  metal2: '#8b9aa3',
  white: '#ffffff',
  dark: '#2b3a36',
  rock: '#a3826a',
  rock2: '#7a5c48',
  lava: '#e2674f',
  amber: '#f2b84b',
  smoke: '#b8c2c0',
  coral: '#e2674f',
};

export function Svg({ children, h = 180, label }: { children: ReactNode; h?: number; label: string }) {
  return (
    <svg viewBox={`0 0 320 ${h}`} role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
      <title>{label}</title>
      {children}
    </svg>
  );
}

export function Sky({ h = 180, night = false }: { h?: number; night?: boolean }) {
  return (
    <>
      <defs>
        <linearGradient id={night ? 'skyN' : 'skyG'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#1d3b5c' : C.sky} />
          <stop offset="1" stopColor={night ? '#2f5878' : C.sky2} />
        </linearGradient>
      </defs>
      <rect width="320" height={h} fill={`url(#${night ? 'skyN' : 'skyG'})`} />
    </>
  );
}

export const Sun = ({ x = 270, y = 40, r = 18 }: { x?: number; y?: number; r?: number }) => (
  <g>
    <circle cx={x} cy={y} r={r + 9} fill={C.sunGlow} opacity={0.7} />
    <circle cx={x} cy={y} r={r} fill={C.sun} />
  </g>
);

export const Cloud = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity={0.95}>
    <ellipse cx="0" cy="0" rx="18" ry="10" />
    <ellipse cx="16" cy="-5" rx="14" ry="11" />
    <ellipse cx="30" cy="2" rx="14" ry="8" />
  </g>
);

export const Ground = ({ y = 140, color = C.grass, h = 180 }: { y?: number; color?: string; h?: number }) => (
  <path d={`M0 ${y} Q80 ${y - 12} 160 ${y} T320 ${y} V${h} H0Z`} fill={color} />
);

export const Hills = ({ y = 130 }: { y?: number }) => (
  <path d={`M0 ${y} Q60 ${y - 40} 120 ${y - 8} Q180 ${y - 45} 240 ${y - 10} Q290 ${y - 30} 320 ${y - 15} V180 H0Z`} fill={C.hill} opacity={0.8} />
);

export function Turbine({ x, y, s = 1, spin = true }: { x: number; y: number; s?: number; spin?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-2.5 0 L-1.5 -80 L1.5 -80 L2.5 0Z" fill={C.white} stroke={C.metal2} strokeWidth="0.6" />
      <rect x="-4" y="-84" width="10" height="6" rx="2" fill={C.white} stroke={C.metal2} strokeWidth="0.6" />
      <g className={spin ? 'spin' : undefined} style={{ transformOrigin: '0px -81px' }}>
        {[0, 120, 240].map((a) => (
          <path key={a} d="M0 -81 C3 -90 3 -115 0 -125 C-2 -115 -2 -90 0 -81Z" fill={C.white} stroke={C.metal2} strokeWidth="0.6" transform={`rotate(${a} 0 -81)`} />
        ))}
        <circle cx="0" cy="-81" r="3" fill={C.metal} stroke={C.metal2} strokeWidth="0.6" />
      </g>
    </g>
  );
}

export function PanelRow({ x, y, n = 3, w = 34, tilt = 14 }: { x: number; y: number; n?: number; w?: number; tilt?: number }) {
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const px = x + i * (w + 4);
        return (
          <g key={i}>
            <rect x={px + w / 2 - 1.5} y={y} width="3" height="12" fill={C.metal2} />
            <path d={`M${px} ${y} L${px + 6} ${y - tilt} L${px + w + 6} ${y - tilt} L${px + w} ${y}Z`} fill={C.panel} stroke={C.panelLine} strokeWidth="0.8" />
            <path d={`M${px + w / 2} ${y} L${px + w / 2 + 6} ${y - tilt}`} stroke={C.panelLine} strokeWidth="0.7" />
            <path d={`M${px + 3} ${y - tilt / 2} L${px + w + 3} ${y - tilt / 2}`} stroke={C.panelLine} strokeWidth="0.7" />
          </g>
        );
      })}
    </g>
  );
}

export const House = ({ x, y, s = 1, solar = false }: { x: number; y: number; s?: number; solar?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="0" y="-36" width="56" height="36" fill="#f3efe6" stroke="#c9c0ae" />
    <path d="M-6 -34 L28 -62 L62 -34Z" fill="#c96e4f" />
    {solar && (
      <g>
        <path d="M30 -40 L44 -52 L58 -40Z" fill={C.panel} />
        <path d="M34 -42 L44 -50 L54 -42" stroke={C.panelLine} strokeWidth="0.8" fill="none" />
      </g>
    )}
    <rect x="8" y="-26" width="12" height="10" fill={C.sky} stroke="#c9c0ae" />
    <rect x="34" y="-22" width="12" height="22" fill="#8a6a50" />
  </g>
);

export const Tree = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-2" y="-10" width="4" height="10" fill="#7a5c48" />
    <circle cx="0" cy="-18" r="10" fill={C.grass2} />
  </g>
);

export const Pylon = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.metal2} strokeWidth="1.4" fill="none">
    <path d="M-8 0 L-2 -50 L2 -50 L8 0" />
    <path d="M-12 -40 H12 M-9 -30 H9 M-6 -15 L6 -30 M6 -15 L-6 -30" />
  </g>
);

export const Smoke = ({ x, y }: { x: number; y: number }) => (
  <g fill={C.smoke} opacity={0.85}>
    <circle cx={x} cy={y} r="7" />
    <circle cx={x + 8} cy={y - 9} r="9" />
    <circle cx={x + 20} cy={y - 16} r="11" />
  </g>
);

export const Label = ({ x, y, children, anchor = 'middle', size = 9, bold = false }: { x: number; y: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; size?: number; bold?: boolean }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={bold ? 700 : 500} fill="currentColor" fontFamily="system-ui, sans-serif">
    {children}
  </text>
);

export const Num = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g>
    <circle cx={x} cy={y} r="8" fill={C.coral} stroke="#fff" strokeWidth="1.5" />
    <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">
      {n}
    </text>
  </g>
);

export const Arrow = ({ x1, y1, x2, y2, color = C.green, w = 2 }: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number }) => {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const ah = 6;
  const p1 = `${x2 - ah * Math.cos(ang - 0.45)},${y2 - ah * Math.sin(ang - 0.45)}`;
  const p2 = `${x2 - ah * Math.cos(ang + 0.45)},${y2 - ah * Math.sin(ang + 0.45)}`;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${p1} ${p2}`} fill={color} />
    </g>
  );
};

export const Box = ({ x, y, w, h, fill = C.white, label, sub, stroke = C.metal2 }: { x: number; y: number; w: number; h: number; fill?: string; label: string; sub?: string; stroke?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="8" fill={fill} stroke={stroke} />
    <text x={x + w / 2} y={y + h / 2 + (sub ? -1 : 3)} textAnchor="middle" fontSize="9" fontWeight="700" fill={C.dark} fontFamily="system-ui, sans-serif">
      {label}
    </text>
    {sub && (
      <text x={x + w / 2} y={y + h / 2 + 10} textAnchor="middle" fontSize="7.5" fill={C.dark} opacity={0.75} fontFamily="system-ui, sans-serif">
        {sub}
      </text>
    )}
  </g>
);

export const Waves = ({ y, color = C.water, h = 180 }: { y: number; color?: string; h?: number }) => (
  <path d={`M0 ${y} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V${h} H0Z`} fill={color} />
);

export const Battery = ({ x, y, s = 1, level = 0.7 }: { x: number; y: number; s?: number; level?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="0" y="0" width="40" height="70" rx="6" fill={C.white} stroke={C.dark} strokeWidth="2" />
    <rect x="13" y="-6" width="14" height="6" rx="2" fill={C.dark} />
    <rect x="5" y={5 + 60 * (1 - level)} width="30" height={60 * level} rx="3" fill={C.green} />
    <path d="M22 22 L14 38 H21 L18 52 L27 33 H20Z" fill="#fff" />
  </g>
);

export const Car = ({ x, y, s = 1, color = C.green }: { x: number; y: number; s?: number; color?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -10 Q2 -22 14 -24 L30 -34 H58 L74 -22 Q88 -20 90 -10 V0 H0Z" fill={color} />
    <path d="M20 -24 L33 -31 H44 V-24Z M48 -24 V-31 H56 L67 -24Z" fill={C.sky} />
    <circle cx="20" cy="0" r="9" fill={C.dark} />
    <circle cx="20" cy="0" r="4" fill={C.metal} />
    <circle cx="70" cy="0" r="9" fill={C.dark} />
    <circle cx="70" cy="0" r="4" fill={C.metal} />
  </g>
);
