import { useId, type ComponentPropsWithRef } from "react";

export type VehicleType =
  | "van"
  | "car"
  | "pickup"
  | "truck"
  | "forklift"
  | "excavator"
  | "bulldozer";

export interface VehicleProps extends Omit<
  ComponentPropsWithRef<"svg">,
  "type" | "children" | "color"
> {
  type?: VehicleType;
  color?: string;
  size?: number;
  heading?: number;
  label?: string;
}

// Vehicle paint is independent of the neutral glazing, tires and safety lights.
const paints = {
  white: "#fafbfc",
  graphite: "#48505d",
  blue: "var(--tk-tag-blue-solid, #266df0)",
  red: "var(--tk-tag-red-solid, #ff5454)",
  orange: "var(--tk-tag-orange-solid, #f97514)",
  green: "var(--tk-success, #02ad6e)",
};

const bodies = {
  van: "M5 34Q5 32 9 32L74 32Q84 32 90 34Q95 35 95 42V58Q95 65 90 66Q84 68 74 68H9Q5 68 5 66Z",
  car: "M5 43Q6 35 13 33L26 31Q43 30 58 31L80 31Q95 32 96 44V56Q95 68 80 69L58 69Q43 70 26 69L13 67Q6 65 5 57Z",
  pickup:
    "M5 33H38L40 34L43 32H68L71 33L88 33Q94 34 95 40V60Q94 66 88 67H71L68 68H43L40 66L38 67H5Z",
  truck: "M61 32H87Q96 32 96 40V60Q96 68 87 68H61Z",
};

type MachineType = Extract<VehicleType, "forklift" | "excavator" | "bulldozer">;

function MachineTracks() {
  return (
    <g>
      {[23, 65].map((y) => (
        <g key={y}>
          <rect
            x="11"
            y={y}
            width="62"
            height="12"
            rx="5"
            fill="#161b20"
            stroke="#0d1217"
            strokeWidth="1.2"
          />
          <rect x="16" y={y + 3} width="52" height="6" rx="3" fill="#343b43" />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              d={`M${17 + i * 5} ${y + 1}v10`}
              stroke="#59616a"
              strokeWidth="1.2"
            />
          ))}
          <path d={`M16 ${y + 1}h52`} stroke="#b4bdc5" strokeOpacity=".3" />
        </g>
      ))}
    </g>
  );
}

