/**
 * Original engraved station scene, drawn as inline SVG for this project.
 * A cast-iron and glass canopy receding into fog, two gas lamps, the
 * platform edge, a waiting train and the station clock stopped at 4:04.
 *
 * Pure decoration — hidden from assistive tech. Motion (drift, flicker,
 * steam) lives in CSS so it can be switched off with reduced motion.
 */

const ARCHES = [
  { y: 96, d: 1.0, o: 0.5 },
  { y: 132, d: 0.86, o: 0.4 },
  { y: 172, d: 0.72, o: 0.32 },
  { y: 214, d: 0.58, o: 0.24 },
  { y: 258, d: 0.44, o: 0.18 },
];

export default function StationArt() {
  return (
    <svg
      className="stationArt"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070f10" />
          <stop offset="0.42" stopColor="#0d1716" />
          <stop offset="0.75" stopColor="#0b0d0c" />
          <stop offset="1" stopColor="#080607" />
        </linearGradient>
        <linearGradient id="st-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d4a46" />
          <stop offset="0.5" stopColor="#18211f" />
          <stop offset="1" stopColor="#0b100f" />
        </linearGradient>
        <linearGradient id="st-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#151a18" />
          <stop offset="0.5" stopColor="#0d100f" />
          <stop offset="1" stopColor="#070505" />
        </linearGradient>
        <radialGradient id="st-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#e8a54b" stopOpacity="0.42" />
          <stop offset="1" stopColor="#e8a54b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="st-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6c98f" stopOpacity="0.22" />
          <stop offset="1" stopColor="#f6c98f" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="st-fog" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#7fb3a6" stopOpacity="0.22" />
          <stop offset="1" stopColor="#7fb3a6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="st-head" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff6e2" stopOpacity="1" />
          <stop offset="0.18" stopColor="#f6c98f" stopOpacity="0.8" />
          <stop offset="1" stopColor="#e8a54b" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1440" height="900" fill="url(#st-sky)" />

      {/* soot in the upper air */}
      <g fill="#8fa39b" opacity="0.18">
        {[
          [180, 120, 1.4], [420, 78, 1], [700, 140, 1.6], [960, 96, 1.1],
          [1220, 168, 1.3], [1360, 64, 0.9], [300, 210, 0.8], [1090, 240, 1],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} />
        ))}
      </g>

      {/* ---- cast-iron canopy: receding arched ribs ---- */}
      <g fill="none" stroke="url(#st-metal)">
        {ARCHES.map((a, i) => (
          <path
            key={i}
            d={`M ${120 - i * 30} ${a.y} Q 720 ${a.y + 300 * a.d} ${
              1320 + i * 30
            } ${a.y}`}
            strokeWidth={i === 0 ? 3 : 2}
            opacity={a.o + 0.16}
          />
        ))}
        {/* longitudinal purlins */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line
            key={`p${i}`}
            x1={120 + i * 200}
            y1={90}
            x2={260 + i * 170}
            y2={470}
            stroke="#2a3733"
            strokeWidth={1}
            opacity={0.35}
          />
        ))}
        {/* the gutter line where the roof meets the night */}
        <line x1="0" y1="66" x2="1440" y2="66" stroke="#1d2724" strokeWidth="2" opacity="0.7" />
      </g>

      {/* ---- distant tunnel mouth ---- */}
      <path
        d="M 620 470 q 100 -64 200 0 v 90 h -200 z"
        fill="#05080a"
        opacity="0.9"
      />
      <path
        d="M 620 470 q 100 -64 200 0"
        fill="none"
        stroke="#243230"
        strokeWidth="3"
      />

      {/* ---- the waiting train, right, half-eaten by fog ---- */}
      <g opacity="0.92">
        <rect x="1010" y="452" width="470" height="180" rx="10" fill="#0a0c0c" />
        <rect x="1010" y="452" width="470" height="180" rx="10" fill="none" stroke="#1f2a27" strokeWidth="2" />
        {/* lit carriage windows */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={1046 + i * 84}
            y={492}
            width={54}
            height={40}
            rx={3}
            fill="#e8a54b"
            opacity={0.32 + (i % 3) * 0.08}
          />
        ))}
        {/* buffer + wheel */}
        <circle cx="1012" cy="600" r="22" fill="#070909" stroke="#22302c" strokeWidth="2" />
        <circle cx="1120" cy="622" r="26" fill="#070909" stroke="#22302c" strokeWidth="2" />
        <circle cx="1330" cy="622" r="26" fill="#070909" stroke="#22302c" strokeWidth="2" />
      </g>

      {/* headlight glow on the train */}
      <circle cx="1006" cy="512" r="150" fill="url(#st-head)" opacity="0.55" />

      {/* ---- gas lamps ---- */}
      <Glamps />

      {/* ---- platform floor ---- */}
      <path d="M 0 640 L 1440 640 L 1440 900 L 0 900 Z" fill="url(#st-floor)" />
      {/* wet flagstone joints, converging to the vanishing point */}
      <g stroke="#2c3a36" strokeWidth="1" opacity="0.4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <line key={i} x1={-200 + i * 240} y1={900} x2={520 + i * 60} y2={640} />
        ))}
        <line x1="0" y1="700" x2="1440" y2="700" opacity="0.6" />
        <line x1="0" y1="772" x2="1440" y2="772" opacity="0.5" />
        <line x1="0" y1="842" x2="1440" y2="842" opacity="0.4" />
      </g>
      {/* platform edge + white line */}
      <rect x="0" y="636" width="1440" height="6" fill="#22302c" />
      <rect x="0" y="664" width="1440" height="4" fill="#8b9284" opacity="0.5" />
      {/* lamp reflections smeared on the wet stone */}
      <ellipse cx="290" cy="712" rx="120" ry="26" fill="#e8a54b" opacity="0.13" />
      <ellipse cx="1130" cy="700" rx="150" ry="30" fill="#e8a54b" opacity="0.09" />

      {/* ---- drifting fog banks ---- */}
      <g className="stationFog">
        <ellipse cx="520" cy="600" rx="620" ry="150" fill="url(#st-fog)" />
        <ellipse cx="1120" cy="640" rx="520" ry="130" fill="url(#st-fog)" opacity="0.7" />
      </g>

      {/* ---- station clock, stopped at 4:04 ---- */}
      <g transform="translate(196 258)">
        <circle r="52" fill="#0b0d0c" stroke="#b8863b" strokeWidth="3" />
        <circle r="43" fill="none" stroke="#5b4a2d" strokeWidth="1" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={Math.sin(a) * 34}
              y1={-Math.cos(a) * 34}
              x2={Math.sin(a) * 40}
              y2={-Math.cos(a) * 40}
              stroke="#b8863b"
              strokeWidth={i % 3 === 0 ? 2.4 : 1}
              opacity="0.9"
            />
          );
        })}
        {/* minute hand at four minutes, hour hand just past four */}
        <line x1="0" y1="0" x2="26" y2="15" stroke="#f1e6d6" strokeWidth="4" strokeLinecap="round" />
        <line x1="0" y1="0" x2="7" y2="-20" stroke="#f1e6d6" strokeWidth="2" strokeLinecap="round" />
        <circle r="4" fill="#ff5c61" />
      </g>

      {/* vignette to seat the type */}
      <rect width="1440" height="900" fill="url(#st-vig)" />
      <defs>
        <radialGradient id="st-vig" cx="0.5" cy="0.42" r="0.78">
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.78" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function Glamps() {
  const lamps = [
    { x: 300, y: 150, s: 1 },
    { x: 1130, y: 128, s: 0.82 },
    { x: 720, y: 176, s: 0.62 },
  ];
  return (
    <g>
      {lamps.map((l, i) => (
        <g key={i} transform={`translate(${l.x} ${l.y}) scale(${l.s})`}>
          {/* suspension rod */}
          <line x1="0" y1="-130" x2="0" y2="-26" stroke="#2a3733" strokeWidth="3" />
          {/* brass lantern */}
          <path
            d="M -18 -26 L 18 -26 L 13 12 L -13 12 Z"
            fill="#12100c"
            stroke="#b8863b"
            strokeWidth="2"
          />
          <path d="M -22 -30 L 22 -30" stroke="#b8863b" strokeWidth="3" />
          <rect x="-9" y="-20" width="18" height="26" rx="2" fill="#ffd9a0" opacity="0.75" />
          {/* cone of light down to the platform */}
          <path
            d="M -14 12 L 14 12 L 150 520 L -150 520 Z"
            fill="url(#st-cone)"
            opacity={i === 2 ? 0.5 : 0.75}
          />
          {/* bloom */}
          <circle r="96" fill="url(#st-lamp)" className="lampBloom" />
        </g>
      ))}
    </g>
  );
}
