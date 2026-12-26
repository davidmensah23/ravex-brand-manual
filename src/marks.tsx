type MarkProps = {
  letter: string
  dot: string
  className?: string
  title?: string
}

const R =
  'M82.18,51.25v-46H0V330.46H82.18V200.07c0-30.17,3.07-47.53,12.71-62.53,37.27-58,110.75-54.65,110.75-54.65V.6C168.34.6,111,10.34,82.18,51.25Z'
const A =
  'M472,5.28V51.65q-16.45-22.35-43.75-37T364.59,0q-41.71,0-75.44,20.54t-53.42,58.7q-19.64,38.13-19.68,87.46,0,49.85,19.68,88.31t53.42,59.6q33.72,21.13,74.81,21.14,36.44,0,64.3-15T472,282.92v47.54h82.72V5.28ZM460.23,219.21q-11.73,21.47-31.7,32.87a84.55,84.55,0,0,1-42.85,11.47,80.64,80.64,0,0,1-41.95-11.74Q324.09,240,312,218T300,166.7c0-19.6,4-36.48,12.06-50.8s18.51-25.15,31.38-32.55A83.06,83.06,0,0,1,385.68,72.2a84.5,84.5,0,0,1,42.85,11.42q20,11.44,31.7,32.87T472,167.87Q472,197.81,460.23,219.21Z'
const V = 'M828.07,5.28,745.9,254.74,663.72,5.28h-88L695.42,330.46H795.2L915.53,5.28Z'
const E =
  'M1225.66,126.47a159.43,159.43,0,0,0-17.34-49.89A140.5,140.5,0,0,0,1151.39,20q-36.71-20-83.08-20-48.09,0-85.11,20.54t-57.52,58.7q-20.52,38.13-20.55,88.63,0,49.84,20.86,88t58.11,59q37.26,20.85,84.21,20.86,58.11,0,98-30.26t54-77.16H1131.7q-19.37,39.28-65.15,39.33-31.69,0-53.41-20-16.26-15-22-38.47a111.2,111.2,0,0,1-2.67-16.7H1226.2a191.32,191.32,0,0,0,2.35-31.7A196.47,196.47,0,0,0,1225.66,126.47Zm-211-40.5c13.86-12.33,31-18.47,51.33-18.47q32.31,0,54.59,19.06a63.09,63.09,0,0,1,22,39.91H991.19Q997.35,101.27,1014.63,86Z'
const X =
  '1519.45 5.65 1435.44 5.65 1368.86 105.77 1302.3 5.65 1218.29 5.65 1326.86 168.94 1219.5 330.41 1303.53 330.41 1368.88 232.12 1434.23 330.41 1518.24 330.41 1410.89 168.94 1519.45 5.65'

export function WordmarkMark({ letter, dot, className, title = 'ravex.' }: MarkProps) {
  return (
    <svg className={className} viewBox="0 0 1662 335.75" role="img" aria-label={title}>
      <path d={R} fill={letter} />
      <path d={A} fill={letter} />
      <path d={V} fill={letter} />
      <path d={E} fill={letter} />
      <polygon points={X} fill={letter} />
      <circle cx="1601.12" cy="270.34" r="60.88" fill={dot} />
    </svg>
  )
}

export function AnimatedWordmark({
  letter,
  dot,
  playKey,
}: {
  letter: string
  dot: string
  playKey: number
}) {
  const parts = [
    { id: 'letter-r', node: <path id="hero-wordmark-full-colour--letter-r" d={R} fill={letter} /> },
    { id: 'letter-a', node: <path id="hero-wordmark-full-colour--letter-a" d={A} fill={letter} /> },
    { id: 'letter-v', node: <path id="hero-wordmark-full-colour--letter-v" d={V} fill={letter} /> },
    { id: 'letter-e', node: <path id="hero-wordmark-full-colour--letter-e" d={E} fill={letter} /> },
    { id: 'letter-x', node: <polygon id="hero-wordmark-full-colour--letter-x" points={X} fill={letter} /> },
    { id: 'dot', node: <circle id="hero-wordmark-full-colour--dot" cx="1601.12" cy="270.34" r="60.88" fill={dot} /> },
  ]

  return (
    <svg
      className="anim-mark"
      id="hero-wordmark-full-colour"
      viewBox="0 0 1662 335.75"
      role="img"
      aria-label="ravex. letter animation"
    >
      {parts.map((part, index) => (
        <g
          key={`${playKey}-${part.id}`}
          className="anim-letter"
          style={{ animationDelay: `${index * 36}ms` }}
        >
          {part.node}
        </g>
      ))}
    </svg>
  )
}

export function IconMark({
  letter,
  dot,
  className,
}: {
  letter: string
  dot: string
  className?: string
}) {
  return (
    <svg className={className} viewBox="0 0 72 65.71" role="img" aria-label="R. icon">
      <path
        d="M33.89,65.71H49.14L33.42,39.07q7.44-2,11.2-7.2a19.59,19.59,0,0,0,3.77-11.72A19.8,19.8,0,0,0,45.7,9.93a18.72,18.72,0,0,0-8.05-7.25A28.74,28.74,0,0,0,24.66,0H0V65.71H13.18V40.79h6.6ZM13.18,10.92h11q5.37,0,8,2.49a9.21,9.21,0,0,1,2.64,7,9.64,9.64,0,0,1-2.64,7.2q-2.62,2.6-8,2.59h-11Z"
        fill={letter}
      />
      <circle cx="62.24" cy="55.94" r="9.76" fill={dot} />
    </svg>
  )
}