function MachineArtwork({
  type,
  finish,
  glass,
}: {
  type: MachineType;
  finish: string;
  glass: string;
}) {
  if (type === "forklift") {
    return (
      <g>
        {/* The carriage and both forks face right, matching the road vehicles. */}
        <path
          d="M68 39H96L98 41L96 43H68ZM68 57H96L98 59L96 61H68Z"
          fill="#727c86"
          stroke="#28323b"
          strokeWidth="1.1"
        />
        <path d="M76 39.5H95M76 57.5H95" stroke="#d5dfe6" strokeWidth="1" />
        {[22, 56].map((x) => (
          <g key={x}>
            <rect
              x={x}
              y="24"
              width="13"
              height="13"
              rx="3"
              fill="#181d23"
              stroke="#0e1419"
            />
            <rect
              x={x}
              y="63"
              width="13"
              height="13"
              rx="3"
              fill="#181d23"
              stroke="#0e1419"
            />
            <path
              d={`M${x + 2} 26h9m-9 3h9m-9 39h9m-9 3h9`}
              stroke="#48515b"
              strokeWidth="1.1"
            />
          </g>
        ))}
        <path
          d="M12 38Q12 32 21 32H61L68 37V63L61 68H21Q12 68 12 62Z"
          fill="currentColor"
          stroke="#20282f"
          strokeWidth="1.5"
        />
        <path
          d="M12 38Q12 32 21 32H61L68 37V63L61 68H21Q12 68 12 62Z"
          fill={finish}
        />
        <path
          d="M16 38V62M20 35H29M20 65H29"
          stroke="#18232d"
          strokeOpacity=".4"
          strokeWidth="1.2"
        />
        <path d="M18 37V63" stroke="white" strokeOpacity=".5" />
        <path
          d="M22 40H29M22 44H29M22 48H29M22 52H29M22 56H29M22 60H29"
          stroke="#25313b"
          strokeOpacity=".45"
          strokeWidth="1.2"
        />
        {/* An open overhead guard leaves the seat and steering wheel visible. */}
        <rect
          x="35"
          y="34"
          width="27"
          height="32"
          rx="2"
          fill="#17212b"
          stroke="#111921"
          strokeWidth="1.4"
        />
        <rect
          x="39"
          y="41"
          width="10"
          height="18"
          rx="3"
          fill="#46515c"
          stroke="#111a23"
        />
        <path d="M41 43V57" stroke="#78828d" strokeWidth="1.2" />
        <circle cx="55" cy="50" r="4" stroke="#8c98a3" strokeWidth="1.5" />
        <path d="M55 46V54M51 50H59" stroke="#63717d" />
        <path
          d="M35 36H62M35 64H62M35 35V65M62 35V65M44 35V65M53 35V65"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M35 35H62M35 35V64"
          stroke="white"
          strokeOpacity=".45"
          strokeWidth=".8"
        />
        <rect
          x="67"
          y="28"
          width="7"
          height="44"
          rx="1"
          fill="#27313c"
          stroke="#111820"
          strokeWidth="1.2"
        />
        <path d="M69 30V70M73 31V69" stroke="#7c8995" strokeWidth="1.1" />
        <path d="M62 48H72V52H62Z" fill="#a8b5c0" stroke="#27323e" />
        <rect
          x="74"
          y="34"
          width="4"
          height="32"
          rx=".5"
          fill="#3e4a56"
          stroke="#19232d"
        />
        <circle
          cx="32"
          cy="33"
          r="2.3"
          fill="#ffb42c"
          stroke="#794817"
          strokeWidth=".7"
        />
        <path d="M13 38V42M13 58V62" stroke="#b22c27" strokeWidth="2" />
      </g>
    );
  }
  return (
    <g>
      <MachineTracks />
      {type === "excavator" ? (
        <g>
          <circle
            cx="42"
            cy="50"
            r="19"
            fill="#202831"
            stroke="#0f171e"
            strokeWidth="1.5"
          />
          <path
            d="M15 39Q15 33 23 33H54L62 40V61L54 67H23Q15 67 15 61Z"
            fill="currentColor"
            stroke="#1c252d"
            strokeWidth="1.5"
          />
          <path
            d="M15 39Q15 33 23 33H54L62 40V61L54 67H23Q15 67 15 61Z"
            fill={finish}
          />
          <path
            d="M19 38V62M22 35H32M22 65H51"
            stroke="white"
            strokeOpacity=".45"
          />
          <path
            d="M21 51H32M21 54H32M21 57H32M21 60H32"
            stroke="#29343f"
            strokeOpacity=".55"
            strokeWidth="1.5"
          />
          <path
            d="M35 36H51L56 40V48H35Z"
            fill={glass}
            stroke="#15202b"
            strokeWidth="1.5"
          />
          <path
            d="M38 37H50L54 40M54 41V46"
            stroke="#b7d0de"
            strokeOpacity=".6"
            strokeWidth=".8"
          />
          <path d="M34 34V49H57" stroke="currentColor" strokeWidth="1.4" />
          <circle
            cx="46"
            cy="55"
            r="7"
            fill="#2e3944"
            stroke="#16222d"
            strokeWidth="1.3"
          />
          {/* Two articulated boom sections and a dark steel digging bucket. */}
          <path
            d="M43 50L66 39Q69 38 72 41L74 46L48 59Z"
            fill="currentColor"
            stroke="#26313b"
            strokeWidth="1.4"
          />
          <path d="M43 50L66 39Q69 38 72 41L74 46L48 59Z" fill={finish} />
          <path
            d="M69 40L92 48L91 55L69 49Z"
            fill="currentColor"
            stroke="#26313b"
            strokeWidth="1.4"
          />
          <path d="M69 40L92 48L91 55L69 49Z" fill={finish} />
          <path
            d="M48 51L66 43M73 44L88 49"
            stroke="#e1e8ed"
            strokeWidth="1.8"
          />
          <path d="M48 51L57 47M75 45L82 47" stroke="#35434f" strokeWidth="3" />
          <circle cx="46" cy="54" r="2.2" fill="#76848f" stroke="#24323d" />
          <circle cx="69" cy="44" r="2.1" fill="#929faa" stroke="#283742" />
          <path
            d="M91 42Q98 42 98 48V59L89 63L86 57L91 53Z"
            fill="#414c56"
            stroke="#18232d"
            strokeWidth="1.4"
          />
          <path
            d="M93 46V55L89 58M96 46V56L92 59"
            stroke="#75828d"
            strokeWidth="1.1"
          />
          <path
            d="M89 62L90 65M93 61L94 64M97 59L98 62"
            stroke="#bcc6ce"
            strokeWidth="1.8"
          />
          <circle
            cx="31"
            cy="35"
            r="2.3"
            fill="#ffb42c"
            stroke="#794817"
            strokeWidth=".7"
          />
          <path d="M16 40V44M16 57V61" stroke="#ad2926" strokeWidth="1.8" />
        </g>
      ) : (
        <g>
          <path d="M8 47H21V53H8Z" fill="#46515c" stroke="#18232c" />
          <path d="M64 37L87 29M64 63L87 71" stroke="#202b35" strokeWidth="5" />
          <path
            d="M65 36L87 28M65 62L87 70"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            d="M73 34L85 30M73 66L85 70"
            stroke="#bfcbd4"
            strokeWidth="1.5"
          />
          <path
            d="M20 36H69L75 41V59L69 64H20Z"
            fill="currentColor"
            stroke="#1d2832"
            strokeWidth="1.5"
          />
          <path d="M20 36H69L75 41V59L69 64H20Z" fill={finish} />
          <path d="M23 37H68M23 63H68" stroke="white" strokeOpacity=".42" />
          <rect
            x="28"
            y="34"
            width="22"
            height="32"
            rx="2.5"
            fill={glass}
            stroke="#18232d"
            strokeWidth="1.5"
          />
          <rect
            x="32"
            y="39"
            width="14"
            height="22"
            rx="1.5"
            fill="currentColor"
            stroke="#1b2833"
          />
          <rect x="32" y="39" width="14" height="22" rx="1.5" fill={finish} />
          <path
            d="M29 36H48M29 36V63M49 38V62"
            stroke="#b8cfdd"
            strokeOpacity=".5"
            strokeWidth=".8"
          />
          <path
            d="M55 41V59M59 41V59M63 41V59M67 42V58"
            stroke="#24333e"
            strokeOpacity=".6"
            strokeWidth="1.7"
          />
          {/* Curved dozer blade, with an exposed metal cutting edge. */}
          <path
            d="M84 23L93 20Q99 50 93 80L84 77Q91 50 84 23Z"
            fill="currentColor"
            stroke="#24313b"
            strokeWidth="1.4"
          />
          <path d="M84 23L93 20Q99 50 93 80L84 77Q91 50 84 23Z" fill={finish} />
          <path d="M93 22Q99 50 93 78" stroke="#c5cfd7" strokeWidth="2.4" />
          <path
            d="M86 27Q92 50 86 73"
            stroke="white"
            strokeOpacity=".5"
            strokeWidth="1.2"
          />
          <path
            d="M85 34H89M87 50H92M85 66H89"
            stroke="#283742"
            strokeOpacity=".5"
            strokeWidth="1.1"
          />
          <circle
            cx="25"
            cy="35"
            r="2.3"
            fill="#ffb42c"
            stroke="#794817"
            strokeWidth=".7"
          />
          <path d="M20 38V42M20 58V62" stroke="#ad2926" strokeWidth="1.8" />
        </g>
      )}
    </g>
  );
}

