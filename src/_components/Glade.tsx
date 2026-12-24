// A single drawing style for the forest, the things you can plant and their shop icons.
const palettes = [
  ['#1d604d', '#37845b', '#69a958', '#aacd69'],
  ['#b75463', '#df7885', '#fa9c9e', '#ffd2bb'],
  ['#b76832', '#d98b37', '#f5ad47', '#ffda70'],
  ['#164e46', '#23624f', '#388260', '#639b60'],
]
function Crown({ tone = 0 }: { tone?: number }) {
  const [deep, dark, light, edge] = palettes[tone]
  return (
    <g>
      <path
        fill={deep}
        d="M8 47Q0 37 9 29Q5 14 22 14Q28 2 40 6Q55 0 60 16Q74 17 71 31Q83 43 68 51Q64 62 48 56Q36 66 25 56Q11 59 8 47"
      />
      <path
        fill={dark}
        d="M6 40Q4 33 9 28Q6 16 21 14Q29 1 40 6Q56 1 60 16Q74 18 71 31Q76 33 73 42Q62 52 52 45Q41 57 31 47Q12 54 6 40"
      />
      <path
        fill={light}
        d="M9 29Q7 16 21 14Q27 2 40 6Q55 1 60 16Q70 16 70 28Q61 39 52 31Q48 46 33 40Q18 48 16 35Q8 36 9 29"
      />
      <path
        fill={edge}
        d="M13 23Q14 15 22 15Q29 2 40 7Q52 1 58 16Q46 11 40 22Q30 17 24 27Q19 21 13 23"
      />
      {[
        [21, 29],
        [32, 13],
        [49, 26],
        [62, 36],
        [35, 45],
        [25, 39],
        [47, 10],
      ].map(([x, y], i) => (
        <g
          key={x}
          transform={'translate(' + x + ' ' + y + ') rotate(' + i * 43 + ')'}
          fill={tone === 1 ? '#fff3de' : edge}
        >
          {tone === 1 ? (
            <>
              <path d="M0-1Q-5-5-4 0Q-4 3-1 2Q0 6 2 2Q7 0 2-1Q3-6 0-1" />
              <circle r="1" fill="#cc6766" />
            </>
          ) : (
            <path d="M0 0Q-5 1-5-4Q-1-5 0 0M1 0Q0-5 5-4Q5 0 1 0" />
          )}
        </g>
      ))}
    </g>
  )
}
function Tree({ tone = 0 }: { tone?: number }) {
  return (
    <>
      <path fill="#674233" d="M30 74Q39 67 35 48L43 47Q42 68 51 74L42 72 39 76 37 72Z" />
      <path fill="#ad6c3e" d="M35 71Q39 65 36 51H40L39 70Z" />
      <Crown tone={tone} />
      <path
        d="M38 65Q35 55 25 51M41 62L51 50"
        fill="none"
        stroke="#714637"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  )
}
function Blossom({ color }: { color: string }) {
  return (
    <g>
      <path
        d="M0 0V22Q-9 21-11 13Q-5 12-1 18L1 14Q6 8 11 10Q10 17 2 18V22"
        fill="#428154"
        stroke="#32704a"
        strokeWidth="1.6"
      />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cy="-5" rx="4.5" ry="6" transform={'rotate(' + a + ')'} fill={color} />
      ))}
      <circle r="3.5" fill="#ffbb38" />
    </g>
  )
}
export function Sprout({ item, icon = false }: { item: number; icon?: boolean }) {
  const small = item === 0 || item === 1 || item === 4 || item === 5
  return (
    <svg viewBox={icon && small ? '0 30 80 50' : '0 0 80 80'} aria-hidden="true">
      <ellipse cx="41" cy="72" rx={small ? 29 : 21} ry="5" fill="#466332" opacity=".27" />
      {item === 4 ? (
        <g>
          <path
            d="M5 59C7 45 24 49 35 43S69 39 69 52C90 71 54 77 42 73S2 78 5 59"
            fill="#f3d494"
            stroke="#8eb25d"
            strokeWidth="2"
          />
          <path d="M9 58C10 48 28 53 37 46S65 42 66 54C82 67 55 74 42 70S7 74 9 58" fill="#398995" />
          <path d="M10 60Q21 51 43 56T69 57Q78 71 45 69T10 60" fill="#68cabe" />
          <path d="M20 61h9m4 4h13m4-14h7" stroke="#dcfff0" strokeLinecap="round" strokeWidth="1.6" />
          <path d="M49 60L56 56A9 5 0 1 0 57 62Z" fill="#438558" />
          <path d="M16 54Q8 50 8 40L16 47Q13 40 19 34L19 48 27 41Q25 52 16 54" fill="#408557" />
        </g>
      ) : item === 0 ? (
        <g>
          <g transform="translate(22 47) rotate(-10)">
            <Blossom color="#fff9dc" />
          </g>
          <g transform="translate(42 40)">
            <Blossom color="#f07c61" />
          </g>
          <g transform="translate(60 48) rotate(14)">
            <Blossom color="#fff6da" />
          </g>
          <g transform="translate(35 57) scale(.7)">
            <Blossom color="#ffe078" />
          </g>
        </g>
      ) : item === 5 ? (
        <g>
          <path d="M12 51Q40 41 68 51Q42 95 12 51" fill="#ab6943" stroke="#825838" strokeWidth="4" />
          {[30, 47].map((x) => (
            <ellipse key={x} cx={x} cy="47" rx="8" ry="11" fill="#fff8dd" />
          ))}
        </g>
      ) : item === 1 ? (
        <g transform="translate(0 36) scale(1 .65)">
          <Crown />
        </g>
      ) : (
        <Tree tone={item === 3 ? 1 : item === 6 ? 2 : 0} />
      )}
    </svg>
  )
}

