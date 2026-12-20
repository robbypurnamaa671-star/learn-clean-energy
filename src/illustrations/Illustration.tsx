import { memo, type ReactElement } from 'react';
import { Arrow, Battery, Box, C, Car, Cloud, Ground, Hills, House, Label, Num, PanelRow, Pylon, Sky, Smoke, Sun, Svg, Tree, Turbine, Waves } from './parts';

type Draw = () => ReactElement;

const scenes: Record<string, { label: string; draw: Draw }> = {
  // ---------------- energy sources ----------------
  solar: {
    label: 'Solar panels in a sunny field',
    draw: () => (
      <Svg label="Solar panels in a sunny field">
        <Sky /><Sun x={250} y={42} r={20} /><Cloud x={40} y={40} s={0.9} /><Hills y={128} /><Ground y={140} />
        <PanelRow x={30} y={150} n={3} /><PanelRow x={160} y={156} n={4} w={30} />
        {[0, 1, 2].map((i) => <line key={i} x1={238 - i * 14} y1={58 + i * 4} x2={205 - i * 22} y2={110 + i * 6} stroke={C.sun} strokeWidth="2" strokeDasharray="4 5" opacity={0.8} />)}
      </Svg>
    ),
  },
  wind: {
    label: 'Wind turbines on rolling hills',
    draw: () => (
      <Svg label="Wind turbines on rolling hills">
        <Sky /><Cloud x={30} y={36} /><Cloud x={220} y={28} s={0.8} /><Hills y={130} /><Ground y={146} />
        <Turbine x={90} y={140} s={0.9} /><Turbine x={180} y={128} s={0.75} /><Turbine x={250} y={142} s={0.6} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${10 + i * 6} ${70 + i * 16} q20 -6 40 0`} stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" />)}
      </Svg>
    ),
  },
  hydro: {
    label: 'A hydroelectric dam with a reservoir',
    draw: () => (
      <Svg label="A hydroelectric dam with a reservoir">
        <Sky /><Sun x={60} y={36} r={14} /><path d="M0 70 L90 40 L150 80 L220 45 L320 75 V180 H0Z" fill={C.rock} opacity={0.55} />
        <rect x="0" y="92" width="140" height="88" fill={C.water} />
        <path d="M140 80 L170 80 L185 180 L140 180Z" fill="#d8dde0" stroke={C.metal2} />
        <path d="M185 150 q30 -6 60 4 t75 0 V180 H185Z" fill={C.water} />
        {[0, 1, 2].map((i) => <path key={i} d={`M186 ${150 + i * 7} q12 -3 24 0`} stroke="#fff" strokeWidth="1.5" fill="none" />)}
        <rect x="200" y="118" width="34" height="22" fill="#f3efe6" stroke="#c9c0ae" /><Pylon x={280} y={150} s={1} />
      </Svg>
    ),
  },
  geothermal: {
    label: 'A geothermal power plant above hot rock',
    draw: () => (
      <Svg label="A geothermal power plant above hot rock">
        <Sky /><rect x="0" y="100" width="320" height="80" fill={C.rock} /><rect x="0" y="140" width="320" height="40" fill={C.rock2} />
        <path d="M0 170 Q80 150 160 168 T320 160 V180 H0Z" fill={C.lava} opacity={0.85} />
        <rect x="70" y="72" width="60" height="28" fill="#f3efe6" stroke="#c9c0ae" /><path d="M150 100 L158 58 H184 L192 100Z" fill="#d8dde0" stroke={C.metal2} />
        <Smoke x={165} y={50} /><line x1="100" y1="100" x2="100" y2="165" stroke={C.metal2} strokeWidth="4" /><line x1="230" y1="100" x2="230" y2="165" stroke={C.water2} strokeWidth="4" />
        <path d="M130 86 H230 V100" stroke={C.metal2} strokeWidth="3" fill="none" />
        <Arrow x1={92} y1={160} x2={92} y2={110} color={C.lava} /><Arrow x1={238} y1={110} x2={238} y2={160} color={C.water} />
      </Svg>
    ),
  },
  biomass: {
    label: 'Biomass: crops, wood and a biogas plant',
    draw: () => (
      <Svg label="Biomass: crops, wood and a biogas plant">
        <Sky /><Sun x={270} y={36} r={14} /><Ground y={128} />
        {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${20 + i * 12} 140 q-4 -16 0 -26 q4 10 0 26`} fill={C.grass2} />)}
        <Tree x={150} y={130} s={1.2} /><Tree x={175} y={134} s={0.9} />
        <rect x="200" y="96" width="44" height="40" fill="#f3efe6" stroke="#c9c0ae" /><ellipse cx="270" cy="114" rx="22" ry="22" fill="#9cc48b" stroke={C.grass2} />
        <rect x="248" y="114" width="44" height="22" fill="#9cc48b" stroke={C.grass2} /><Smoke x={214} y={86} />
        <g fill="#b0855c"><rect x="120" y="150" width="40" height="8" rx="4" /><rect x="128" y="142" width="40" height="8" rx="4" /></g>
      </Svg>
    ),
  },
  tidal: {
    label: 'Underwater tidal turbines',
    draw: () => (
      <Svg label="Underwater tidal turbines">
        <Sky /><circle cx="270" cy="34" r="14" fill="#eef1f3" /><Waves y={60} color={C.water} /><rect x="0" y="62" width="320" height="118" fill={C.water2} opacity={0.6} />
        <path d="M0 165 Q80 150 160 162 T320 158 V180 H0Z" fill={C.rock} />
        {[80, 200].map((x) => (
          <g key={x}><rect x={x - 3} y="120" width="6" height="42" fill={C.metal2} /><circle cx={x} cy="118" r="6" fill={C.metal} />
            {[0, 120, 240].map((a) => <path key={a} d={`M${x} 118 q4 -10 0 -24 q-4 14 0 24`} fill={C.white} transform={`rotate(${a} ${x} 118)`} />)}</g>
        ))}
        {[0, 1, 2].map((i) => <Arrow key={i} x1={20} y1={90 + i * 18} x2={60} y2={90 + i * 18} color="#fff" w={1.5} />)}
      </Svg>
    ),
  },
  wave: {
    label: 'Wave energy buoys on the ocean',
    draw: () => (
      <Svg label="Wave energy buoys on the ocean">
        <Sky /><Cloud x={40} y={30} /><path d="M0 90 q40 -26 80 0 t80 0 t80 0 t80 0 V180 H0Z" fill={C.water} />
        <path d="M0 110 q40 -20 80 0 t80 0 t80 0 t80 0 V180 H0Z" fill={C.water2} opacity={0.7} />
        {[60, 150, 240].map((x, i) => (
          <g key={x}><rect x={x - 10} y={74 + (i % 2) * 10} width="20" height="16" rx="4" fill={C.amber} stroke="#c58e1d" /><line x1={x} y1={90 + (i % 2) * 10} x2={x} y2={170} stroke={C.dark} strokeWidth="1" strokeDasharray="3 3" /></g>
        ))}
      </Svg>
    ),
  },
  coal: {
    label: 'A coal power station with smoke',
    draw: () => (
      <Svg label="A coal power station with smoke">
        <rect width="320" height="180" fill="#dfe3e3" /><Ground y={140} color="#9aa58f" />
        <path d="M40 140 L50 70 H90 L100 140Z" fill="#cfd5d6" stroke={C.metal2} /><Smoke x={60} y={60} /><Smoke x={84} y={46} />
        <rect x="120" y="90" width="80" height="50" fill="#b9c0c2" /><rect x="180" y="40" width="10" height="50" fill="#8b9aa3" /><Smoke x={182} y={34} />
        <path d="M220 140 L235 120 H270 L285 140Z" fill="#2b2b2b" /><Pylon x={300} y={140} />
      </Svg>
    ),
  },
  oil: {
    label: 'An oil pump jack and refinery',
    draw: () => (
      <Svg label="An oil pump jack and refinery">
        <Sky /><Ground y={140} color="#d8c49a" />
        <g transform="translate(70 140)"><path d="M-20 0 L0 -40 L20 0" stroke={C.dark} strokeWidth="4" fill="none" /><rect x="-45" y="-48" width="90" height="8" rx="3" fill={C.coral} transform="rotate(-10)" /><path d="M-50 -38 q-12 6 -8 24" stroke={C.dark} strokeWidth="4" fill="none" /></g>
        {[180, 210, 240].map((x, i) => <rect key={x} x={x} y={80 + i * 8} width="18" height={60 - i * 8} fill="#cfd5d6" stroke={C.metal2} />)}
        <rect x="265" y="60" width="8" height="80" fill={C.metal2} /><path d="M269 60 q-4 -8 0 -14 q6 6 0 14" fill={C.amber} />
      </Svg>
    ),
  },
  gas: {
    label: 'A natural gas power plant and pipeline',
    draw: () => (
      <Svg label="A natural gas power plant and pipeline">
        <Sky /><Ground y={140} color="#aac59a" />
        <rect x="0" y="128" width="130" height="8" fill="#f2b84b" stroke="#c58e1d" />
        <rect x="130" y="90" width="90" height="50" fill="#eef1f3" stroke={C.metal2} /><rect x="160" y="50" width="12" height="40" fill={C.metal2} />
        <path d="M166 46 q-6 -10 0 -18 q8 8 0 18" fill="#6cb7e6" opacity={0.8} /><Pylon x={270} y={140} />
      </Svg>
    ),
  },
  nuclear: {
    label: 'A nuclear power plant with cooling towers',
    draw: () => (
      <Svg label="A nuclear power plant with cooling towers">
        <Sky /><Ground y={140} />
        <path d="M30 140 Q44 100 36 60 H90 Q82 100 96 140Z" fill="#e6eaeb" stroke={C.metal2} /><path d="M110 140 Q124 100 116 60 H170 Q162 100 176 140Z" fill="#e6eaeb" stroke={C.metal2} />
        <g fill="#fff" opacity={0.95}><circle cx="62" cy="50" r="12" /><circle cx="76" cy="40" r="14" /><circle cx="142" cy="50" r="12" /><circle cx="156" cy="40" r="14" /></g>
        <rect x="200" y="100" width="50" height="40" fill="#d8dde0" stroke={C.metal2} /><path d="M200 100 Q225 70 250 100Z" fill="#d8dde0" stroke={C.metal2} /><Pylon x={290} y={140} />
      </Svg>
    ),
  },
  // ---------------- technologies ----------------
  'solar-thermal': {
    label: 'Solar water heater on a roof',
    draw: () => (
      <Svg label="Solar water heater on a roof">
        <Sky /><Sun x={260} y={40} r={16} /><Ground y={150} /><House x={110} y={150} s={1.6} />
        <g transform="translate(150 70) rotate(-26)"><rect x="0" y="0" width="54" height="24" fill="#1f2d3d" stroke={C.metal2} />{[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={5 + i * 9} y1="2" x2={5 + i * 9} y2="22" stroke="#6b7f99" strokeWidth="3" />)}</g>
        <rect x="185" y="38" width="36" height="14" rx="7" fill="#eef1f3" stroke={C.metal2} />
      </Svg>
    ),
  },
  csp: {
    label: 'Concentrated solar power tower with mirrors',
    draw: () => (
      <Svg label="Concentrated solar power tower with mirrors">
        <Sky /><Sun x={50} y={34} r={16} /><Ground y={140} color="#e1c88f" />
        <rect x="155" y="40" width="10" height="100" fill="#d8dde0" stroke={C.metal2} /><circle cx="160" cy="42" r="10" fill={C.sun} stroke="#e8a838" />
        {[40, 75, 110, 210, 245, 280].map((x) => <g key={x}><rect x={x - 1} y="128" width="2" height="12" fill={C.metal2} /><rect x={x - 12} y="124" width="24" height="5" fill="#a9c9e6" transform={`rotate(${x < 160 ? -12 : 12} ${x} 126)`} /><line x1={x} y1="124" x2="160" y2="46" stroke={C.sun} strokeWidth="1" opacity={0.6} /></g>)}
      </Svg>
    ),
  },
  rooftop: {
    label: 'A house with rooftop solar panels',
    draw: () => (
      <Svg label="A house with rooftop solar panels">
        <Sky /><Sun x={260} y={40} r={18} /><Cloud x={40} y={40} s={0.8} /><Ground y={150} /><House x={90} y={150} s={2} solar /><Tree x={250} y={150} s={1.4} />
      </Svg>
    ),
  },
  portable: {
    label: 'A portable solar generator with foldable panels',
    draw: () => (
      <Svg label="A portable solar generator with foldable panels">
        <Sky /><Sun x={270} y={36} r={14} /><Ground y={140} />
        <g transform="translate(40 138)"><path d="M0 0 L20 -50 L60 -50 L40 0Z" fill={C.panel} stroke={C.panelLine} /><path d="M40 0 L60 -50 L100 -50 L80 0Z" fill={C.panel} stroke={C.panelLine} /></g>
        <rect x="170" y="100" width="70" height="44" rx="8" fill="#eef1f3" stroke={C.dark} strokeWidth="1.5" /><rect x="180" y="110" width="22" height="12" rx="2" fill={C.green} />
        <circle cx="222" cy="116" r="4" fill={C.dark} /><path d="M120 130 C140 140 150 120 170 122" stroke={C.dark} strokeWidth="2" fill="none" />
      </Svg>
    ),
  },
  vawt: {
    label: 'A vertical-axis wind turbine',
    draw: () => (
      <Svg label="A vertical-axis wind turbine">
        <Sky /><Cloud x={40} y={30} /><Ground y={150} />
        <rect x="157" y="40" width="6" height="110" fill={C.metal2} />
        <path d="M160 45 C120 70 120 110 160 135" stroke={C.white} strokeWidth="5" fill="none" /><path d="M160 45 C200 70 200 110 160 135" stroke={C.white} strokeWidth="5" fill="none" />
        <path d="M160 45 C120 70 120 110 160 135 M160 45 C200 70 200 110 160 135" stroke={C.metal2} strokeWidth="1" fill="none" />
      </Svg>
    ),
  },
  offshore: {
    label: 'An offshore wind farm at sea',
    draw: () => (
      <Svg label="An offshore wind farm at sea">
        <Sky /><Cloud x={30} y={30} /><Waves y={135} color={C.water} />
        <Turbine x={80} y={140} s={0.8} /><Turbine x={170} y={140} s={0.65} /><Turbine x={250} y={140} s={0.5} />
        {[80, 170, 250].map((x) => <rect key={x} x={x - 4} y="136" width="8" height="8" fill={C.amber} />)}
      </Svg>
    ),
  },
  battery: {
    label: 'A large battery storage unit',
    draw: () => (
      <Svg label="A large battery storage unit">
        <Sky /><Ground y={150} />
        {[40, 110, 180].map((x) => <g key={x}><rect x={x} y="88" width="60" height="62" rx="4" fill="#eef1f3" stroke={C.metal2} />{[0, 1, 2].map((r) => <rect key={r} x={x + 8} y={98 + r * 16} width="44" height="10" rx="2" fill={C.green} opacity={0.6 + r * 0.13} />)}</g>)}
        <Battery x={258} y={72} s={0.9} level={0.8} />
      </Svg>
    ),
  },
  pumped: {
    label: 'Pumped hydro storage with two reservoirs',
    draw: () => (
      <Svg label="Pumped hydro storage with two reservoirs">
        <Sky /><path d="M0 60 L120 40 L200 120 L320 140 V180 H0Z" fill={C.rock} opacity={0.6} />
        <ellipse cx="60" cy="58" rx="50" ry="10" fill={C.water} /><ellipse cx="260" cy="150" rx="55" ry="12" fill={C.water} />
        <path d="M100 60 L210 140" stroke={C.metal2} strokeWidth="5" /><rect x="200" y="132" width="24" height="16" fill="#eef1f3" stroke={C.metal2} />
        <Arrow x1={130} y1={70} x2={180} y2={110} color={C.water2} /><Arrow x1={175} y1={125} x2={125} y2={88} color={C.green} />
        <Label x={150} y={20} size={10} bold>Pump up when power is cheap · Generate when needed</Label>
      </Svg>
    ),
  },
  thermal: {
    label: 'Thermal storage tanks',
    draw: () => (
      <Svg label="Thermal storage tanks">
        <Sky /><Ground y={150} />
        <rect x="60" y="60" width="80" height="90" rx="12" fill={C.coral} opacity={0.85} /><rect x="180" y="60" width="80" height="90" rx="12" fill="#6cb7e6" />
        <Label x={100} y={110} size={11} bold>Hot</Label><Label x={220} y={110} size={11} bold>Cold</Label>
        <path d="M140 80 H180 M180 130 H140" stroke={C.metal2} strokeWidth="5" />
      </Svg>
    ),
  },
  hydrogen: {
    label: 'Hydrogen electrolyser and storage tanks',
    draw: () => (
      <Svg label="Hydrogen electrolyser and storage tanks">
        <Sky /><Ground y={150} /><PanelRow x={10} y={150} n={2} w={28} />
        <rect x="100" y="96" width="70" height="54" rx="6" fill="#eef1f3" stroke={C.metal2} /><Label x={135} y={127} size={10} bold>H₂O → H₂</Label>
        {[200, 240, 280].map((x) => <rect key={x} x={x - 14} y="80" width="28" height="70" rx="14" fill="#dceffa" stroke={C.water2} />)}
        <Label x={240} y={120} size={12} bold>H₂</Label>
      </Svg>
    ),
  },
  ev: {
    label: 'An electric car charging',
    draw: () => (
      <Svg label="An electric car charging">
        <Sky /><Ground y={150} color="#bcc6c2" /><Car x={70} y={146} s={1.6} />
        <rect x="250" y="80" width="28" height="70" rx="4" fill="#eef1f3" stroke={C.dark} /><rect x="256" y="88" width="16" height="12" fill={C.green} />
        <path d="M250 110 C220 110 220 125 210 120" stroke={C.dark} strokeWidth="3" fill="none" />
      </Svg>
    ),
  },
  scooter: {
    label: 'An electric scooter',
    draw: () => (
      <Svg label="An electric scooter">
        <Sky /><Ground y={150} color="#bcc6c2" />
        <g transform="translate(100 140)"><circle cx="0" cy="0" r="14" fill={C.dark} /><circle cx="110" cy="0" r="14" fill={C.dark} />
          <path d="M0 0 L30 -24 H80 L110 0" stroke={C.green} strokeWidth="8" fill="none" strokeLinejoin="round" /><path d="M95 -10 L80 -70 H66" stroke={C.dark} strokeWidth="4" fill="none" />
          <rect x="34" y="-36" width="40" height="12" rx="4" fill={C.lime} /></g>
      </Svg>
    ),
  },
  bus: {
    label: 'An electric bus',
    draw: () => (
      <Svg label="An electric bus">
        <Sky /><Ground y={150} color="#bcc6c2" />
        <rect x="40" y="80" width="230" height="60" rx="10" fill={C.green} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={56 + i * 40} y="90" width="30" height="22" rx="3" fill={C.sky} />)}
        <circle cx="90" cy="142" r="12" fill={C.dark} /><circle cx="220" cy="142" r="12" fill={C.dark} /><path d="M150 80 L160 60 H190 L200 80" stroke={C.dark} strokeWidth="3" fill="none" />
      </Svg>
    ),
  },
  charger: {
    label: 'EV charging station',
    draw: () => (
      <Svg label="EV charging station">
        <Sky /><Ground y={150} color="#bcc6c2" /><rect x="40" y="40" width="240" height="14" rx="4" fill={C.forest} />
        {[90, 180].map((x) => <g key={x}><rect x={x} y="80" width="36" height="70" rx="6" fill="#eef1f3" stroke={C.dark} /><rect x={x + 8} y="90" width="20" height="14" fill={C.green} /><path d={`M${x + 18} 112 l-5 10 h6 l-3 10 9 -14 h-6 l3 -6z`} fill={C.amber} /></g>)}
      </Svg>
    ),
  },
  grid: {
    label: 'Power grid: plant, lines and homes',
    draw: () => (
      <Svg label="Power grid: plant, lines and homes">
        <Sky /><Ground y={150} /><Turbine x={40} y={150} s={0.6} /><PanelRow x={70} y={150} n={1} w={26} />
        <Pylon x={130} y={150} /><Pylon x={190} y={150} /><path d="M120 110 Q160 120 200 110 M200 110 Q230 118 250 122" stroke={C.dark} strokeWidth="1" fill="none" />
        <House x={240} y={150} s={0.9} /><House x={280} y={154} s={0.6} />
      </Svg>
    ),
  },
  microgrid: {
    label: 'A microgrid with solar, battery and homes',
    draw: () => (
      <Svg label="A microgrid with solar, battery and homes">
        <Sky /><Sun x={280} y={34} r={12} /><Ground y={150} />
        <House x={30} y={150} s={0.9} /><House x={100} y={150} s={0.9} solar /><PanelRow x={170} y={150} n={2} w={26} /><Battery x={250} y={92} s={0.7} />
        <path d="M60 160 H280" stroke={C.amber} strokeWidth="3" strokeDasharray="6 4" />
      </Svg>
    ),
  },
  ems: {
    label: 'Energy management dashboard',
    draw: () => (
      <Svg label="Energy management dashboard">
        <rect width="320" height="180" fill={C.sky2} /><rect x="40" y="24" width="240" height="132" rx="12" fill="#fff" stroke={C.metal} />
        {[40, 70, 55, 90, 65, 100, 80].map((h, i) => <rect key={i} x={64 + i * 28} y={136 - h} width="16" height={h} rx="3" fill={i === 5 ? C.green : '#b9dfc8'} />)}
        <polyline points="64,70 92,60 120,74 148,48 176,58 204,40 232,52" stroke={C.water2} strokeWidth="2" fill="none" />
      </Svg>
    ),
  },
  meter: {
    label: 'A smart electricity meter',
    draw: () => (
      <Svg label="A smart electricity meter">
        <rect width="320" height="180" fill={C.sky2} /><rect x="110" y="20" width="100" height="140" rx="14" fill="#fff" stroke={C.metal2} />
        <rect x="124" y="38" width="72" height="34" rx="4" fill={C.forest} /><text x="160" y="61" textAnchor="middle" fill={C.lime} fontSize="14" fontFamily="monospace" fontWeight="700">2.4 kWh</text>
        {[0, 1, 2].map((i) => <circle key={i} cx={136 + i * 24} cy="94" r="6" fill={i === 0 ? C.green : C.metal} />)}
        <path d="M230 50 q14 14 0 28 M242 42 q22 22 0 44" stroke={C.water2} strokeWidth="3" fill="none" />
      </Svg>
    ),
  },
  // ---------------- lesson diagrams ----------------
  'energy-forms': {
    label: 'Forms of energy',
    draw: () => (
      <Svg label="Forms of energy" h={170}>
        <rect width="320" height="170" fill={C.sky2} />
        {[
          ['Chemical', 'food, fuel', C.coral], ['Kinetic', 'motion', C.water], ['Thermal', 'heat', C.amber], ['Radiant', 'light', C.sun],
          ['Electrical', 'current', C.green], ['Potential', 'height', '#8fb7d9'], ['Nuclear', 'atoms', '#b39ddb'], ['Sound', 'vibration', '#9ccc65'],
        ].map(([n, s, c], i) => (
          <g key={n}><rect x={14 + (i % 4) * 76} y={18 + Math.floor(i / 4) * 74} width="68" height="62" rx="12" fill="#fff" stroke={c} strokeWidth="2" />
            <circle cx={48 + (i % 4) * 76} cy={38 + Math.floor(i / 4) * 74} r="9" fill={c} />
            <text x={48 + (i % 4) * 76} y={60 + Math.floor(i / 4) * 74} textAnchor="middle" fontSize="9" fontWeight="700" fill={C.dark}>{n}</text>
            <text x={48 + (i % 4) * 76} y={71 + Math.floor(i / 4) * 74} textAnchor="middle" fontSize="7.5" fill={C.dark} opacity={0.7}>{s}</text></g>
        ))}
      </Svg>
    ),
  },
  circuit: {
    label: 'A simple circuit with battery, switch and bulb',
    draw: () => (
      <Svg label="A simple circuit with battery, switch and bulb" h={160}>
        <rect width="320" height="160" fill={C.sky2} /><rect x="60" y="30" width="200" height="100" rx="10" fill="none" stroke={C.dark} strokeWidth="3" />
        <rect x="40" y="62" width="40" height="36" rx="4" fill={C.green} /><Label x={60} y={116} bold>Battery (V)</Label>
        <circle cx="260" cy="80" r="16" fill={C.sunGlow} stroke={C.dark} strokeWidth="2" /><Label x={262} y={114} bold>Bulb (R)</Label>
        <Arrow x1={110} y1={22} x2={200} y2={22} color={C.coral} /><Label x={155} y={16} bold>Current (A)</Label>
      </Svg>
    ),
  },
  generator: {
    label: 'A generator: magnet spinning inside a coil',
    draw: () => (
      <Svg label="A generator: magnet spinning inside a coil" h={160}>
        <rect width="320" height="160" fill={C.sky2} />
        <circle cx="140" cy="80" r="52" fill="none" stroke="#c97b3d" strokeWidth="10" strokeDasharray="6 3" />
        <rect x="112" y="68" width="28" height="24" fill={C.coral} /><rect x="140" y="68" width="28" height="24" fill="#5d86c4" />
        <text x="126" y="84" textAnchor="middle" fill="#fff" fontWeight="800" fontSize="11">N</text><text x="154" y="84" textAnchor="middle" fill="#fff" fontWeight="800" fontSize="11">S</text>
        <path d="M140 24 a56 56 0 0 1 50 30" stroke={C.dark} strokeWidth="2" fill="none" /><Arrow x1={186} y1={48} x2={192} y2={58} color={C.dark} />
        <Arrow x1={200} y1={80} x2={290} y2={80} color={C.green} w={3} /><Label x={250} y={72} bold>Electricity</Label><Label x={140} y={150}>Copper coil</Label>
      </Svg>
    ),
  },
  'lifecycle-chart': {
    label: 'Approximate lifecycle emissions by source (g CO2-eq per kWh, IPCC AR5 medians)',
    draw: () => {
      const rows: [string, number][] = [['Coal', 820], ['Gas (CC)', 490], ['Biomass', 230], ['Solar PV', 48], ['Geothermal', 38], ['Hydro', 24], ['Nuclear', 12], ['Wind', 11]];
      return (
        <Svg label="Approximate lifecycle emissions by source (g CO2-eq per kWh, IPCC AR5 medians)" h={200}>
          <rect width="320" height="200" fill={C.sky2} />
          {rows.map(([n, v], i) => (
            <g key={n}><text x="76" y={26 + i * 21} textAnchor="end" fontSize="9.5" fontWeight="600" fill={C.dark}>{n}</text>
              <rect x="82" y={17 + i * 21} width={Math.max(3, (v / 820) * 190)} height="12" rx="3" fill={v > 300 ? C.coral : v > 100 ? C.amber : C.green} />
              <text x={88 + Math.max(3, (v / 820) * 190)} y={27 + i * 21} fontSize="9" fill={C.dark}>{v}</text></g>
          ))}
          <text x="160" y="194" textAnchor="middle" fontSize="8" fill={C.dark} opacity={0.75}>g CO₂-eq/kWh · IPCC AR5 medians · approximate</text>
        </Svg>
      );
    },
  },
  'pv-cell': {
    label: 'Inside a solar cell: photons free electrons at the p–n junction',
    draw: () => (
      <Svg label="Inside a solar cell: photons free electrons at the p–n junction" h={170}>
        <rect width="320" height="170" fill={C.sky2} /><Sun x={40} y={30} r={12} />
        <rect x="80" y="60" width="180" height="34" fill="#5d86c4" /><rect x="80" y="94" width="180" height="40" fill="#24406b" />
        <text x="270" y="82" fontSize="9" fill="currentColor" fontWeight="700">n-type</text><text x="270" y="118" fontSize="9" fill="currentColor" fontWeight="700">p-type</text>
        {[110, 160, 210].map((x) => <Arrow key={x} x1={x - 40} y1={20} x2={x} y2={56} color={C.sun} />)}
        {[120, 170, 220].map((x) => <circle key={x} cx={x} cy="76" r="4" fill={C.lime} />)}
        <path d="M80 60 V40 H40 V150 H80 V134" stroke={C.dark} strokeWidth="2" fill="none" /><circle cx="40" cy="95" r="10" fill={C.sunGlow} stroke={C.dark} />
        <Label x={168} y={155}>Freed electrons flow through the circuit</Label>
      </Svg>
    ),
  },
  'turbine-parts': {
    label: 'Wind turbine parts: blades, hub, nacelle with gearbox and generator, tower',
    draw: () => (
      <Svg label="Wind turbine parts" h={200}>
        <rect width="320" height="200" fill={C.sky2} /><g transform="translate(-20 20)"><Turbine x={120} y={175} s={1.1} spin={false} /></g>
        <Label x={210} y={30} anchor="start" bold>Blades</Label><line x1="205" y1="27" x2="130" y2="40" stroke="currentColor" strokeWidth="0.7" />
        <Label x={210} y={85} anchor="start" bold>Nacelle: gearbox + generator</Label><line x1="205" y1="82" x2="112" y2="104" stroke="currentColor" strokeWidth="0.7" />
        <Label x={210} y={150} anchor="start" bold>Tower</Label><line x1="205" y1="147" x2="104" y2="150" stroke="currentColor" strokeWidth="0.7" />
      </Svg>
    ),
  },
  'power-curve': {
    label: 'Wind turbine power curve',
    draw: () => {
      const pts = Array.from({ length: 31 }, (_, v) => {
        const f = v < 3 || v >= 25 ? 0 : v >= 12 ? 1 : (v ** 3 - 27) / (1728 - 27);
        return `${40 + v * 8.6},${150 - f * 110}`;
      }).join(' ');
      return (
        <Svg label="Wind turbine power curve" h={180}>
          <rect width="320" height="180" fill={C.sky2} /><line x1="40" y1="150" x2="305" y2="150" stroke={C.dark} /><line x1="40" y1="150" x2="40" y2="30" stroke={C.dark} />
          <polyline points={pts} fill="none" stroke={C.green} strokeWidth="3" />
          <Label x={66} y={166}>cut-in</Label><Label x={143} y={166}>rated</Label><Label x={255} y={166}>cut-out</Label>
          <Label x={300} y={176} anchor="end">wind speed (m/s)</Label><Label x={46} y={26} anchor="start">power</Label>
        </Svg>
      );
    },
  },
  'hydro-dam': {
    label: 'Hydropower: reservoir, penstock, turbine and generator, with head marked',
    draw: () => (
      <Svg label="Hydropower diagram with head" h={180}>
        <rect width="320" height="180" fill={C.sky2} /><rect x="0" y="50" width="120" height="130" fill={C.water} /><path d="M120 40 H150 L175 180 H120Z" fill="#d8dde0" stroke={C.metal2} />
        <path d="M110 120 L200 160" stroke={C.water2} strokeWidth="8" /><circle cx="205" cy="160" r="12" fill={C.metal} stroke={C.dark} /><rect x="198" y="120" width="40" height="24" fill="#fff" stroke={C.metal2} />
        <Label x={218} y={135} size={7.5}>Generator</Label><line x1="270" y1="50" x2="270" y2="160" stroke={C.coral} strokeWidth="2" /><Label x={282} y={108} anchor="start" bold>H</Label>
        <Label x={55} y={42} bold>Reservoir</Label><Label x={145} y={110} size={8}>Penstock</Label><Label x={205} y={178} size={8}>Turbine</Label>
      </Svg>
    ),
  },
  'geothermal-plant': {
    label: 'Geothermal plant: production well, turbine, injection well',
    draw: () => scenes.geothermal.draw(),
  },
  'battery-cell': {
    label: 'Battery cell: anode, separator, cathode and electrolyte',
    draw: () => (
      <Svg label="Battery cell diagram" h={170}>
        <rect width="320" height="170" fill={C.sky2} /><rect x="60" y="30" width="200" height="110" rx="10" fill="#fff" stroke={C.dark} strokeWidth="2" />
        <rect x="70" y="40" width="50" height="90" fill="#555f66" /><rect x="200" y="40" width="50" height="90" fill="#b07d4f" /><rect x="157" y="40" width="6" height="90" fill="#cfd8dc" />
        {[60, 85, 110].map((y) => <circle key={y} cx={140} cy={y} r="5" fill={C.green} />)}<Arrow x1={130} y1={135} x2={190} y2={135} color={C.green} w={1.5} />
        <Label x={95} y={156} bold>Anode (−)</Label><Label x={160} y={24} bold>Separator</Label><Label x={225} y={156} bold>Cathode (+)</Label>
      </Svg>
    ),
  },
  sankey: {
    label: 'Energy flow in a coal plant: about 35 percent electricity, 65 percent waste heat',
    draw: () => (
      <Svg label="Energy flow in a thermal power plant" h={160}>
        <rect width="320" height="160" fill={C.sky2} /><rect x="20" y="30" width="40" height="100" fill={C.dark} /><Label x={40} y={145} bold>Fuel 100 %</Label>
        <path d="M60 30 C150 30 150 30 260 30 V65 C150 65 150 65 60 65Z" fill={C.green} /><path d="M60 65 C150 65 160 100 260 100 V165 H260 C160 165 150 130 60 130Z" fill={C.coral} opacity={0.75} />
        <Label x={265} y={52} anchor="start" bold>35 %</Label><Label x={200} y={50} bold>Electricity</Label><Label x={200} y={128} bold>Waste heat</Label><Label x={265} y={130} anchor="start" bold>65 %</Label>
      </Svg>
    ),
  },
  'grid-flow': {
    label: 'Generation, transmission and distribution',
    draw: () => (
      <Svg label="Generation, transmission and distribution" h={140}>
        <rect width="320" height="140" fill={C.sky2} />
        <Box x={8} y={40} w={70} h={50} fill="#dff3e6" label="Generation" sub="power plants" /><Box x={124} y={40} w={70} h={50} fill="#dceffa" label="Transmission" sub="high voltage" /><Box x={240} y={40} w={72} h={50} fill="#fff1d6" label="Distribution" sub="homes, shops" />
        <Arrow x1={80} y1={65} x2={120} y2={65} /><Arrow x1={196} y1={65} x2={236} y2={65} /><Label x={100} y={110} size={8}>step-up</Label><Label x={216} y={110} size={8}>step-down</Label>
      </Svg>
    ),
  },
  'duck-curve': {
    label: 'The duck curve: net demand dips at midday and rises steeply in the evening',
    draw: () => {
      const demand = [60, 55, 52, 52, 56, 66, 76, 80, 80, 78, 77, 76, 76, 76, 77, 79, 84, 95, 100, 98, 92, 84, 74, 65];
      const solar = [0, 0, 0, 0, 0, 0, 3, 12, 24, 36, 45, 50, 52, 50, 44, 34, 20, 8, 1, 0, 0, 0, 0, 0];
      const x = (h: number) => 34 + h * 11.5;
      const y = (v: number) => 150 - v * 1.2;
      const p = (arr: number[]) => arr.map((v, h) => `${x(h)},${y(v)}`).join(' ');
      return (
        <Svg label="The duck curve" h={180}>
          <rect width="320" height="180" fill={C.sky2} /><line x1="34" y1="150" x2="305" y2="150" stroke={C.dark} />
          <polyline points={p(demand)} fill="none" stroke={C.metal2} strokeWidth="2" strokeDasharray="4 3" />
          <polyline points={p(demand.map((d, i) => d - solar[i]))} fill="none" stroke={C.water2} strokeWidth="3" />
          <Label x={x(12)} y={y(28)} bold>Net demand (the “duck”)</Label><Label x={x(4)} y={y(64)} size={8}>Total demand</Label>
          <Label x={x(0)} y={168} anchor="start" size={8}>Midnight</Label><Label x={x(12)} y={168} size={8}>Noon</Label><Label x={x(23)} y={168} anchor="end" size={8}>Night</Label>
        </Svg>
      );
    },
  },
  'microgrid-diagram': { label: 'A microgrid', draw: () => scenes.microgrid.draw() },
  electrolysis: {
    label: 'Electrolysis splits water into hydrogen and oxygen',
    draw: () => (
      <Svg label="Electrolysis diagram" h={160}>
        <rect width="320" height="160" fill={C.sky2} /><rect x="80" y="50" width="160" height="90" rx="8" fill="#cfe8f7" stroke={C.water2} />
        <rect x="110" y="40" width="10" height="80" fill={C.metal2} /><rect x="200" y="40" width="10" height="80" fill={C.metal2} />
        {[70, 90, 105].map((yy) => <circle key={yy} cx={130} cy={yy} r="4" fill="#fff" stroke={C.water2} />)}{[80, 100].map((yy) => <circle key={yy} cx={190} cy={yy} r="5" fill="#fff" stroke={C.coral} />)}
        <Label x={115} y={30} bold>H₂</Label><Label x={205} y={30} bold>O₂</Label><path d="M115 40 V18 H150 M205 40 V18 H170" stroke={C.dark} fill="none" />
        <rect x="145" y="8" width="30" height="16" rx="3" fill={C.green} /><Label x={160} y={156} size={8}>Renewable electricity powers the split</Label>
      </Svg>
    ),
  },
  // ---------------- labelled quiz diagrams ----------------
  'solar-system-labeled': {
    label: 'Solar system with numbered components',
    draw: () => (
      <Svg label="Solar system with numbered components" h={170}>
        <Sky h={170} /><Sun x={40} y={30} r={12} /><Ground y={140} h={170} /><House x={190} y={140} s={1.5} solar />
        <rect x="120" y="100" width="34" height="26" rx="4" fill="#eef1f3" stroke={C.dark} /><rect x="60" y="104" width="22" height="34" rx="3" fill={C.green} />
        <rect x="285" y="90" width="20" height="30" rx="3" fill="#fff" stroke={C.dark} />
        <Num x={248} y={60} n={1} /><Num x={71} y={94} n={2} /><Num x={137} y={92} n={3} /><Num x={295} y={80} n={4} />
      </Svg>
    ),
  },
  'turbine-labeled': {
    label: 'Wind turbine with numbered parts',
    draw: () => (
      <Svg label="Wind turbine with numbered parts" h={200}>
        <rect width="320" height="200" fill={C.sky2} /><Turbine x={160} y={195} s={1.1} spin={false} />
        <Num x={196} y={40} n={1} /><Num x={175} y={98} n={2} /><Num x={176} y={160} n={3} />
      </Svg>
    ),
  },
  'hydro-labeled': {
    label: 'Hydropower plant with numbered parts',
    draw: () => (
      <Svg label="Hydropower plant with numbered parts" h={180}>
        <rect width="320" height="180" fill={C.sky2} /><rect x="0" y="50" width="120" height="130" fill={C.water} /><path d="M120 40 H150 L175 180 H120Z" fill="#d8dde0" stroke={C.metal2} />
        <path d="M110 120 L200 160" stroke={C.water2} strokeWidth="8" /><rect x="198" y="120" width="40" height="24" fill="#fff" stroke={C.metal2} /><Pylon x={280} y={170} />
        <Num x={50} y={80} n={1} /><Num x={155} y={130} n={2} /><Num x={218} y={110} n={3} /><Num x={298} y={120} n={4} />
      </Svg>
    ),
  },
  'battery-labeled': {
    label: 'Battery cell with numbered parts',
    draw: () => (
      <Svg label="Battery cell with numbered parts" h={160}>
        <rect width="320" height="160" fill={C.sky2} /><rect x="60" y="30" width="200" height="110" rx="10" fill="#fff" stroke={C.dark} strokeWidth="2" />
        <rect x="70" y="40" width="50" height="90" fill="#555f66" /><rect x="200" y="40" width="50" height="90" fill="#b07d4f" /><rect x="157" y="40" width="6" height="90" fill="#cfd8dc" />
        <Num x={95} y={85} n={1} /><Num x={225} y={85} n={2} /><Num x={160} y={22} n={3} /><Num x={270} y={30} n={4} />
      </Svg>
    ),
  },
};

export const hasIllustration = (key: string) => key in scenes;

function IllustrationImpl({ name, className }: { name: string; className?: string }) {
  const s = scenes[name] ?? scenes.solar;
  return <div className={`illus ${className ?? ''}`}>{s.draw()}</div>;
}

export const Illustration = memo(IllustrationImpl);

// keep unused import warnings away for primitives used only by some scenes
void Tree;