export function Vehicle({
  type = "van",
  color = "white",
  size = 48,
  heading = 0,
  label,
  ...props
}: VehicleProps) {
  const id = useId();
  const finish = `url(#${id}-finish)`;
  const glass = `url(#${id}-glass)`;
  const paint = Object.hasOwn(paints, color)
    ? paints[color as keyof typeof paints]
    : color;
  const name = label ?? props["aria-label"];
  const truck = type === "truck";
  const car = type === "car";
  const machine =
    type === "forklift" || type === "excavator" || type === "bulldozer";
  const width = Number.isFinite(size) && size > 0 ? size : 48;
  return (
    <svg
      viewBox="0 0 100 100"
      width={width}
      height={width}
      fill="none"
      color={paint}
      data-vehicle={type}
      role={name || props["aria-labelledby"] ? "img" : undefined}
      aria-label={name}
      aria-hidden={(!name && !props["aria-labelledby"]) || undefined}
      {...props}
    >
      <defs>
        {/* Light across curved sheet metal, independent of the paint color. */}
        <linearGradient id={id + "-finish"} x2="0" y2="1">
          <stop stopColor="#0f1821" stopOpacity=".58" />
          <stop offset=".045" stopColor="#172435" stopOpacity=".15" />
          <stop offset=".11" stopColor="white" stopOpacity=".65" />
          <stop offset=".17" stopColor="white" stopOpacity=".18" />
          <stop offset=".48" stopColor="white" stopOpacity="0" />
          <stop offset=".8" stopColor="#0f1a2a" stopOpacity=".1" />
          <stop offset=".9" stopColor="#0f1926" stopOpacity=".35" />
          <stop offset=".94" stopColor="#0f1926" stopOpacity=".22" />
          <stop offset="1" stopColor="#0e1621" stopOpacity=".72" />
        </linearGradient>
        <linearGradient id={id + "-glass"} x1="0" y1="0" x2=".68" y2="1">
          <stop stopColor="#111922" />
          <stop offset=".3" stopColor="#384856" />
          <stop offset=".47" stopColor="#657887" />
          <stop offset=".49" stopColor="#394956" />
          <stop offset=".82" stopColor="#17202a" />
          <stop offset="1" stopColor="#090e13" />
        </linearGradient>
      </defs>
      <g
        transform={`rotate(${Number.isFinite(heading) ? heading : 0} 50 50)`}
        strokeLinejoin="round"
      >
        {machine ? (
          <MachineArtwork type={type} finish={finish} glass={glass} />
        ) : (
          <>
            {/* Recessed wheel arches and bumper lips. */}
            <path fill="#14171b" d="M14 31H27V69H14ZM72 31H84V69H72Z" />
            <path
              d={bodies[type]}
              stroke="#14191e"
              strokeWidth="1.6"
              strokeOpacity=".64"
              fill="currentColor"
            />
            <path d={bodies[type]} fill={finish} />
            <path
              d="M86 34Q94 35 94 41V59Q94 65 86 66L92 62Q96 50 92 38Z"
              fill="#19222b"
              opacity=".27"
            />
            <path
              d="M81 37L90 39M81 63L90 61"
              stroke="#14202c"
              strokeOpacity=".25"
              strokeWidth=".7"
            />
            <path
              d="M81 38L90 40M81 62L90 60"
              stroke="white"
              strokeOpacity=".42"
              strokeWidth=".8"
            />
            {/* Cab windows, mirrors and windshield seals. */}
            <g transform={truck ? "translate(7 0)" : undefined}>
              <path
                fill="#131a21"
                d="M54 32.7H73L63 36H55ZM54 67.3H73L63 64H55Z"
              />
              <path
                fill={glass}
                stroke="#111a24"
                strokeWidth="1.3"
                d={
                  car
                    ? "M59 37L74 33Q79 47 74 67L59 63Q62 50 59 37Z"
                    : "M65 36L77 33Q81 50 77 67L65 64Q67 50 65 36Z"
                }
              />
              <path
                d="M76 37Q79 50 76 63"
                stroke="#cadbe6"
                strokeWidth=".7"
                strokeOpacity=".52"
                transform={car ? "translate(-3 0)" : undefined}
              />
              <path
                d="M69 33L67 29Q66 25 69 25L72 27L72 31L73 33ZM69 67L67 71Q66 75 69 75L72 73L72 69L73 67Z"
                fill="#1c252c"
              />
              <path
                d="M69 26L71 27V30M69 74L71 73V70"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            </g>
            <path fill="#17212b" d="M93 42Q95 50 93 58L96 57V43Z" />
            <path stroke="#b9c3cf" strokeWidth=".75" d="M94.5 44V56" />
            <path
              fill="#eef6fa"
              stroke="#72808c"
              strokeWidth=".7"
              d="M87 34Q94 35 94 41L91 40ZM87 66Q94 65 94 59L91 60Z"
            />
            {car && (
              <g>
                <path
                  fill={glass}
                  stroke="#111922"
                  strokeWidth="1.3"
                  d="M32 37L18 34Q12 50 18 66L32 63Q30 50 32 37Z"
                />
                <path
                  fill="#172029"
                  d="M21 33Q36 30 68 32L58 36H34ZM21 67Q36 70 68 68L58 64H34Z"
                />
                <path
                  d="M46 32V36M46 64V68"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <rect
                  x="41"
                  y="38"
                  width="15"
                  height="24"
                  rx="2.5"
                  fill={glass}
                />
                <path
                  d="M8 37L12 42V58L8 63"
                  stroke="#141d28"
                  strokeOpacity=".35"
                />
              </g>
            )}
            {type === "van" && (
              <g>
                <path d="M5 35V65M6 50H10" stroke="#1b2228" strokeWidth="1.4" />
                <path
                  d="M10 35H52M10 65H52"
                  stroke="#27313a"
                  strokeOpacity=".54"
                  strokeWidth="1.2"
                />
                {[39, 44.5, 50, 55.5, 61].map((y) => (
                  <g
                    key={y}
                    transform={`translate(0 ${y})`}
                    strokeLinecap="round"
                  >
                    <path
                      d="M13 0H50"
                      stroke="#1c2a39"
                      strokeOpacity=".21"
                      strokeWidth="1.45"
                    />
                    <path
                      d="M13 -1H50"
                      stroke="white"
                      strokeOpacity=".52"
                      strokeWidth="1"
                    />
                  </g>
                ))}
                <path
                  d="M53 33Q55 50 53 67"
                  stroke="#1c2a39"
                  strokeOpacity=".16"
                />
              </g>
            )}
            {type === "pickup" && (
              <g>
                <rect
                  x="8"
                  y="35"
                  width="30"
                  height="30"
                  rx="1.5"
                  fill="#20252b"
                  stroke="#11151a"
                />
                <path
                  stroke="#444a50"
                  strokeWidth="1.8"
                  d="M10 38H36M10 42H36M10 46H36M10 50H36M10 54H36M10 58H36M10 62H36"
                />
                <path
                  fill="#191d22"
                  d="M14 35H28V40H14ZM14 65H28V60H14ZM40 34H41V66H40Z"
                />
                <path stroke={glass} strokeWidth="4" d="M45 37V63" />
                <path fill="#141c23" d="M42 33H53V36H46ZM42 67H53V64H46Z" />
              </g>
            )}
            {truck && (
              <g>
                <rect
                  x="3"
                  y="29"
                  width="59"
                  height="42"
                  rx="1"
                  stroke="#222830"
                  strokeWidth="1.4"
                  fill="currentColor"
                />
                <rect
                  x="3"
                  y="29"
                  width="59"
                  height="42"
                  rx="1"
                  fill={finish}
                />
                <path
                  d="M6 30V70M60 30V70M6 68H60"
                  stroke="#273342"
                  strokeOpacity=".42"
                  strokeWidth="1.4"
                />
                <path d="M5 31H60V68" stroke="white" strokeOpacity=".72" />
              </g>
            )}
            <path
              stroke="#ac171e"
              strokeWidth="2.2"
              strokeLinecap="round"
              d={car ? "M8 37L7 42M8 63L7 58" : "M5 34V38M5 62V66"}
            />
          </>
        )}
      </g>
    </svg>
  );
}
