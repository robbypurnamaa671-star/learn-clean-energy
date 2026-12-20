// Generated, offline food illustrations. Each recipe gets a deterministic picture built from
// its own main ingredients' colors, so no remote images are ever needed.
import { memo } from 'react';
import { getIngredient } from '../content/ingredients';
import type { ArtKind, MealCategory, Recipe } from '../content/types';

const BG: Record<MealCategory, [string, string]> = {
  breakfast: ['#F6EBD0', '#EDE6D8'],
  lunch: ['#DCE9D8', '#EEF3E8'],
  dinner: ['#E9DED0', '#DCE9D8'],
  snack: ['#F4E4C4', '#F8F7F0'],
};

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function colorsFor(r: Pick<Recipe, 'ingredients'>): string[] {
  const skip = new Set(['water', 'salt', 'black-pepper', 'olive-oil', 'veg-oil', 'sesame-oil', 'veg-broth', 'baking-powder', 'vanilla', 'cornstarch']);
  const cols = r.ingredients
    .filter((l) => !skip.has(l.i))
    .sort((a, b) => b.g - a.g)
    .map((l) => getIngredient(l.i)?.color)
    .filter((c): c is string => !!c && c.toUpperCase() !== '#FFFFFF');
  const uniq = [...new Set(cols)];
  return uniq.length ? uniq.slice(0, 6) : ['#69A96B', '#E6B957', '#D9453B'];
}

function Blobs({ cx, cy, rx, ry, colors, rand, count = 18, size = 1 }: { cx: number; cy: number; rx: number; ry: number; colors: string[]; rand: () => number; count?: number; size?: number }) {
  const items = [];
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * 0.82;
    const x = cx + Math.cos(a) * rx * d;
    const y = cy + Math.sin(a) * ry * d;
    const r = (7 + rand() * 9) * size;
    const c = colors[i % colors.length];
    const shape = rand();
    items.push(
      shape < 0.55 ? (
        <circle key={i} cx={x} cy={y} r={r} fill={c} stroke="rgba(0,0,0,0.08)" strokeWidth={1} />
      ) : shape < 0.85 ? (
        <ellipse key={i} cx={x} cy={y} rx={r * 1.4} ry={r * 0.75} transform={`rotate(${Math.round(rand() * 180)} ${x} ${y})`} fill={c} stroke="rgba(0,0,0,0.08)" />
      ) : (
        <rect key={i} x={x - r * 0.8} y={y - r * 0.8} width={r * 1.6} height={r * 1.6} rx={3} transform={`rotate(${Math.round(rand() * 90)} ${x} ${y})`} fill={c} stroke="rgba(0,0,0,0.08)" />
      ),
    );
  }
  return <g>{items}</g>;
}

function Sectors({ cx, cy, r, colors, rand }: { cx: number; cy: number; r: number; colors: string[]; rand: () => number }) {
  const n = Math.min(5, Math.max(3, colors.length));
  const parts = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    const p = `M${cx} ${cy} L${cx + Math.cos(a0) * r} ${cy + Math.sin(a0) * r * 0.55} A${r} ${r * 0.55} 0 0 1 ${cx + Math.cos(a1) * r} ${cy + Math.sin(a1) * r * 0.55} Z`;
    parts.push(<path key={i} d={p} fill={colors[i % colors.length]} opacity={0.95} />);
    const mx = cx + Math.cos((a0 + a1) / 2) * r * 0.55;
    const my = cy + Math.sin((a0 + a1) / 2) * r * 0.3;
    for (let k = 0; k < 4; k++) parts.push(<circle key={`${i}-${k}`} cx={mx + (rand() - 0.5) * 34} cy={my + (rand() - 0.5) * 16} r={4 + rand() * 4} fill="rgba(255,255,255,0.28)" />);
  }
  return <g>{parts}</g>;
}

