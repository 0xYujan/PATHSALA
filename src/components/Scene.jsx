// The drawing behind the home page headline: a Kathmandu school below the Himalaya.
const SIGN = { fontFamily: "'Mukta', sans-serif", fontWeight: 700 }

const PEAKS = [
  // [lit face, shaded face]
  ['M560 560 706 330 780 560z', 'M706 330 734 392 716 432 752 486 736 560 860 560 776 416 754 410z'],
  ['M690 560 880 176 1010 560z', 'M880 176 912 262 884 330 936 410 908 560 1130 560 1012 352 982 340 926 232z'],
  ['M1010 560 1196 236 1290 560z', 'M1196 236 1222 318 1200 372 1250 452 1230 560 1480 560 1330 350 1300 356 1240 268z'],
]

const FLAGS = ['#2f7fc4', '#ffffff', '#c8372d', '#2f8f5b', '#ffb224']

function Window({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-9 -7H53V0H-9zM-6 62H50V69H-6z" fill="#4a2417" />
      <path d="M0 0H44V62H0z" fill="#5f3120" />
      <path d="M6 6H38V56H6z" fill="#ffd27a" />
      <path d="M20.5 6h3v50h-3zM6 21.500h32v3H6zM6 37.500h32v3H6z" fill="#5f3120" />
    </g>
  )
}

export default function Scene({ sign }) {
  return (
    <svg viewBox="0 0 1440 720" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
      {PEAKS.map(([lit, shade]) => (
        <g key={lit}>
          <path d={lit} fill="#fff" />
          <path d={shade} fill="#a9d3e6" />
        </g>
      ))}

      <path d="M0 596C130 566 250 560 380 566S580 494 720 500 900 446 1050 468 1290 420 1440 452V720H0z" fill="#8cc3b8" />
      <path d="M0 622C160 596 300 604 430 606S690 556 830 560 1160 508 1440 540V720H0z" fill="#4b998c" />

      {/* The plane from the logo and the path it has flown */}
      <path d="M-20 652C220 690 520 668 660 540S800 330 834 214" fill="none" stroke="#b5332a" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 14" />
      <g className="plane">
        <g transform="translate(846 168) rotate(-66)">
          <path d="M-34 -36 50 0H-20z" fill="#ffb224" />
          <path d="M-20 0H50L-34 36z" fill="#b5332a" />
        </g>
      </g>

      <path d="M0 668C220 640 470 650 700 638S1180 618 1440 626V720H0z" fill="#12595a" />

      {/* Trees */}
      {[[842, 640, 1], [886, 648, 0.72], [1404, 640, 1.05]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d="M-4 -40H4V6H-4z" fill="#4a2417" />
          <path d="M0 -150C30 -112 34 -70 26 -40 14 -26 -14 -26 -26 -40 -34 -70 -30 -112 0 -150z" fill="#1f7a6c" />
          <path d="M0 -150C30 -112 34 -70 26 -40 19 -31 10 -29 0 -29z" fill="#17685e" />
        </g>
      ))}

      {/* Prayer flags */}
      <path d="M1144 226Q960 330 870 478" fill="none" stroke="#fff" strokeWidth="2" />
      {[0.12, 0.2, 0.28, 0.36, 0.44, 0.52, 0.6, 0.68, 0.76, 0.84].map((t, i) => {
        const u = 1 - t
        const x = u * u * 1144 + 2 * u * t * 960 + t * t * 870
        const y = u * u * 226 + 2 * u * t * 330 + t * t * 478
        return <path key={t} d={`M${x - 9} ${y + 4}l18 -9v25l-18 6z`} fill={FLAGS[i % 5]} />
      })}

      {/* The school */}
      <g transform="translate(1144 0)">
        <path d="M-3 206H3V246H-3z" fill="#ffb224" />
        <circle cy="204" r="8" fill="#ffb224" />
        <path d="M-52 246H52L104 306H-104z" fill="#7c2f22" />
        <path d="M-104 306H104V315H-104z" fill="#4a2417" />
        <path d="M-72 315H72V366H-72z" fill="#b5453a" />
        {[-50, -14, 22].map((x) => (
          <g key={x} transform={`translate(${x} 325)`}>
            <path d="M-3 -3H31V31H-3z" fill="#4a2417" />
            <path d="M3 3H25V25H3z" fill="#ffd27a" />
            <path d="M12.500 3h3v22h-3z" fill="#4a2417" />
          </g>
        ))}
        <path d="M-150 360H150L222 432H-222z" fill="#8f3729" />
        <path d="M-126 378H126M-162 396H162M-186 414H186" stroke="#7c2f22" strokeWidth="3" />
        <path d="M-222 432H222V443H-222z" fill="#4a2417" />
        <path d="M-180 443H180V650H-180z" fill="#b5453a" />
        <path d="M-180 443H180V458H-180z" fill="#96362c" />
        {[-180, -128, 116, 168].map((x) => <path key={x} d={`M${x} 443h12v22h-12z`} fill="#4a2417" />)}

        {sign && <>
        <path d="M-118 468H118V538H-118z" fill="#ffb224" />
        <path d="M-112 474H112V532H-112z" fill="#12595a" />
        <text lang="ne" x="0" y="518" textAnchor="middle" fontSize={Math.min(50, 350 / [...sign].length)} fill="#fff" style={SIGN}>{sign}</text>
        </>}

        <Window x={-150} y={560} />
        <Window x={106} y={560} />
        <path d="M-46 548H46V556H-46z" fill="#4a2417" />
        <path d="M-38 556H38V650H-38z" fill="#5f3120" />
        <path d="M-30 564H-2V650H-30zM2 564H30V650H2z" fill="#8a4a2c" />
        <circle cx="-7" cy="610" r="2.500" fill="#ffd27a" /><circle cx="7" cy="610" r="2.500" fill="#ffd27a" />
        <path d="M-196 648H196V660H-196z" fill="#d9cdb8" />
        <path d="M-60 660H60V670H-60zM-72 670H72V681H-72z" fill="#c6b89f" />
      </g>
    </svg>
  )
}

// The same view, lower down, at the foot of every inner page heading.
export function Hills() {
  return (
    <svg viewBox="0 0 1440 260" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 w-full lg:h-64">
      <g transform="translate(315 14) scale(0.8)">
        {PEAKS.slice(1).map(([lit, shade]) => (
          <g key={lit} transform="translate(0 -150)">
            <path d={lit} fill="#fff" />
            <path d={shade} fill="#a9d3e6" />
          </g>
        ))}
      </g>
      <path d="M0 214C180 176 340 190 520 200S820 160 1000 176 1280 148 1440 166V260H0z" fill="#8cc3b8" />
      <path d="M0 236C200 206 420 224 640 222S1100 196 1440 212V260H0z" fill="#4b998c" />
    </svg>
  )
}
