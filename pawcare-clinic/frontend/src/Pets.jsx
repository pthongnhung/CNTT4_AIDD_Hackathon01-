// Decorative illustrations for the three status filters.
function Cat() {
  return <>
    <path fill="#ffcf91" d="M34 97Q27 75 36 58L32 25Q32 17 40 21L63 35Q79 31 93 35L115 21Q122 17 122 25L119 58Q130 77 118 97Z"/>
    <path stroke="none" fill="#ffaaaa" d="M40 31L42 50L55 40ZM114 31L112 50L100 40Z"/>
    <path stroke="none" fill="#ea975c" d="M63 35Q66 51 70 35M74 34Q78 56 82 34M86 34Q89 51 93 35M31 70L46 73L31 77M123 70L108 73L123 77"/>
    <path stroke="none" fill="#fff7e7" d="M46 99Q46 81 62 78Q68 66 77 66Q86 66 92 78Q107 82 109 99"/>
    <g fill="#554039"><ellipse cx="57" cy="63" rx="2.3" ry="3.1"/><ellipse cx="97" cy="63" rx="2.3" ry="3.1"/></g>
    <path d="M74 70L80 70L77 73Z" fill="#895047"/>
    <path d="M77 73Q72 81 67 75M77 73Q82 81 87 75M39 74L24 71M39 79L24 82M115 74L130 71M115 79L130 82"/>
    <Blush/>
  </>;
}

function Dog() {
  return <>
    <path fill="#fff4df" d="M41 101Q27 88 35 67Q36 29 76 29Q115 29 119 68Q126 90 113 101Z"/>
    <path fill="#d58550" d="M60 34Q43 27 32 44Q14 70 26 77Q40 82 46 63ZM96 34Q113 27 124 44Q141 70 129 77Q115 82 109 63Z"/>
    <path fill="#ffcd94" stroke="none" d="M84 31Q110 33 114 61Q110 74 96 71Q78 68 84 52Z"/>
    <path d="M57 62Q61 55 65 62M89 62Q93 55 97 62M70 76Q77 82 84 76L83 84Q77 94 71 84Z" fill="#fa9e9c"/>
    <path d="M77 72Q70 82 64 73M77 72Q84 82 90 73M72 68Q77 65 82 68Q82 72 77 73Q72 72 72 68Z" fill="#584036"/>
    <Blush/>
  </>;
}

function Rabbit() {
  return <>
    <path fill="#fffaf6" d="M39 100Q23 75 50 53C17 -7 62 -6 69 44L85 44C93 -6 137 -7 105 53Q131 75 115 100Z"/>
    <path fill="#ffbbb3" stroke="none" d="M55 49C35 9 54 4 63 46ZM99 49C119 9 100 4 91 46Z"/>
    <path d="M55 68L55 71M99 68L99 71" strokeWidth="5"/>
    <path d="M69 78Q73 84 77 77Q81 84 85 78M74 75L80 75L77 77Z"/>
    <g transform="translate(0 7)"><Blush/></g>
  </>;
}

function Blush() {
  return <g fill="#ff9c91" opacity=".76" stroke="none">
    <ellipse cx="51" cy="71" rx="6" ry="3.5"/>
    <ellipse cx="103" cy="71" rx="6" ry="3.5"/>
  </g>;
}

export default function Pet({ status }) {
  return <svg className="pet" viewBox="0 0 156 96" aria-hidden="true">
    <g fill="currentColor" opacity=".4">
      <path d="M19 28Q20 37 28 37Q20 38 19 47Q18 38 10 37Q18 36 19 28M136 15Q137 21 143 22Q137 23 136 29Q135 23 129 22Q135 21 136 15"/>
      <circle cx="143" cy="58" r="3"/><circle cx="10" cy="66" r="2.5"/>
    </g>
    <g stroke="#664739" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      {status === "BOOKED" ? <Cat/> : status === "COMPLETED" ? <Dog/> : <Rabbit/>}
      {[38, 116].map(x => <g key={x} transform={`translate(${x},96)`}>
        <path d="M-12 3C-15 -15 15 -15 12 3Z" fill="#fff9ef"/>
        <path d="M-4 -3V0M4 -3V0" strokeWidth="1.5"/>
      </g>)}
    </g>
  </svg>;
}
