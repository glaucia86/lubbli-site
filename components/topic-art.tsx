function Smile({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#302046">
      <ellipse cx="-8" rx="2.4" ry="3.3" />
      <ellipse cx="8" rx="2.4" ry="3.3" />
      <path d="M-4 5q4 5 8 0" fill="none" stroke="#302046" strokeWidth="2.6" />
      <path d="M-14 5h3m22 0h3" stroke="#ff8175" strokeWidth="4" />
    </g>
  )
}

function Paint({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="2" r="9" fill="#a45133" opacity=".3" />
      <circle r="9" fill={color} />
      <path d="M-5-2q1-3 5-3" fill="none" stroke="#fff" opacity=".68" strokeWidth="3" />
    </g>
  )
}

const topics = {
  family: (
    <>
      <g transform="rotate(-9 34 48)">
        <path
          fill="#422448"
          stroke="white"
          strokeWidth="7"
          paintOrder="stroke"
          d="M8 51Q2 34 18 25C10 2 52 1 49 24Q68 34 59 57Q55 77 33 77T8 51Z"
        />
        <path fill="none" stroke="#815073" strokeWidth="4" d="M24 18q3-6 11-5" />
        <path fill="none" stroke="#ffcd43" strokeWidth="5" d="M19 25q13-7 28 0" />
        <ellipse cx="33" cy="54" rx="23" ry="22" fill="#ad5638" />
        <path fill="#da8658" d="M10 47q16-1 24-13 9 11 21 13Q55 71 33 71T10 47Z" />
        <Smile x={32} y={53} />
      </g>
      <g transform="rotate(8 68 65)">
        <circle
          cx="68"
          cy="65"
          r="24"
          stroke="white"
          strokeWidth="7"
          paintOrder="stroke"
          fill="#ad4826"
        />
        <ellipse cx="68" cy="68" rx="23" ry="21" fill="#ffad76" />
        <ellipse cx="68" cy="66" rx="22" ry="19" fill="#ffcf99" />
        <path fill="#ae4524" d="M45 63q-1-20 21-23 20 0 25 20-13-1-19-9 0 5 3 8-8 0-14-6-4 8-16 10" />
        <path d="M52 52q4-6 12-7" fill="none" stroke="#eb8140" strokeWidth="4" />
        <Smile x={68} y={67} />
      </g>
      <path
        fill="#ff4672"
        stroke="white"
        strokeWidth="4"
        d="M73 36C66 31 49 17 61 10q7-4 13 3C86 0 100 19 73 36Z"
      />
      <path d="M63 18q0-4 4-4" fill="none" stroke="#ffbacd" strokeWidth="3.5" />
    </>
  ),
  animals: (
    <g transform="rotate(-7 50 52)">
      <path
        fill="#a64728"
        stroke="white"
        strokeWidth="8"
        paintOrder="stroke"
        d="M29 21q21-12 42 0C90 18 98 47 90 58q-3 5-9 6Q79 83 62 84q-11 14-24 0Q21 83 19 64C-4 61 8 16 29 21Z"
      />
      <path fill="#ffe0a4" d="M17 58Q16 15 50 15t33 43Q85 84 50 84T17 58Z" />
      <path fill="#ffb444" d="M19 54Q18 15 50 15t32 39q-6 22-32 22T19 54Z" />
      <path
        fill="#fff6df"
        d="M17 60q12-5 18-6C48 52 40 19 50 19S52 52 65 54q10 1 18 6Q83 84 50 84T17 60Z"
      />
      <path
        fill="#d7682f"
        d="M31 21Q21 66 11 56C-1 43 13 16 31 21ZM69 21q10 45 20 35C101 43 87 16 69 21Z"
      />
      <path d="M13 40q1-8 8-12m58 0q7 4 8 12" fill="none" stroke="#ff9f51" strokeWidth="5" />
      <g fill="#302046">
        <ellipse cx="34" cy="50" rx="4.3" ry="5.6" />
        <ellipse cx="66" cy="50" rx="4.3" ry="5.6" />
        <path d="M41 60c0-7 18-7 18 0 0 3-6 9-9 9s-9-6-9-9" />
      </g>
      <path d="M33 48h.4M65 48h.4M46 59h3" stroke="white" strokeWidth="2.7" />
      <path d="M25 61h5m40 0h5" stroke="#ff9472" strokeWidth="5" />
      <path fill="#ff5c78" stroke="#302046" strokeWidth="3" d="M40 72q0 17 10 17t10-17" />
      <path d="M50 75v6" stroke="#d92d69" strokeWidth="3" />
      <path d="M50 66v3m-16 1q7 9 16-1 9 10 16 1" stroke="#302046" strokeWidth="3.5" fill="none" />
    </g>
  ),
  food: (
    <>
      <path d="M49 37q0-14-10-23" fill="none" stroke="white" strokeWidth="15" />
      <path d="M49 37q0-14-10-23" fill="none" stroke="#834027" strokeWidth="8" />
      <path
        d="M53 28Q51 5 82 8 82 33 53 28Z"
        stroke="white"
        strokeWidth="7"
        paintOrder="stroke"
        fill="#75d83e"
      />
      <path d="M53 28q7-3 29-20Q82 33 53 28Z" fill="#19a764" />
      <path
        fill="#d91e4e"
        stroke="white"
        strokeWidth="8"
        paintOrder="stroke"
        d="M50 35C19 14 2 43 13 71 25 103 42 88 50 88S75 103 87 71C98 43 81 14 50 35Z"
      />
      <path fill="#ff4753" d="M50 35C21 17 3 40 14 67 24 91 61 89 76 73 97 50 80 16 50 35Z" />
      <path fill="none" stroke="#ffbfb3" strokeWidth="6" d="M21 48q2-9 12-10" />
      <circle cx="20" cy="57" r="2.6" fill="#ffbfb3" />
      <path d="M40 37q10 5 20 0" fill="none" stroke="#c82244" strokeWidth="4" />
      <g transform="translate(51 60) scale(1.35)">
        <Smile x={0} y={0} />
      </g>
    </>
  ),
  actions: (
    <g transform="translate(3 0) scale(.94) rotate(-11 50 55)">
      <g fill="none" strokeWidth="6">
        <path d="M11 30h19M6 44h17M9 58h8" stroke="white" strokeWidth="12" />
        <path d="M11 30h19M9 58h8" stroke="#ffb131" />
        <path d="M6 44h17" stroke="#ff7156" />
      </g>
      <path
        d="M20 68 33 34q2-7 8-2 8 9 14 0 4-7 10-2l11 18Q93 50 93 68q0 12-13 12H26Q14 80 20 68Z"
        fill="#5431be"
        stroke="white"
        strokeWidth="9"
        paintOrder="stroke"
      />
      <path fill="#03c7d5" d="M20 67 33 34q2-7 8-2 10 13 20 2l15 14Q93 50 93 68Z" />
      <path fill="#297adb" d="M20 68 29 46Q43 50 55 62L72 46Q81 51 92 63v5Z" />
      <path fill="#592cce" d="M30 41q-3-10 6-14l10 6q6 2 9-4t10 1l5 9-13 7q-13 3-27-5" />
      <path d="m64 38-9 5m14 3-9 5m14 3-8 5" fill="none" stroke="#fff" strokeWidth="5" />
      <path fill="#fff7e9" d="M18 67h48q10 0 16-15 9 3 11 16l-1 4H18Z" />
      <path
        d="m39 46 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"
        fill="#ffcd43"
        stroke="#fff"
        strokeWidth="2"
      />
    </g>
  ),
  colors: (
    <>
      <path
        d="M51 9C29 9 8 27 8 51c0 23 20 40 45 40 15 0 19-10 12-18-5-8 0-12 9-12 29 0 20-52-23-52ZM28 65a8 8 0 1 0 16 0 8 8 0 1 0-16 0Z"
        fillRule="evenodd"
        fill="#eb9244"
        stroke="white"
        strokeWidth="8"
        paintOrder="stroke"
      />
      <path
        d="M51 9C29 9 8 27 8 51q7 33 44 32 10 0 13-10C50 53 66 54 77 53c24-2 12-44-26-44ZM26 63a10 10 0 1 0 20 0 10 10 0 1 0-20 0Z"
        fillRule="evenodd"
        fill="#ffcf82"
      />
      <Paint x={23} y={41} color="#ff4753" />
      <Paint x={40} y={24} color="#ffab00" />
      <Paint x={62} y={25} color="#11b987" />
      <Paint x={77} y={42} color="#2da4fb" />
      <Paint x={49} y={45} color="#7735da" />
    </>
  ),
  home: (
    <>
      <path
        d="M16 50Q0 50 11 38L43 12q7-6 14 0l10 8v-4h13v16l9 7q10 11-5 12v31q0 7-7 7H23q-7 0-7-7Z"
        fill="#ef842a"
        stroke="white"
        strokeWidth="8"
        paintOrder="stroke"
      />
      <path d="M67 18h13v17H67Z" fill="#713ada" />
      <path d="M67 17h13" stroke="#9568ff" strokeWidth="6" />
      <path fill="#ffce55" d="M16 48 50 21l34 27v30q0 5-5 5H21q-5 0-5-5Z" />
      <path d="M16 48 50 21l34 27v10L50 31 16 58Z" fill="#f59531" />
      <path d="m13 46 34-28q3-3 6 0l34 28" stroke="#d92359" strokeWidth="13" fill="none" />
      <path d="m13 42 34-28q3-3 6 0l34 28" stroke="#ff5b61" strokeWidth="12" fill="none" />
      <path d="m20 33 23-19" stroke="#ffb095" strokeWidth="3" />
      <path d="M27 89V66q0-12 12-12t12 12v23Z" fill="#592cce" />
      <path d="M32 67q0-7 7-7" fill="none" stroke="#9568ff" strokeWidth="3" />
      <circle cx="45" cy="74" r="2.6" fill="#ffcd43" />
      <rect x="59" y="54" width="17" height="18" rx="4" fill="#2dbdf4" stroke="white" strokeWidth="4" />
      <path d="M67.5 54v18M59 63h17" stroke="white" strokeWidth="2.8" />
      <path d="M50 49C28 36 47 30 50 37 54 30 72 36 50 49Z" fill="#fd4565" />
    </>
  ),
}

export function TopicArt({ topic }: { topic: keyof typeof topics }) {
  return (
    <svg
      className="topic-art"
      width="100"
      height="100"
      viewBox="0 0 100 100"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {topics[topic]}
    </svg>
  )
}
