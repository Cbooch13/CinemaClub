// app/routes/spinner.tsx
import type { Route } from "./+types/spinner";
import { useMemo, useState } from "react";
import { Toolbar } from "~/components/toolbar";

type MemberId = "tyler" | "sanjay" | "nate" | "jacob" | "caleb";

const MEMBERS: { id: MemberId; name: string; icon: string }[] = [
  { id: "tyler", name: "Tyler", icon: "💀" },      // skull / butterfly
  { id: "sanjay", name: "Sanjay", icon: "🌸" }, // flower
  { id: "nate", name: "Nate", icon: "🏈" },    // football
  { id: "jacob", name: "Jacob", icon: "🧑🏼" },  // blonde guy
  { id: "caleb", name: "Caleb", icon: "🧩" },  // puzzle
];
export function meta({}: Route.MetaArgs) {
  return [
    { title: "Cinema Club | Spinner" },
    { name: "description", content: "Random picker for movie chooser" },
  ];
}

export default function Spinner() {
  const [selected, setSelected] = useState<MemberId[]>(MEMBERS.map((m) => m.id));
  const [result, setResult] = useState<MemberId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const activeMembers = useMemo(
    () => MEMBERS.filter((m) => selected.includes(m.id)),
    [selected]
  );

  function toggle(id: MemberId) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setError(null);
  }

  function spin() {
    if (activeMembers.length === 0) {
      setError("Select at least one person first.");
      return;
    }
    setError(null);
    setResult(null);
    setSpinning(true);

    // pick winner independent of the visual rotation
    const winner =
      activeMembers[Math.floor(Math.random() * activeMembers.length)];
    setResult(winner.id);

    // spin animation: add a couple full rotations + random offset
    const extraTurns = 3 + Math.random() * 2; // 3–5 turns
    const newRotation = rotation + extraTurns * 360;
    setRotation(newRotation);

    setTimeout(() => {
      setSpinning(false);
    }, 1000);
  }

  const winner = MEMBERS.find((m) => m.id === result) ?? null;

  return (
    <>
      <Toolbar />
      <div className="h-20" />
      <main className="max-w-4xl mx-auto px-4 py-8 grid gap-8 md:grid-cols-[1.2fr,1fr]">
        {/* Wheel */}
        <section className="flex flex-col items-center gap-4">
          <h1 className="text-3xl font-bold mb-1">Wheel Spinner</h1>
          <p className="text-sm text-zinc-400 mb-2">
            Toggle who&rsquo;s in, then spin to decide who presents.
          </p>

          <div className="relative w-72 h-72 md:w-80 md:h-80">
            <Wheel
              members={activeMembers}
              rotation={rotation}
            />

            {/* pointer at the top */}
            <div className="pointer-events-none absolute inset-0 flex items-start justify-center">
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                className="-mt-3 drop-shadow"
              >
                <polygon
                  points="16,0 0,32 32,32"
                  fill="#f97316"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>

          <button
            type="button"
            onClick={spin}
            disabled={spinning}
            className="mt-2 rounded-lg bg-red-500 hover:bg-red-600 disabled:bg-red-500/60 px-8 py-3 text-lg font-semibold"
          >
            {spinning ? "Spinning..." : "Spin"}
          </button>

          {error && <p className="text-sm text-red-400 mt-1">{error}</p>}

          <div className="min-h-[3rem] flex items-center justify-center">
            {winner && !spinning && (
              <div className="text-center">
                <p className="text-sm text-zinc-400 mb-1">Winner:</p>
                <p className="text-2xl font-bold flex items-center justify-center gap-2">
                  <span>{winner.icon}</span>
                  <span>{winner.name}</span>
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Participants list */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Participants</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {MEMBERS.map((m) => {
              const active = selected.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggle(m.id)}
                  className={[
                    "flex items-center justify-between rounded-lg border px-3 py-2 text-left transition",
                    active
                      ? "border-green-500 bg-green-500/10"
                      : "border-zinc-700 bg-zinc-900/50 opacity-70",
                  ].join(" ")}
                >
                  <div>
                    <div className="font-medium">{m.name}</div>
                    <div className="text-xs text-zinc-400">
                      {m.id === "tyler" && "skull / butterfly"}
                      {m.id === "sanjay" && "flower"}
                      {m.id === "nate" && "nuke / bomb"}
                      {m.id === "jacob" && "blonde white guy"}
                    </div>
                  </div>
                  <span className="text-xl">{m.icon}</span>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}

type WheelMember = (typeof MEMBERS)[number];

function Wheel({
  members,
  rotation,
}: {
  members: WheelMember[];
  rotation: number;
}) {
  const cx = 100;
  const cy = 100;
  const r = 90;

  if (members.length === 0) {
    return (
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full rounded-full bg-zinc-900 border border-zinc-700"
      >
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="#18181b"
          stroke="#3f3f46"
          strokeWidth="4"
        />
        <text
          x={cx}
          y={cy}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#71717a"
          fontSize="12"
        >
          No one selected
        </text>
      </svg>
    );
  }

  const segmentAngle = 360 / members.length;

  return (
    <svg
      viewBox="0 0 200 200"
      className="w-full h-full rounded-full bg-zinc-900 border border-zinc-700"
    >
      <g
        style={{
          transformBox: "fill-box",
          transformOrigin: "50% 50%",
          transform: `rotate(${rotation}deg)`,
          transition: "transform 0.9s cubic-bezier(0.22, 0.61, 0.36, 1)",
        }}
      >
        {members.map((m, i) => {
          const startAngle = i * segmentAngle;
          const endAngle = (i + 1) * segmentAngle;
          const midAngle = startAngle + segmentAngle / 2;

          const path = describeSlice(cx, cy, r, startAngle, endAngle);
          const labelPos = polarToCartesian(cx, cy, r * 0.6, midAngle);

          return (
            <g key={m.id}>
              <path
                d={path}
                fill={m.color}
                fillOpacity={0.9}
                stroke="#0f172a"
                strokeWidth="2"
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#0f172a"
                fontSize="16"
              >
                {m.icon}
              </text>
            </g>
          );
        })}
      </g>

      {/* center hub */}
      <circle cx={cx} cy={cy} r={20} fill="#0f172a" stroke="#e5e7eb" strokeWidth="3" />
    </svg>
  );
}

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleInDegrees: number
) {
  // 0° at top, clockwise
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

function describeSlice(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  return [
    `M ${cx} ${cy}`,
    `L ${start.x} ${start.y}`,
    `A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}