function Vessel({ kind, colors, rand }: { kind: ArtKind; colors: string[]; rand: () => number }) {
  const c0 = colors[0];
  const c1 = colors[1] ?? '#E6B957';
  const shadow = <ellipse cx="200" cy="262" rx="150" ry="18" fill="rgba(36,51,42,0.12)" />;
  switch (kind) {
    case 'bowl':
      return (
        <g>
          {shadow}
          <path d="M60 150 Q200 330 340 150 Z" fill="#F8F7F0" stroke="#D9D2C2" strokeWidth="3" />
          <ellipse cx="200" cy="150" rx="140" ry="44" fill="#FFFFFF" stroke="#D9D2C2" strokeWidth="3" />
          <Sectors cx={200} cy={150} r={124} colors={colors} rand={rand} />
          <path d="M100 205 Q200 262 300 205" stroke="#245C42" strokeWidth="8" fill="none" opacity="0.25" strokeLinecap="round" />
        </g>
      );
    case 'soup':
      return (
        <g>
          {shadow}
          <path d="M55 140 Q200 340 345 140 Z" fill="#245C42" />
          <ellipse cx="200" cy="140" rx="145" ry="46" fill="#F8F7F0" />
          <ellipse cx="200" cy="142" rx="128" ry="38" fill={c0} />
          <Blobs cx={200} cy={140} rx={100} ry={26} colors={colors.slice(1).length ? colors.slice(1) : ['#69A96B']} rand={rand} count={10} size={0.6} />
          <path d="M270 70 Q290 40 330 30" stroke="#92765B" strokeWidth="10" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'plate':
      return (
        <g>
          {shadow}
          <ellipse cx="200" cy="160" rx="165" ry="92" fill="#FFFFFF" stroke="#D9D2C2" strokeWidth="3" />
          <ellipse cx="200" cy="160" rx="128" ry="68" fill="#F8F7F0" />
          <Blobs cx={200} cy={158} rx={110} ry={56} colors={colors} rand={rand} count={22} />
        </g>
      );
    case 'pan':
      return (
        <g>
          {shadow}
          <rect x="300" y="150" width="90" height="18" rx="9" fill="#24332A" transform="rotate(-12 300 150)" />
          <ellipse cx="190" cy="160" rx="150" ry="86" fill="#2F3B34" />
          <ellipse cx="190" cy="156" rx="132" ry="72" fill="#3B4A41" />
          <Blobs cx={190} cy={156} rx={112} ry={58} colors={colors} rand={rand} count={24} />
        </g>
      );
    case 'pasta': {
      const lines = [];
      for (let i = 0; i < 14; i++) {
        const y = 120 + rand() * 80;
        const x = 90 + rand() * 60;
        lines.push(<path key={i} d={`M${x} ${y} q 40 ${-30 + rand() * 60} 80 0 t 80 0`} stroke={colors.find((c) => c === '#C79A5B') ?? '#E2BF7A'} strokeWidth="9" fill="none" strokeLinecap="round" />);
      }
      return (
        <g>
          {shadow}
          <ellipse cx="200" cy="160" rx="165" ry="92" fill="#FFFFFF" stroke="#D9D2C2" strokeWidth="3" />
          {lines}
          <Blobs cx={200} cy={155} rx={95} ry={45} colors={colors.filter((c) => c !== '#C79A5B')} rand={rand} count={14} size={0.8} />
        </g>
      );
    }
    case 'glass':
      return (
        <g>
          {shadow}
          <path d="M70 120 Q200 320 330 120 Z" fill="#FFFFFF" stroke="#D9D2C2" strokeWidth="3" />
          <ellipse cx="200" cy="120" rx="130" ry="40" fill={c0} />
          <Blobs cx={200} cy={118} rx={100} ry={26} colors={colors.slice(1).length ? colors.slice(1) : ['#E6B957']} rand={rand} count={12} size={0.7} />
        </g>
      );
    case 'jar':
      return (
        <g>
          {shadow}
          <rect x="130" y="40" width="140" height="220" rx="26" fill="rgba(255,255,255,0.7)" stroke="#B9C9B5" strokeWidth="4" />
          <rect x="138" y="150" width="124" height="102" rx="20" fill="#EFE6D2" />
          <rect x="138" y="110" width="124" height="44" fill={c1} opacity="0.9" />
          <rect x="138" y="86" width="124" height="28" fill={c0} />
          <rect x="122" y="28" width="156" height="22" rx="6" fill="#92765B" />
          <Blobs cx={200} cy={96} rx={50} ry={8} colors={colors} rand={rand} count={6} size={0.6} />
        </g>
      );
    case 'stack':
      return (
        <g>
          {shadow}
          <ellipse cx="200" cy="230" rx="160" ry="30" fill="#FFFFFF" stroke="#D9D2C2" strokeWidth="3" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <ellipse cx="200" cy={212 - i * 26} rx="110" ry="26" fill="#C98F4A" />
              <ellipse cx="200" cy={206 - i * 26} rx="108" ry="24" fill="#E0B070" />
            </g>
          ))}
          <path d="M150 128 Q200 150 250 128 L240 150 Q200 165 160 150 Z" fill="#B86A1E" opacity="0.8" />
          <Blobs cx={200} cy={124} rx={60} ry={12} colors={colors.filter((c) => !['#C8A77A', '#D8C39A', '#FFFFFF'].includes(c))} rand={rand} count={7} size={0.8} />
        </g>
      );
    case 'toast':
      return (
        <g>
          {shadow}
          <ellipse cx="200" cy="170" rx="175" ry="85" fill="#FFFFFF" stroke="#D9D2C2" strokeWidth="3" />
          {[-75, 75].map((dx, i) => (
            <g key={i} transform={`translate(${200 + dx} 165) rotate(${i ? 8 : -8})`}>
              <path d="M-62 60 L-62 -30 Q-62 -70 0 -70 Q62 -70 62 -30 L62 60 Z" fill="#A9784A" />
              <path d="M-52 52 L-52 -26 Q-52 -60 0 -60 Q52 -60 52 -26 L52 52 Z" fill="#D9AE78" />
              <Blobs cx={0} cy={0} rx={42} ry={44} colors={colors.filter((c) => c !== '#A9784A')} rand={rand} count={9} size={0.85} />
            </g>
          ))}
        </g>
      );
    case 'wrap':
      return (
        <g>
          {shadow}
          <ellipse cx="200" cy="170" rx="175" ry="85" fill="#FFFFFF" stroke="#D9D2C2" strokeWidth="3" />
          {[-70, 70].map((dx, i) => (
            <g key={i} transform={`translate(${200 + dx} 165) rotate(${i ? 20 : -20})`}>
              <rect x="-50" y="-70" width="100" height="140" rx="40" fill="#E2C59A" />
              <ellipse cx="0" cy="-58" rx="44" ry="20" fill="#F2E2C4" />
              <Blobs cx={0} cy={-58} rx={36} ry={14} colors={colors.filter((c) => c !== '#D9B98A' && c !== '#CFA571')} rand={rand} count={9} size={0.55} />
            </g>
          ))}
        </g>
      );
    case 'burger':
      return (
        <g>
          {shadow}
          <path d="M100 210 h200 a20 20 0 0 1 -20 30 h-160 a20 20 0 0 1 -20 -30z" fill="#C48A4A" />
          <rect x="95" y="188" width="210" height="22" rx="10" fill="#7EB65A" />
          <rect x="100" y="160" width="200" height="30" rx="14" fill={colors.find((c) => c === '#2B2B33') ?? '#5A3E2B'} />
          <rect x="105" y="146" width="190" height="14" rx="6" fill="#D9453B" />
          <path d="M100 146 Q200 40 300 146 Z" fill="#D6964F" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse key={i} cx={150 + i * 20} cy={110 - (i % 2) * 10} rx="4" ry="2.5" fill="#F8F7F0" />
          ))}
        </g>
      );
    case 'snack':
    default:
      return (
        <g>
          {shadow}
          <rect x="60" y="90" width="280" height="150" rx="30" fill="#C9A877" />
          <rect x="70" y="98" width="260" height="134" rx="24" fill="#E4C99A" />
          <Blobs cx={200} cy={165} rx={110} ry={55} colors={colors} rand={rand} count={20} size={1.05} />
        </g>
      );
  }
}

function RecipeArtInner({ recipe, className }: { recipe: Pick<Recipe, 'id' | 'category' | 'art' | 'ingredients' | 'name'>; className?: string }) {
  const rand = rng(recipe.id);
  const colors = colorsFor(recipe);
  const [b0, b1] = BG[recipe.category] ?? BG.lunch;
  const gid = `bg-${recipe.id.replace(/[^a-z0-9]/gi, '')}`;
  return (
    <svg viewBox="0 0 400 300" className={className} role="img" aria-label={`Illustration of ${recipe.name}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={b0} />
          <stop offset="1" stopColor={b1} />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${gid})`} />
      <circle cx="350" cy="40" r="60" fill="#FFFFFF" opacity="0.25" />
      <path d="M20 40 q20 -30 50 -10 q-20 30 -50 10z" fill="#69A96B" opacity="0.5" />
      <Vessel kind={recipe.art} colors={colors} rand={rand} />
    </svg>
  );
}

export const RecipeArt = memo(RecipeArtInner);
