'use client';

import { useRef, useState } from 'react';

// Represents a club member
type Member = { id: string; name: string };
// Determines if wheel names are from club members or custom input
type Mode = 'members' | 'custom';

// Constants for wheel dimensions and colors
const SLICE_COLORS = ['#8f2c2c', '#1f4d5c', '#855a18'];
const WHEEL_WIDTH = 300;
const WHEEL_HEIGHT = 300;
const CX = WHEEL_WIDTH / 2;
const CY = WHEEL_HEIGHT / 2;
const BORDER_WIDTH = 1;
const R = WHEEL_WIDTH / 2 - BORDER_WIDTH;
const AXIS_R = Math.max(R * 0.1, 1);
const SPIN_MS = 8000;
const POINTER_AT = 90; // 3 oclock, measured clockwise from 12


// SVG Path for a slice of the wheel
function slicePath(startDeg: number, endDeg: number) {
  //Convert to radians and shift to 3 oclock
  const a1 = ((startDeg - 90) * Math.PI) / 180;
  const a2 = ((endDeg - 90) * Math.PI) / 180;
  const x1 = CX + R * Math.cos(a1), y1 = CY + R * Math.sin(a1);
  const x2 = CX + R * Math.cos(a2), y2 = CY + R * Math.sin(a2);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${CX} ${CY} L ${x1} ${y1} A ${R} ${R} 0 ${large} 1 ${x2} ${y2} Z`;

}

// Calculates the angle of each slice based on # of entries
function sliceAngle(count: number) {
  return 360 / count;
}

// Returns a color for a slice based on its index and total number of slices
function colorFor(i: number, n: number) {
  const c = SLICE_COLORS[i % SLICE_COLORS.length];
  // keep the last slice from matching the first
  return i === n - 1 && c === SLICE_COLORS[0] ? SLICE_COLORS[1] : c;
}

export default function Wheel({ members }: { members: Member[] }) {
  //Sets default mode to club members on wheel entrance TODO: switch default
  const [mode, setMode] = useState<'members' | 'custom'>('custom');
  //Sets default selected members to all members on wheel entrance
  const [selected, setSelected] = useState<string[]>(() => members.map((m) => m.id));
  const [customText, setCustomText] = useState('');

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const pendingWinner = useRef<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // compute entries to be displayed on wheel based on current mode
  const entries = mode === 'members' ?
  members.filter((m) => selected.includes(m.id)).map((m) => m.name) :
    customText.split('\n').map((s) => s.trim()).filter(Boolean);
  

 // Compute # of entries and angle of each slice 
  const n = entries.length;

  // Spin the wheel and pick a winner
  function spin() {
    // Prevent spinning if already spinning or less than 2 entries
    if (spinning || n < 2) return;

    const segSize = sliceAngle(n);

    // Randomly selects a location on the wheel to land on, 
    // then calculates the index of the winner based on that location
    const pick = Math.random() * 360;
    const idx = Math.floor(pick / segSize);
    pendingWinner.current = entries[idx];

    // Calculate the rotation needed to land on the selected index
    const extraTurns = 8; // number of full rotations before landing
    const rotationDelta = (POINTER_AT - pick - rotation) % 360;

    setWinner(null);
    setSpinning(true);
    setRotation(rotation + 360 * extraTurns + rotationDelta);

    // Settle after the spin duration
    timerRef.current = setTimeout(settle, SPIN_MS);
  }
  
  // Called when the wheel has finished spinning to finalize the winner
  function settle() {
    if (timerRef.current == null) return;

    clearTimeout(timerRef.current);
    timerRef.current = null;
    setSpinning(false);
    setWinner(pendingWinner.current);
  }

  return (
    <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-14">
      {/* Wheel */}
      <div className="flex shrink-0 flex-col items-center gap-6">
        <div className="relative">
          {/* Pointer */}
          <Pointer />

          {/* WheelFace */}
          <WheelSVG entries={entries} rotation={rotation} onSettled={settle} />
        </div>
      
        {/* Spin Button */}
        <SpinButton onClick={spin} n={n} spinning={spinning} />

        {/* Winner Display */}
        <WinnerDisplay winner={winner} n={n} mode={mode} />
      </div>

      {/* Controls */}
      <div className="min-w-0 flex-1">
        {/* Title & Entry Count */}
        <div className="mb-5 flex items-center justify-between border-b border-hairline pb-2.5">
          <h2 className="text-[15px] font-extrabold uppercase tracking-[.18em] text-bone">
            On the Wheel
          </h2>
          <span className="font-mono text-[10px] uppercase tracking-[.12em] text-muted">
            {n} {n === 1 ? 'entry' : 'entries'}
          </span>
      </div>

        {/*TODO: Mode Toggle, uncomment when club names is implemented*/}
        {/* <div className="mb-6 flex gap-1.5">
          {(['members', 'custom'] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setWinner(null); }}
              className={`rounded-[3px] border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[.12em] transition-colors ${
                mode === m
                  ? 'border-border bg-surface-raised text-bone'
                  : 'border-hairline text-muted hover:text-bone-dim'
              }`}
            >
              {m === 'members' ? 'The Club' : 'Custom Names'}
            </button>
          ))}
        </div> */}

        {/* TODO: Mode-Specific Controls, implement club names */}
        {/* {mode === 'members' ? (
        ) : ( // Custom Names Mode
          <CustomNames customText={customText} setCustomText={setCustomText} />
        )} */}
        <CustomNames spinning={spinning} customText={customText} setCustomText={setCustomText} />
      </div>
    </div>
  );
}

// SVG representation of the wheel, with slices and labels
function WheelSVG({ entries, rotation, onSettled }: 
  { entries: string[]; rotation: number; onSettled: () => void; }) {
    const n = entries.length;

  return (
    <div
      onTransitionEnd={onSettled}
      style={{
        transform: `rotate(${rotation}deg)`,
        transition: `transform ${SPIN_MS}ms cubic-bezier(0.16, 1, 0.3, 1)`,
      }}
    >
      <svg viewBox="0 0 300 300"
          className="h-[300px] w-[300px] sm:h-[360px] sm:w-[360px]">
        {/* Wheel border */}
        <circle
          cx={CX}
          cy={CY}
          r={R + BORDER_WIDTH}
          fill="var(--color-ground)"
          stroke="var(--color-border)"
          strokeWidth={BORDER_WIDTH}
        />
        {/* Wheel interior (Empty if n < 2) */}
        {n < 2 ? (
          <EmptyWheel />
        ) : ( // Render slices if n >= 2
          entries.map((name, i) => (
            <Slice key={i} text={name} index={i} total={n} />
          ))
        )}
        {/* Wheel center */}
        <circle
          cx={CX}
          cy={CY}
          r={AXIS_R}
          fill="var(--color-surface-raised)"
          stroke="var(--color-border)"
          strokeWidth={BORDER_WIDTH}
        />
      </svg>
    </div>
    );
}

// Represents a slice of the wheel with its label
function Slice({ text, index, total } : 
  { text: string; index: number; total: number }) {
  const seg = sliceAngle(total);
  const start = index * seg;
  const mid = start + seg / 2;
  
  return (
    <g>
      {/* Slice background */}
      <path 
        d={slicePath(start, start + seg)}
        fill={colorFor(index, total)}
        />
      {/* Slice label */}
      <text
        x = {CX + R * 0.9}
        y = {CY}
        transform={`rotate(${mid - 90} ${CX} ${CY})`}
        textAnchor="end"
        dominantBaseline="middle"
        fill="var(--color-bone)"
        fontWeight="bold"
       >
        {text}
       </text>
    </g>
  );

}

//Transparent triangle pointer at the right side of the wheel
function Pointer() {
  return (
    <svg
      width="20"
      height="22"
      viewBox="0 0 20 22"
      className="absolute right-0 top-1/2 z-10 translate-x-1 -translate-y-1/2"
    >
      <polygon
        points="19,1 19,21 1.5,11"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// Empty wheel interior
function EmptyWheel() {
  return (
      <circle cx={CX} cy={CY} r={R} fill="var(--color-surface)" />
  );
}

// Custom names input area in custom mode
function CustomNames({ spinning, customText, setCustomText }: 
  { spinning: boolean; customText: string; setCustomText: (text: string) => void; }) { 
    return (<label className="grid gap-[7px]">
            <span className="font-mono text-[10px] uppercase tracking-[.12em] text-muted">
              One name per line
            </span>
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              readOnly={spinning}
              rows={10}
              placeholder={'Tyler\nSanjay\nNate\nJacob\nCaleb'}
              className="resize-y rounded-[3px] border border-hairline bg-surface px-[13px] py-[11px] font-mono text-[13px] leading-[1.7] text-bone outline-none placeholder:text-faint focus:border-border"
            />
      </label>
    );
  }

//TODO: Club names selection area in members mode
// function ClubNames({ members, picked, onToggle, setSelected }:
//   { members: Member[]; picked: string[]; onToggle: (id: string) => void; }) {
//     return (
//       <div>
//             <ul>
//               {members.map((m) => {
//                 const on = selected.includes(m.id);
//                 return (
//                   <li key={m.id} className="border-b border-hairline-soft">
//                     <label className="flex cursor-pointer items-center gap-3 py-3">
//                       <input
//                         type="checkbox"
//                         checked={on}
//                         onChange={() =>
//                           setSelected((prev) =>
//                             on ? prev.filter((id) => id !== m.id) : [...prev, m.id]
//                           )
//                         }
//                         className="h-4 w-4 accent-[var(--color-accent)]"
//                       />
//                       <span className={`text-[15px] font-bold ${on ? 'text-bone' : 'text-faint'}`}>
//                         {m.name}
//                       </span>
//                     </label>
//                   </li>
//                 );
//               })}
//             </ul>
//             <div className="mt-4 flex gap-4">
//               <button
//                 onClick={() => setSelected(members.map((m) => m.id))}
//                 className="font-mono text-[10px] uppercase tracking-[.12em] text-muted hover:text-bone"
//               >
//                 Select all
//               </button>
//               <button
//                 onClick={() => setSelected([])}
//                 className="font-mono text-[10px] uppercase tracking-[.12em] text-muted hover:text-bone"
//               >
//                 Clear
//               </button>
//             </div>
//           </div>
//     );

// Spin button
function SpinButton({ onClick, n, spinning }:
  { onClick: () => void; n: number; spinning: boolean; }) {
    return (
      <button
          onClick={onClick}
          disabled={spinning || n < 2}
          className="rounded-[3px] bg-accent px-8 py-3 
          font-mono text-[11px] font-bold uppercase 
          tracking-[.16em] text-accent-ink transition-colors 
          hover:bg-accent-hover disabled:cursor-not-allowed 
          disabled:bg-surface-raised disabled:text-faint z-20"
        >
          {spinning ? 'Spinning…' : 'Spin'}
        </button>
    );
  
}

// Displays the winner or a message if there are not enough entries
function WinnerDisplay({ winner, mode, n}: 
  { winner: string | null; mode: string, n: number }) {
  return (
    <div className="h-16 text-center">
      {winner && (
        <>
          <div className="font-mono text-[10px] uppercase tracking-[.14em] text-muted">
            {mode === 'members' ? "You're up" : 'Winner'}
          </div>
          <div className="mt-1.5 text-[28px] font-extrabold leading-none tracking-[-.01em] text-bone">
            {winner}
          </div>
        </>
      )}
      {!winner && n < 2 && (
        <p className="pt-5 text-[13px] text-faint">Add at least two names to spin.</p>
      )}
    </div>
  );
}


