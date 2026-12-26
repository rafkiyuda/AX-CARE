"use client";
import { LEVEL_LABEL, type Level, type PartState } from "@/lib/plain";

const C: Record<Level, { s: string; f: string; t: string }> = {
  good: { s: "#2e9e63", f: "#e9f6ef", t: "#1f7a4a" },
  watch: { s: "#e08a1f", f: "#fdf1dc", t: "#8f5a00" },
  act: { s: "#d9302c", f: "#fde6e4", t: "#a81e1e" },
};

type Parts = Record<"source" | "window" | "optics" | "depth" | "cooling", PartState>;

function Callout({ x, y, p, to, side }: { x: number; y: number; p: PartState; to: [number, number]; side: "l" | "r" }) {
  const c = C[p.level];
  const w = 214;
  const ax = side === "l" ? x + w : x;
  const mid = side === "l" ? ax + 18 : ax - 18;
  return (
    <g>
      <path d={`M${ax} ${y + 37} H${mid} L${to[0]} ${to[1]}`} fill="none" stroke={c.s} strokeWidth={1.6} />
      <circle cx={to[0]} cy={to[1]} r={5} fill="#fff" stroke={c.s} strokeWidth={2.4} />
      <rect x={x} y={y} width={w} height={74} rx={10} fill="#fff" stroke={p.level === "good" ? "#dfe4eb" : c.s} strokeWidth={p.level === "good" ? 1 : 1.8} />
      <text x={x + 14} y={y + 22} className="md-n">
        {p.name}
      </text>
      <text x={x + 14} y={y + 45} className="md-v">
        {p.value}
      </text>
      <text x={x + 14} y={y + 62} className="md-l">
        {p.what}
      </text>
      <rect x={x + w - 70} y={y + 30} width={58} height={20} rx={10} fill={c.f} />
      <text x={x + w - 41} y={y + 44} textAnchor="middle" className="md-b" fill={c.t}>
        {LEVEL_LABEL[p.level]}
      </text>
    </g>
  );
}

/** Cut-away picture of one laser welding station with its five health signals. */
export function MachineDiagram({ parts }: { parts: Parts }) {
  const dirt = parts.window.level;
  const beam = parts.source.level === "good" ? "#ff8a3c" : parts.source.level === "watch" ? "#ffb27a" : "#f3c9a8";
  return (
    <svg className="machine" viewBox="0 0 860 430" role="img" aria-label="Picture of a laser welding station. Each label shows a live value.">
      <defs>
        <linearGradient id="cab" x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dde3ec" />
        </linearGradient>
        <linearGradient id="hd" x1="0" x2="1">
          <stop offset="0" stopColor="#e2453f" />
          <stop offset="1" stopColor="#a81e1e" />
        </linearGradient>
        <radialGradient id="gl">
          <stop offset="0" stopColor="#ffe6b0" />
          <stop offset="1" stopColor="#ffb14a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={0} y={384} width={860} height={2} fill="#dfe4eb" />
      {/* laser cabinet */}
      <ellipse cx={300} cy={386} rx={74} ry={7} fill="#1f2f4a" opacity={0.1} />
      <rect x={244} y={196} width={112} height={188} rx={8} fill="url(#cab)" stroke="#c4ccd8" />
      <rect x={244} y={196} width={112} height={16} rx={8} fill="#d9302c" />
      <rect x={258} y={226} width={84} height={42} rx={5} fill="#22344f" />
      <polyline points="264,254 278,246 290,250 304,238 318,243 336,234" fill="none" stroke="#7fd1a5" strokeWidth={2.4} />
      <text x={300} y={292} textAnchor="middle" className="md-c">
        LASER
      </text>
      <line x1={258} x2={342} y1={304} y2={304} stroke="#c4ccd8" />
      {/* cooling unit in the cabinet foot */}
      <circle cx={300} cy={344} r={25} fill="#e6f0fa" stroke="#8fb2d6" strokeWidth={2} />
      <g className="fan" style={{ transformOrigin: "300px 344px" }}>
        {[0, 120, 240].map((a) => (
          <path key={a} d="M300 344 C292 330 297 322 307 323 C310 332 306 339 300 344Z" fill="#4f83b8" transform={`rotate(${a} 300 344)`} />
        ))}
      </g>
      {/* fibre to the head */}
      <path d="M340 196 C340 96 372 60 430 60 C470 60 480 72 480 96" fill="none" stroke="#f0a03a" strokeWidth={7} strokeLinecap="round" />
      <path d="M340 196 C340 96 372 60 430 60 C470 60 480 72 480 96" fill="none" stroke="#fff3d9" strokeWidth={2} strokeLinecap="round" strokeDasharray="4 10" className="flow" />
      {/* gantry */}
      <rect x={556} y={118} width={18} height={266} rx={4} fill="#b9c3d1" />
      <rect x={518} y={128} width={48} height={16} rx={4} fill="#9aa7ba" />
      {/* weld head, cut open */}
      <rect x={446} y={96} width={68} height={128} rx={10} fill="url(#hd)" />
      <rect x={458} y={112} width={44} height={100} rx={6} fill="#fff6ea" />
      <polygon points="474,112 486,112 494,150 466,150" fill={beam} opacity={0.55} />
      <ellipse cx={480} cy={152} rx={20} ry={6} fill="#cfe3f7" stroke="#6c9bcb" strokeWidth={1.6} />
      <polygon points="464,155 496,155 489,196 471,196" fill={beam} opacity={0.55} />
      <rect x={456} y={196} width={48} height={8} rx={2} fill={dirt === "good" ? "#dbe9f7" : dirt === "watch" ? "#d9c08c" : "#a3854f"} stroke={C[dirt].s} strokeWidth={1.6} />
      {dirt !== "good" && [463, 471, 478, 486, 495].map((x, i) => <circle key={x} cx={x} cy={200 + (i % 2)} r={1.8} fill="#6b5327" />)}
      <polygon points="462,224 498,224 490,246 470,246" fill="#8a97ab" />
      {/* beam and weld */}
      <polygon points="474,246 486,246 482,318 478,318" fill={beam} className="beam" />
      <circle cx={480} cy={318} r={34} fill="url(#gl)" className="beam" />
      {/* parts being joined */}
      <rect x={404} y={318} width={152} height={16} rx={2} fill="#d99a5b" />
      <rect x={392} y={334} width={176} height={34} rx={3} fill="#9fb0c8" />
      <rect x={410} y={368} width={140} height={16} rx={2} fill="#5b6b86" />
      <path d="M472 318 H488 L483 349 Q480 354 477 349Z" fill="#c5261f" />
      <text x={480} y={410} textAnchor="middle" className="md-l">
        Battery module being welded
      </text>

      <Callout x={6} y={96} p={parts.source} to={[262, 212]} side="l" />
      <Callout x={6} y={292} p={parts.cooling} to={[277, 344]} side="l" />
      <Callout x={640} y={52} p={parts.optics} to={[499, 152]} side="r" />
      <Callout x={640} y={164} p={parts.window} to={[503, 200]} side="r" />
      <Callout x={640} y={282} p={parts.depth} to={[486, 342]} side="r" />
    </svg>
  );
}