function WordmarkPaths({ letter, dot, outline = false }: { letter: string; dot: string; outline?: boolean }) {
  const stroke = outline ? letter : 'none'
  const fill = outline ? 'none' : letter
  const dotFill = outline ? 'none' : dot
  return (
    <>
      <path d={R} fill={fill} stroke={stroke} strokeWidth={outline ? 3 : 0} />
      <path d={A} fill={fill} stroke={stroke} strokeWidth={outline ? 3 : 0} />
      <path d={V} fill={fill} stroke={stroke} strokeWidth={outline ? 3 : 0} />
      <path d={E} fill={fill} stroke={stroke} strokeWidth={outline ? 3 : 0} />
      <polygon points={X} fill={fill} stroke={stroke} strokeWidth={outline ? 3 : 0} />
      <circle cx="1601.12" cy="270.34" r="60.88" fill={dotFill} stroke={outline ? letter : 'none'} strokeWidth={outline ? 3 : 0} />
    </>
  )
}

export function ConstructionMark({ mode }: { mode: 'anatomy' | 'grid' | 'clearspace' }) {
  if (mode === 'grid') {
    const verticals = [0, 205.64, 216.05, 554.72, 575.72, 905.13, 915.53, 1218.29, 1228.56, 1519.45, 1540.24, 1662]
    const horizontals = [
      { y: 0, label: 'cap' },
      { y: 167.88, label: 'mid' },
      { y: 270.34, label: 'stop' },
      { y: 335.75, label: 'base' },
    ]
    return (
      <svg className="anatomy-svg" viewBox="-92 -48 1846 430" role="img" aria-label="Measured alignment grid behind the ravex. wordmark">
        {verticals.map((x) => (
          <line key={`v-${x}`} x1={x} y1="-28" x2={x} y2="364" className="guide faint" />
        ))}
        {horizontals.map((line) => (
          <line key={line.label} x1="-36" y1={line.y} x2="1700" y2={line.y} className="guide" />
        ))}
        <WordmarkPaths letter="#CF693D" dot="#1C1714" />
        {horizontals.map((line) => (
          <text key={`label-${line.label}`} x="-86" y={line.y + 6} className="grid-label">
            {line.label}
          </text>
        ))}
      </svg>
    )
  }

  if (mode === 'clearspace') {
    const pad = 121.76
    const markH = 335.75
    return (
      <svg
        className="anatomy-svg"
        viewBox={`${-pad - 28} ${-pad - 28} ${1662 + pad * 2 + 56} ${markH + pad * 2 + 56}`}
        role="img"
        aria-label="Clearspace of one full stop on every side"
      >
        <rect x={-pad} y={-pad} width={1662 + pad * 2} height={markH + pad * 2} className="clear-zone" />
        <rect x={-pad} y={-pad} width={1662 + pad * 2} height={markH + pad * 2} className="clear-frame" />
        <rect x="0" y="0" width="1662" height={markH} className="clear-inner" />
        <WordmarkPaths letter="#CF693D" dot="#1C1714" />
        <circle cx={-pad / 2} cy={-pad / 2} r={pad / 2} fill="#CF693D" />
        <circle cx={1662 + pad / 2} cy={markH + pad / 2} r={pad / 2} fill="#CF693D" />
      </svg>
    )
  }

  return (
    <svg className="anatomy-svg" viewBox="-48 -88 1768 548" role="img" aria-label="Optical anatomy of the ravex. wordmark">
      <line x1="-24" y1="0" x2="1690" y2="0" className="guide faint" />
      <line x1="-24" y1="335.75" x2="1690" y2="335.75" className="guide faint" />
      <WordmarkPaths letter="#CF693D" dot="#1C1714" />
      <circle cx="186" cy="22" r="4.5" fill="#1C1714" />
      <line x1="186" y1="22" x2="186" y2="-46" stroke="#1C1714" strokeWidth="1.5" />
      <text x="148" y="-56" className="grid-label">
        r ear
      </text>
      <line x1="1048" y1="126" x2="1188" y2="126" stroke="#1C1714" strokeWidth="2" />
      <line x1="1118" y1="126" x2="1118" y2="-46" stroke="#1C1714" strokeWidth="1.5" />
      <text x="1064" y="-56" className="grid-label">
        e crossbar
      </text>
      <line x1="1304" y1="168" x2="1434" y2="168" stroke="#1C1714" strokeWidth="2" />
      <line x1="1369" y1="168" x2="1369" y2="392" stroke="#1C1714" strokeWidth="1.5" />
      <text x="1312" y="418" className="grid-label">
        x crossbar
      </text>
      <line x1="205.64" y1="348" x2="205.64" y2="378" stroke="#1C1714" strokeWidth="1.5" />
      <line x1="216.05" y1="348" x2="216.05" y2="378" stroke="#1C1714" strokeWidth="1.5" />
      <line x1="205.64" y1="368" x2="216.05" y2="368" stroke="#1C1714" strokeWidth="2" />
      <line x1="554.72" y1="348" x2="554.72" y2="378" stroke="#1C1714" strokeWidth="1.5" />
      <line x1="575.72" y1="348" x2="575.72" y2="378" stroke="#1C1714" strokeWidth="1.5" />
      <line x1="554.72" y1="368" x2="575.72" y2="368" stroke="#1C1714" strokeWidth="2" />
      <line x1="390" y1="378" x2="390" y2="404" stroke="#1C1714" strokeWidth="1.5" />
      <text x="318" y="428" className="grid-label">
        optical tracking
      </text>
    </svg>
  )
}