export default function Glade() {
  return (
    <svg className="glade" viewBox="0 0 640 450" aria-hidden="true">
      <defs>
        <linearGradient id="morning" x2="0" y2="1">
          <stop stopColor="#93cfd1" />
          <stop offset="1" stopColor="#ffeab8" />
        </linearGradient>
        <radialGradient id="clearing" cx=".48" cy=".4" r=".6">
          <stop stopColor="#e5e896" />
          <stop offset=".72" stopColor="#b7d679" />
          <stop offset="1" stopColor="#81b865" />
        </radialGradient>
        <pattern id="grain" width="73" height="79" patternUnits="userSpaceOnUse">
          <path
            d="M14 19l5 5 3-8M58 58l5 5 4-9"
            fill="none"
            stroke="#658f42"
            strokeWidth="2.4"
            opacity=".27"
          />
          <ellipse cx="27" cy="55" rx="5" ry="2.4" fill="#fff5b5" opacity=".54" />
        </pattern>
        <g id="oak">
          <Tree />
        </g>
        <g id="shade">
          <Tree tone={3} />
        </g>
        <g id="fern">
          <path
            d="M0 0Q-29 0-35-24Q-18-27-9-11Q-18-33-2-45Q15-30 5-9Q17-28 34-21Q27-1 0 0"
            fill="#367c50"
          />
          <path d="M-1-3L-24-18M0-4V-34M2-4L22-17" stroke="#75ac59" strokeWidth="3" />
        </g>
      </defs>
      <rect width="640" height="196" fill="url(#morning)" />
      <circle cx="376" cy="65" r="40" fill="#fff2bb" />
      <path d="M180 76q7-19 29-15q17-24 39-6q24-6 32 16M404 57q10-13 27-9q17-20 34 9" fill="#fffae4" />
      <path d="M0 130Q85 55 182 111Q261 47 370 122Q505 32 640 98V192H0" fill="#7eb19b" />
      <path d="M0 107Q171 63 280 134Q435 67 640 148V213H0" fill="#539372" />
      {Array.from({ length: 16 }, (_, i) => (
        <use
          key={i}
          href="#shade"
          transform={
            'translate(' +
            (i * 46 - 20) +
            ' ' +
            (65 + ((i * 31) % 38)) +
            ') scale(' +
            (1.1 - (i % 4) * 0.1) +
            ')'
          }
        />
      ))}
      <path d="M0 165Q235 115 424 152T640 127V450H0" fill="url(#clearing)" />
      <path d="M0 165Q235 115 424 152T640 127V450H0" fill="url(#grain)" />
      <path d="M425 142Q646 165 567 282T609 450H640V160Z" fill="#ecce86" />
      <path d="M0 171Q118 195 66 278T115 450H0" fill="#58b7ad" stroke="#ffedb2" strokeWidth="12" />
      <path
        d="M33 238h32m-40 10h22M14 313h19m-7 22h10"
        stroke="#bef3df"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} transform={'translate(' + (102 + i * 42) + ' ' + (154 - i * 2) + ') rotate(-3)'}>
          <path d="M1 0H44M1-13H44" stroke="#d59c61" strokeWidth="6" />
          <path d="M-5 7V-23L0-29 5-23V7Z" fill="#ffe1a0" stroke="#b57f4b" strokeWidth="2" />
        </g>
      ))}
      <g transform="translate(398 62)">
        <path d="M0 90V36L48-3L94 37H134V89Z" fill="#ffe3a9" />
        <path d="M94 90V38H134V90" fill="#bb794c" />
        <path d="M99 6V-17h14v27" fill="#80503a" />
        <path d="M-13 39L46-15H101L147 39H87L46 3 0 44Z" fill="#9c4835" />
        <path d="M46-15H101L147 34H91Z" fill="#ec7945" />
        <path d="M62 2h53M79 20h52" stroke="#ffac64" strokeWidth="3" />
        <path d="M31 90V60a14 14 0 0 1 28 0V90" fill="#387467" />
        <circle cx="52" cy="73" r="2.5" fill="#ffdf93" />
        <path d="M103 50h20v20h-20Z" fill="#fff2b0" stroke="#825336" strokeWidth="4" />
        <circle cx="46" cy="25" r="9" stroke="#b9683d" strokeWidth="4" fill="#77b8b2" />
      </g>
      {[
        [15, 27, 1.95],
        [104, 42, 1.38],
        [-65, 37, 2.35],
        [518, 22, 2.1],
        [564, 100, 1.55],
        [-56, 279, 1.66],
        [552, 254, 1.88],
      ].map(([x, y, s], i) => (
        <use
          key={x}
          href={i % 2 ? '#oak' : '#shade'}
          transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}
        />
      ))}
      {[
        [93, 188],
        [545, 173],
        [74, 382],
        [578, 358],
        [171, 444],
        [481, 456],
        [620, 445],
        [35, 450],
      ].map(([x, y], i) => (
        <use
          key={x}
          href="#fern"
          transform={'translate(' + x + ' ' + y + ') scale(' + (i < 4 ? 0.8 : 1.5) + ')'}
        />
      ))}
      <path
        d="M0 450V402Q56 363 95 407Q150 372 189 428Q241 399 273 450M640 450V384Q580 365 546 410Q473 378 442 434Q398 412 367 450"
        fill="#27694e"
      />
      {[
        [61, 408],
        [110, 417],
        [489, 419],
        [582, 400],
        [87, 193],
        [550, 185],
        [566, 241],
      ].map(([x, y], i) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ') scale(.62)'}>
          <Blossom color={i % 2 ? '#ffae75' : '#fff6cd'} />
        </g>
      ))}
    </svg>
  )
}
