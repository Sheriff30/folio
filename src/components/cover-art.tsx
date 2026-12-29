/* The drawings on the covers, on a 200 × 300 page. The title sits in the top third, so they keep to what is under it.
   a: the paper, b, c, d: the other inks of the book. */
const A = 'var(--paper)';
const B = 'var(--b)';
const C = 'var(--c)';
const D = 'var(--d)';
const many = (count: number) => Array.from({ length: count }, (_, index) => index);
/** A point on a circle, rounded so that the server and the browser write the same number. */
const around = (cx: number, cy: number, radius: number, degrees: number): [number, number] => {
  const angle = (degrees * Math.PI) / 180;
  return [Math.round((cx + radius * Math.cos(angle)) * 10) / 10, Math.round((cy + radius * Math.sin(angle)) * 10) / 10];
};

export const COVER_ART: Record<string, () => React.ReactNode> = {
  lighthouse: () => (
    <>
      <path d="M112 142 L0 96 V190 Z" fill={B} opacity="0.85" />
      <path d="M118 142 L200 110 V178 Z" fill={B} opacity="0.4" />
      <path d="M102 156h26l10 110H92z" fill={C} />
      <path d="M99.5 184h31l2.4 26H97z M95 232h40l2 22H93z" fill={D} />
      <path d="M104 134h22v22h-22z" fill={B} />
      <path d="M100 134l15-14 15 14z" fill={D} />
      <path d="M0 268q25-14 50 0t50 0 50 0 50 0v32H0z" fill={C} opacity="0.35" />
    </>
  ),
  waves: () => (
    <>
      <circle cx="146" cy="136" r="26" fill={B} />
      {many(6).map((row) => (
        <path
          key={row}
          d={`M-10 ${168 + row * 24}q27-26 55 0t55 0 55 0 55 0v40H-10z`}
          fill={row % 2 ? A : row === 2 ? C : D}
          opacity={row % 2 ? 1 : 0.95}
        />
      ))}
      <path d="M44 158h62l-12 20H56z" fill={B} />
      <path d="M74 156V112l26 38z" fill={D} />
    </>
  ),
  spiral: () => (
    <>
      {many(9).map((step) => (
        <rect
          key={step}
          x={100 - (86 - step * 9)}
          y={196 - (86 - step * 9)}
          width={(86 - step * 9) * 2}
          height={(86 - step * 9) * 2}
          fill={[B, A, C, D][step % 4]}
          transform={`rotate(${step * 9} 100 196)`}
        />
      ))}
    </>
  ),
  tram: () => (
    <>
      <path d="M0 256h200v6H0zM0 272h200v6H0z" fill={B} opacity="0.5" />
      <path d="M100 118v26M70 118h60" stroke={B} strokeWidth="4" />
      <rect x="28" y="144" width="144" height="106" rx="16" fill={B} />
      <path d="M28 208h144v18H28z" fill={C} />
      {many(3).map((pane) => (
        <rect key={pane} x={40 + pane * 42} y="158" width="36" height="38" rx="4" fill={pane === 1 ? C : D} />
      ))}
      <circle cx="62" cy="252" r="11" fill={D} />
      <circle cx="138" cy="252" r="11" fill={D} />
    </>
  ),
  map: () => (
    <>
      {many(4).map((fold) => (
        <path
          key={fold}
          d={`M${12 + fold * 44} ${fold % 2 ? 142 : 128}l44 ${fold % 2 ? -14 : 14}v132l-44 ${fold % 2 ? 14 : -14}z`}
          fill={fold % 2 ? D : B}
        />
      ))}
      <path
        d="M28 236c30-10 22-46 52-50s34 24 58 2 22-30 34-34"
        fill="none"
        stroke={C}
        strokeWidth="6"
        strokeDasharray="12 9"
        strokeLinecap="round"
      />
      <path d="M172 116a16 16 0 0 0-16 16c0 13 16 28 16 28s16-15 16-28a16 16 0 0 0-16-16z" fill={C} />
      <circle cx="172" cy="132" r="6" fill={A} />
    </>
  ),
  keyhole: () => (
    <>
      <circle cx="100" cy="184" r="78" fill={B} />
      <path d="M100 142a24 24 0 0 0-13 44l-13 54h52l-13-54a24 24 0 0 0-13-44z" fill={C} />
      <path d="M92 240v-26c0-10 16-10 16 0v26z" fill={A} />
      <circle cx="100" cy="199" r="7" fill={A} />
    </>
  ),
  train: () => (
    <>
      <path d="M0 232 L62 142 L104 200 L140 154 L200 238 V300 H0z" fill={B} opacity="0.35" />
      <path d="M62 142l-17 25 14-5 9 9 8-9zM140 154l-13 17 12-3 9 7z" fill={B} />
      <path d="M36 218h140a18 18 0 0 1 18 18v20H36z" fill={C} />
      {many(5).map((pane) => (
        <rect key={pane} x={46 + pane * 25} y="227" width="17" height="14" rx="2" fill={pane === 3 ? A : D} />
      ))}
      <path d="M0 262h200v7H0z" fill={B} />
      <path d="M36 238H0v-6h36z" fill={C} opacity="0.6" />
    </>
  ),
  boat: () => (
    <>
      <circle cx="100" cy="164" r="36" fill={C} />
      <path d="M0 196h200v104H0z" fill={D} opacity="0.55" />
      <path d="M46 202h108c-8 22-24 28-54 28s-46-6-54-28z" fill={D} />
      <path d="M96 202v-30a9 9 0 1 1 10 0v30z" fill={D} />
      <path d="M124 150 L84 262" stroke={B} strokeWidth="5" strokeLinecap="round" />
      {many(5).map((row) => (
        <path
          key={row}
          d={`M${70 + row * 5} ${244 + row * 11}h${60 - row * 10}`}
          stroke={C}
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
    </>
  ),
  moon: () => (
    <>
      <circle cx="100" cy="190" r="70" fill={B} />
      <circle cx="126" cy="172" r="60" fill={A} />
      <path d="M0 282h24v-26h20v-16h22v30h18v-44h26v36h22v-20h24v30h20v-14h24v42H0z" fill={C} />
      <path d="M30 262h6v6h-6zM90 240h6v6h-6zM100 254h6v6h-6zM144 256h6v6h-6zM54 250h5v5h-5z" fill={D} />
    </>
  ),
  gears: () => (
    <>
      {(
        [
          [72, 176, 44, 10, B],
          [142, 226, 34, 8, D],
          [148, 146, 20, 7, C],
        ] as const
      ).map(([x, y, radius, teeth, fill]) => (
        <g key={x} fill={fill}>
          {many(teeth).map((tooth) => (
            <rect
              key={tooth}
              x={x - radius * 0.17}
              y={y - radius * 1.24}
              width={radius * 0.34}
              height={radius * 0.5}
              transform={`rotate(${(360 / teeth) * tooth} ${x} ${y})`}
            />
          ))}
          <circle cx={x} cy={y} r={radius} />
          <circle cx={x} cy={y} r={radius * 0.36} fill={A} />
        </g>
      ))}
    </>
  ),
  tree: () => (
    <>
      <path d="M92 292V206h16v86z" fill={D} />
      {(
        [
          [100, 156, 54],
          [58, 190, 32],
          [142, 190, 32],
          [100, 200, 34],
        ] as const
      ).map(([x, y, radius], index) => (
        <circle key={index} cx={x} cy={y} r={radius} fill={B} opacity={index ? 1 : 0.8} />
      ))}
      {many(7).map((ring) => (
        <circle key={ring} cx="100" cy="176" r={8 + ring * 8} fill="none" stroke={A} strokeWidth="2.5" />
      ))}
      <path d="M150 268c-14-6-14 10-6 16h24c8-12-6-20-10-14 0-12 14-10 12-22-14-2-22 10-20 20z" fill={C} />
      <path d="M0 284h200v16H0z" fill={D} />
    </>
  ),
  stars: () => (
    <>
      <path d="M40 150 L84 170 L112 146 L150 186 L136 238 L80 246 L84 170" fill="none" stroke={C} strokeWidth="2.5" />
      {(
        [
          [40, 150, 11],
          [84, 170, 8],
          [112, 146, 14],
          [150, 186, 9],
          [136, 238, 12],
          [80, 246, 8],
        ] as const
      ).map(([x, y, size]) => (
        <path
          key={x}
          d={`M${x} ${y - size}L${x + size * 0.28} ${y - size * 0.28}L${x + size} ${y}L${x + size * 0.28} ${y + size * 0.28}L${x} ${y + size}L${x - size * 0.28} ${y + size * 0.28}L${x - size} ${y}L${x - size * 0.28} ${y - size * 0.28}Z`}
          fill={B}
        />
      ))}
      {many(26).map((dot) => (
        <circle
          key={dot}
          cx={(dot * 71) % 196}
          cy={128 + ((dot * 47) % 150)}
          r={dot % 5 ? 1.2 : 2.2}
          fill={D}
          opacity="0.8"
        />
      ))}
      <path d="M0 300v-14q50-22 100-8t100-6v28z" fill={B} />
    </>
  ),
  scroll: () => (
    <>
      <path d="M34 150h118c-10 30 16 60 4 112H42c10-40-18-70-8-112z" fill={C} />
      <ellipse cx="96" cy="148" rx="66" ry="13" fill={B} />
      <ellipse cx="102" cy="264" rx="66" ry="13" fill={B} />
      {many(6).map((line) => (
        <path
          key={line}
          d={`M${50 + (line % 3)} ${176 + line * 13}h${line === 5 ? 44 : 88}`}
          stroke={line === 2 ? D : B}
          strokeWidth="4"
          opacity={line === 2 ? 1 : 0.55}
        />
      ))}
    </>
  ),
  clock: () => (
    <>
      <circle cx="100" cy="198" r="74" fill={B} />
      <circle cx="100" cy="198" r="62" fill={A} />
      {many(12).map((hour) => (
        <path
          key={hour}
          d="M100 142v12"
          stroke={B}
          strokeWidth={hour % 3 ? 3 : 7}
          transform={`rotate(${hour * 30} 100 198)`}
        />
      ))}
      <path d="M100 198V154" stroke={D} strokeWidth="7" strokeLinecap="round" transform="rotate(-8 100 198)" />
      <path d="M100 198V170" stroke={B} strokeWidth="8" strokeLinecap="round" transform="rotate(-4 100 198)" />
      <circle cx="100" cy="198" r="7" fill={D} />
    </>
  ),
  layers: () => (
    <>
      {many(5).map((layer) => (
        <g key={layer}>
          <path d={`M0 ${134 + layer * 34}h200v34H0z`} fill={[B, A, C, B, D][layer]} />
          {many(4 + (layer % 2)).map((door) => (
            <path
              key={door}
              d={`M${14 + door * 44 + layer * 5} ${168 + layer * 34}v-14a8 8 0 0 1 16 0v14z`}
              fill={[D, B, A, D, C][layer]}
            />
          ))}
        </g>
      ))}
      <path d="M30 134v-24h26v24M70 134v-34h18v34M104 134v-18h40v18M156 134v-30h22v30" fill={D} />
    </>
  ),
  bread: () => (
    <>
      <ellipse cx="100" cy="204" rx="84" ry="58" fill={B} />
      <ellipse cx="100" cy="196" rx="78" ry="50" fill={D} opacity="0.55" />
      {many(4).map((cut) => (
        <path
          key={cut}
          d={`M${46 + cut * 30} 226q-6-36 16-60`}
          stroke={C}
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />
      ))}
      <path d="M0 262h200v38H0z" fill={C} opacity="0.7" />
    </>
  ),
  pan: () => (
    <>
      <path d="M150 150l44-44 10 10-44 44z" fill={C} />
      <circle cx="98" cy="202" r="72" fill={C} />
      <circle cx="98" cy="202" r="58" fill={A} />
      <path d="M66 196c-8-26 26-38 40-24 22-8 40 14 26 32 8 24-22 40-40 26-20 8-40-14-26-34z" fill={D} />
      <circle cx="99" cy="201" r="16" fill={B} />
    </>
  ),
  bee: () => (
    <>
      {(
        [
          [34, 268],
          [70, 268],
          [106, 268],
          [142, 268],
          [178, 268],
          [52, 238],
          [160, 238],
        ] as const
      ).map(([x, y]) => (
        <polygon
          key={`${x}-${y}`}
          points={many(6)
            .map((side) => around(x, y, 19, side * 60 + 30).join(','))
            .join(' ')}
          fill={C}
        />
      ))}
      <ellipse cx="86" cy="152" rx="22" ry="32" fill={D} opacity="0.9" transform="rotate(-24 86 152)" />
      <ellipse cx="120" cy="152" rx="22" ry="32" fill={D} opacity="0.9" transform="rotate(24 120 152)" />
      <ellipse cx="102" cy="196" rx="46" ry="32" fill={B} />
      <path d="M88 166c-6 18-6 42 0 60M112 165c-6 20-6 42 0 62" stroke={A} strokeWidth="10" fill="none" />
      <circle cx="136" cy="190" r="4.5" fill={D} />
    </>
  ),
  whale: () => (
    <>
      <path
        d="M100 146c0-18-20-22-26-12M100 146c0-18 20-22 26-12"
        stroke={B}
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M22 206c0-34 34-54 78-54s70 24 74 48c10 0 18-8 18-18 10 22 0 42-20 46-10 22-40 34-74 34-44 0-76-18-76-56z"
        fill={D}
      />
      <path d="M26 224c20 14 60 18 92 10-10 20-26 28-46 28-26-2-42-16-46-38z" fill={B} />
      <circle cx="62" cy="204" r="6" fill={B} />
      <path d="M0 268q17-12 33 0t34 0 33 0 34 0 33 0 34 0v32H0z" fill={C} />
    </>
  ),
  elephant: () => (
    <>
      <rect x="18" y="122" width="164" height="178" fill={C} />
      <path d="M100 122v178" stroke={B} strokeWidth="2" opacity="0.4" />
      <circle cx="66" cy="196" r="36" fill={B} />
      <circle cx="134" cy="196" r="36" fill={B} />
      <circle cx="100" cy="192" r="42" fill={B} />
      <path d="M86 214h28v44c0 20-28 22-34 6l12-5c3 6 8 4 8-3z" fill={B} />
      <circle cx="84" cy="186" r="5" fill={C} />
      <circle cx="116" cy="186" r="5" fill={C} />
      <circle cx="66" cy="196" r="22" fill={A} />
      <circle cx="134" cy="196" r="22" fill={A} />
      <circle cx="100" cy="106" r="7" fill={D} />
    </>
  ),
};
