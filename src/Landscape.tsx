export function Landscape() {
  let seed = 29;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const series = (n: number, f: (i: number) => React.ReactNode) =>
    Array.from({ length: n }, (_, i) => f(i));
  function ridge(points: number[][], base: string, light: string) {
    return points.slice(1).map(([x, y], i) => {
      const [a, b] = points[i],
        s = x > a && y > b;
      const line = Array.from({ length: 32 }, (_, j) => [
        a + ((x - a) * j) / 32,
        b + ((y - b) * j) / 32 + rand() * 5,
      ]);
      return (
        <g key={i}>
          <polygon
            fill={base}
            points={[[a, 290], ...line, [x, y], [x, 290]].join(" ")}
          />
          {line.map(([l, h], j) => (
            <path
              key={j}
              fill={light}
              opacity={s ? 0.38 : 0.9}
              d={`M${l} ${h}l${(x - a) / 32 + 2} 2 -${rand() * 24} ${rand() * 22}Z`}
            />
          ))}
        </g>
      );
    });
  }
  return (
    <svg
      aria-hidden="true"
      className="scene"
      viewBox="0 0 900 300"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="sky" cx=".67" cy=".66" r=".66">
          <stop stopColor="#ffacdf" />
          <stop offset=".32" stopColor="#9454ff" />
          <stop offset=".68" stopColor="#4024a3" />
          <stop offset="1" stopColor="#191442" />
        </radialGradient>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#fff4ce" />
          <stop offset="1" stopColor="#ff81ca" />
        </linearGradient>
        <clipPath id="slice">
          {series(12, (i) => (
            <rect
              key={i}
              x="480"
              y={i ? 91 + i * 9 : 12}
              width="220"
              height={i ? 9 - i * 0.55 : 87}
            />
          ))}
        </clipPath>
        <path
          id="pine"
          d="M0 0L-6 21 -2 19 -10 36 -5 33 -14 52 -7 48 -18 68 18 68 7 48 14 52 5 33 10 36 2 19 6 21Z"
        />
      </defs>
      <rect width="900" height="300" fill="url(#sky)" />
      {series(190, (i) => (
        <circle
          key={i}
          cx={rand() * 900}
          cy={rand() * 177}
          fill="white"
          opacity={rand()}
          r={rand() * 1.25}
        />
      ))}
      {series(6, (i) => (
        <path
          key={i}
          transform={`translate(${245 + rand() * 635} ${rand() * 125})`}
          fill="white"
          d="M0 -5L1 -1 5 0 1 1 0 6 -1 1 -5 0 -1 -1Z"
        />
      ))}
      <path d="M357 102l109 -62 -106 62 M725 56l60 -35 -57 35" fill="#bfcaff" />
      <circle
        cx="593"
        cy="125"
        r="82"
        fill="url(#sun)"
        clipPath="url(#slice)"
      />
      {series(32, (i) => (
        <rect
          key={i}
          x={rand() * 900}
          y={90 + rand() * 90}
          width={rand() * 90}
          height={rand() * 3}
          fill="#fcbaff"
          opacity=".36"
        />
      ))}
      {ridge(
        [
          [0, 160],
          [334, 90],
          [458, 155],
          [522, 112],
          [595, 167],
          [672, 121],
          [722, 155],
          [900, 74],
        ],
        "#6534c7",
        "#ee9efa",
      )}
      {ridge(
        [
          [0, 155],
          [345, 130],
          [409, 162],
          [472, 134],
          [566, 193],
          [622, 178],
          [701, 99],
          [720, 112],
          [760, 73],
          [900, 171],
        ],
        "#362292",
        "#ae74ff",
      )}
      {ridge(
        [
          [0, 140],
          [347, 97],
          [458, 182],
          [504, 176],
          [582, 213],
          [683, 174],
          [779, 129],
          [852, 66],
          [900, 113],
        ],
        "#21175e",
        "#804aed",
      )}
      <rect y="211" width="900" height="89" fill="#5332be" />
      {series(220, (i) => (
        <rect
          key={i}
          x={570 + (rand() - 0.5) * 300}
          y={211 + rand() * 89}
          width={rand() * 66}
          height={rand() * 2.4}
          opacity={rand()}
          fill={i % 3 ? "#a580ff" : "#ffade9"}
        />
      ))}
      {[1, -1].map((d) => (
        <g key={d} transform={d === 1 ? "" : "translate(1190 0) scale(-1 1)"}>
          {[0, 1, 2].map((k) => (
            <g key={k} fill={["#281770", "#161044", "#0c0b2b"][k]}>
              <path
                d={`M0 80L${570 - k * 22} ${220 + k * 34}L${460 - k * 22} 300H0Z`}
              />
              {series(95, (i) => {
                const x = 315 + rand() * (249 - k * 22);
                const scale = ((570 - x) * (0.1 + rand()) * (k + 1)) / 510;
                return (
                  <use
                    key={i}
                    href="#pine"
                    transform={`translate(${x} ${85 + ((135 + k * 34) * x) / (570 - k * 22) - scale * 65}) scale(${scale})`}
                  />
                );
              })}
            </g>
          ))}
        </g>
      ))}
    </svg>
  );
}
