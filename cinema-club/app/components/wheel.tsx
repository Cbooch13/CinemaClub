import React, { useMemo, useRef, useState } from "react";

type MemberId = "tyler" | "sanjay" | "nate" | "jacob" | "caleb";

const MEMBERS: { id: MemberId; name: string; icon: string }[] = [
  { id: "tyler", name: "Tyler", icon: "💀" },
  { id: "sanjay", name: "Sanjay", icon: "🌸" },
  { id: "nate", name: "Nate", icon: "🏈" },
  { id: "jacob", name: "Jacob", icon: "🧑🏼" },
  { id: "caleb", name: "Caleb", icon: "🧩" },
];

const COLORS = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#22c55e",
  "#14b8a6",
  "#06b6d4",
  "#3b82f6",
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#f43f5e",
] as const;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function positiveMod(n: number, m: number) {
  return ((n % m) + m) % m;
}

export function Wheel(): JSX.Element {
  const [enabled, setEnabled] = useState<Set<MemberId>>(
    () => new Set(MEMBERS.map((m) => m.id))
  );

  const selected = useMemo(
    () => MEMBERS.filter((m) => enabled.has(m.id)),
    [enabled]
  );

  const [rotation, setRotation] = useState<number>(0); // degrees, accumulative
  const [spinning, setSpinning] = useState<boolean>(false);
  const [winner, setWinner] = useState<(typeof MEMBERS)[number] | null>(null);

  const pendingWinnerIdRef = useRef<MemberId | null>(null);

  const segAngle = selected.length > 0 ? 360 / selected.length : 0;

  const spinTransition = spinning
  ? "transform 3.2s cubic-bezier(0.1, 0.9, 0.2, 1)"
  : "none";

  const labelRadius = 135; // tweak: how far from center labels sit


  const wheelBackground = useMemo(() => {
    if (selected.length === 0) return "conic-gradient(from -90deg, #111, #111)";
    const stops = selected.map((_, i) => {
      const a0 = i * segAngle;
      const a1 = (i + 1) * segAngle;
      const c = COLORS[i % COLORS.length];
      return `${c} ${a0}deg ${a1}deg`;
    });
    return `conic-gradient(from -90deg, ${stops.join(", ")})`;
  }, [selected, segAngle]);

  const toggleMember = (id: MemberId) => {
    if (spinning) return;

    setWinner(null);
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const spin = () => {
    if (spinning || selected.length === 0) return;

    setWinner(null);
    setSpinning(true);

    const n = selected.length;
    const seg = 360 / n;

    // Pick winner
    const chosenIndex = Math.floor(Math.random() * n);
    const chosen = selected[chosenIndex];

    // Land safely inside that segment (avoid borders)
    const padding = seg * 0.12;
    const within = padding + Math.random() * (seg - 2 * padding);
    const angleWithinWheel = chosenIndex * seg + within;

    // We want the top pointer (12 o'clock) to point into chosen segment:
    // rotationMod should be (360 - angleWithinWheel) % 360
    const rotModTarget = positiveMod(360 - angleWithinWheel, 360);

    const currentMod = positiveMod(rotation, 360);
    const deltaToTargetMod = positiveMod(rotModTarget - currentMod, 360);

    const fullSpins = 5 + Math.floor(Math.random() * 3); // 5–7 spins
    const target = rotation + fullSpins * 360 + deltaToTargetMod;

    pendingWinnerIdRef.current = chosen.id;
    setRotation(target);
  };

  const onTransitionEnd = () => {
    if (!spinning) return;

    setSpinning(false);

    if (selected.length === 0) {
      setWinner(null);
      pendingWinnerIdRef.current = null;
      return;
    }

    // Robustly compute which segment is under the pointer from final rotation
    const n = selected.length;
    const seg = 360 / n;
    const rotMod = positiveMod(rotation, 360);

    // Pointer is fixed at top; wheel is rotated by rotMod.
    // Convert pointer angle into wheel-local angle:
    const pointerAngleInWheel = positiveMod(360 - rotMod, 360);
    const idx = clamp(Math.floor(pointerAngleInWheel / seg), 0, n - 1);

    setWinner(selected[idx]);
    pendingWinnerIdRef.current = null;
  };

  return (
    <div
      style={{
        display: "grid",
        gap: 16,
        gridTemplateColumns: "340px 1fr",
        alignItems: "start",
      }}
    >
      {/* Controls */}
      <div style={{ padding: 16, border: "1px solid #e5e7eb", borderRadius: 12 }}>
        <h2 style={{ margin: 0, marginBottom: 12, fontSize: 18 }}>Wheel Entries</h2>

        <div style={{ display: "grid", gap: 10 }}>
          {MEMBERS.map((m) => {
            const checked = enabled.has(m.id);
            return (
              <label
                key={m.id}
                style={{
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  opacity: spinning ? 0.7 : 1,
                  cursor: spinning ? "not-allowed" : "pointer",
                  userSelect: "none",
                }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={spinning}
                  onChange={() => toggleMember(m.id)}
                />
                <span style={{ fontSize: 18 }}>{m.icon}</span>
                <span>{m.name}</span>
              </label>
            );
          })}
        </div>

        <button
          onClick={spin}
          disabled={spinning || selected.length === 0}
          style={{
            marginTop: 14,
            width: "100%",
            padding: "10px 12px",
            borderRadius: 10,
            border: "1px solid #111827",
            background: spinning || selected.length === 0 ? "#e5e7eb" : "#111827",
            color: spinning || selected.length === 0 ? "#6b7280" : "white",
            cursor: spinning || selected.length === 0 ? "not-allowed" : "pointer",
            fontWeight: 700,
          }}
        >
          {spinning ? "Spinning..." : "Spin"}
        </button>

        <div style={{ marginTop: 12, minHeight: 22 }}>
          {winner ? (
            <div style={{ fontSize: 16 }}>
              <strong>Winner:</strong> {winner.icon} {winner.name}
            </div>
          ) : (
            <div style={{ color: "#6b7280" }}>
              {selected.length === 0 ? "Select at least one member." : " "}
            </div>
          )}
        </div>
      </div>

      {/* Wheel */}
      <div style={{ display: "grid", justifyItems: "center", gap: 12 }}>
        <div style={{ position: "relative", width: 380, height: 380 }}>
          {/* Pointer */}
          <div
            style={{
              position: "absolute",
              top: -6,
              left: "50%",
              transform: "translateX(-50%)",
              width: 0,
              height: 0,
              borderLeft: "14px solid transparent",
              borderRight: "14px solid transparent",
              borderTop: "28px solid #111827",
              zIndex: 3,
            }}
          />

          {/* Wheel */}
          <div
            onTransitionEnd={onTransitionEnd}
            style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                background: wheelBackground,
                border: "10px solid #111827",
                boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
                transform: `rotate(${rotation}deg)`,
                transition: spinTransition,
                position: "relative",
                overflow: "hidden",
            }}
            aria-label="Spinner wheel"
            >
            {/* Labels */}
            {selected.map((m, i) => {
            const mid = (i + 0.5) * segAngle - 90; // align with your gradient start
            const startOffset = 14;               // how far from exact center to start
            const maxRayLength = 150;             // optional: keeps labels from going too far

            return (
                <div
                key={m.id}
                style={{
                    position: "absolute",
                    left: "50%",
                    top: "50%",
                    transform: `rotate(${mid}deg) translateX(${startOffset}px)`,
                    transformOrigin: "0 50%",
                    zIndex: 2,

                    // “radial text” look
                    whiteSpace: "nowrap",
                    fontWeight: 800,
                    fontSize: 16,
                    color: "white",
                    textShadow: "0 2px 8px rgba(0,0,0,0.7)",
                    pointerEvents: "none",

                    // optional: keep it from stretching too long
                    maxWidth: maxRayLength,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                }}
                >
                {m.icon} {m.name}
                </div>
            );
            })}

            </div>


          {/* Center cap */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              width: 70,
              height: 70,
              borderRadius: "50%",
              background: "#111827",
              border: "8px solid white",
              zIndex: 4,
              display: "grid",
              placeItems: "center",
              color: "white",
              fontWeight: 800,
              letterSpacing: 0.5,
            }}
            title={pendingWinnerIdRef.current ? `Target: ${pendingWinnerIdRef.current}` : "Spin"}
          >
            SPIN
          </div>
        </div>

        <div style={{ color: "#6b7280" }}>{selected.length} selected</div>
      </div>
    </div>
  );
}
