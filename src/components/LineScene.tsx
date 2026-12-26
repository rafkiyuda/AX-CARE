"use client";
import type { ReactNode } from "react";
import type { Station } from "@/lib/types";

/** Isometric picture of the welding line. Everything is drawn from the live station state. */
const U = 40;
const OX = 306;
const OY = 104;
const P = (x: number, y: number, z = 0): [number, number] => [OX + (x - y) * U, OY + ((x + y) * U) / 2 - z * U];
const pts = (a: [number, number][]) => a.map((p) => p.map((v) => +v.toFixed(1)).join(",")).join(" ");
const STEP = 2.62;

function Box({ x, y, z, w, d, h, top, left, right }: { x: number; y: number; z: number; w: number; d: number; h: number; top: string; left: string; right: string }) {
  return (
    <>
      <polygon points={pts([P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)])} fill={left} />
      <polygon points={pts([P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)])} fill={right} />
      <polygon points={pts([P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)])} fill={top} />
    </>
  );
}

const WHITE = { top: "#ffffff", left: "#eef1f6", right: "#cfd6e1" };
const REDC = { top: "#f07f80", left: "#d9302c", right: "#a81e1e" };
const NAVY = { top: "#4a5b76", left: "#2b3e56", right: "#1b2a3f" };
const STEEL = { top: "#b9c3d1", left: "#8a97ab", right: "#6c798e" };
const LAMP = { running: "#2e9e63", warning: "#f0a03a", critical: "#e2322b" };
const TILE = { running: "#eaf6ef", warning: "#fdf0d8", critical: "#fde3e1" };
const EDGE = { running: "#bfe3cd", warning: "#f0b45a", critical: "#e2322b" };

function onFace(x: number, y: number, z: number, w: number, h: number, fill: string) {
  return <polygon points={pts([P(x, y, z), P(x + w, y, z), P(x + w, y, z + h), P(x, y, z + h)])} fill={fill} />;
}

function Body({ x, s }: { x: number; s: Station["status"] }) {
  return (
    <>
      <Box x={x - 0.06} y={1.94} z={0} w={1.62} d={1.62} h={0.14} {...NAVY} />
      <Box x={x} y={2} z={0.14} w={1.5} d={1.5} h={1.5} {...WHITE} />
      <Box x={x - 0.04} y={1.96} z={1.64} w={1.58} d={1.58} h={0.16} {...REDC} />
      {onFace(x + 0.18, 3.5, 0.62, 0.78, 0.66, "#22344f")}
      {onFace(x + 0.26, 3.5, 0.7, 0.62, 0.24, s === "running" ? "#5fb98a" : LAMP[s])}
      {onFace(x + 1.08, 3.5, 0.32, 0.28, 1.0, "#d8dee8")}
    </>
  );
}

function Head({ x, s }: { x: number; s: Station["status"] }) {
  const [lx, ly] = P(x + 0.2, 2.2, 2.3);
  const [bx, by0] = P(x + 0.78, 4.75, 1.5);
  const [, by1] = P(x + 0.78, 4.75, 0.78);
  return (
    <>
      <Box x={x + 0.58} y={2.6} z={1.8} w={0.4} d={2.35} h={0.24} {...STEEL} />
      <Box x={x + 0.55} y={4.5} z={1.42} w={0.46} d={0.46} h={0.66} {...REDC} />
      <line x1={bx} y1={by0} x2={bx} y2={by1} stroke="#ff8a3c" strokeWidth={2.4} strokeLinecap="round" className="beam" />
      <circle cx={bx} cy={by1} r={5} fill="#ffd27a" className="beam" />
      {/* signal lamp */}
      <line x1={lx} y1={ly + 20} x2={lx} y2={ly + 6} stroke="#6c798e" strokeWidth={3} />
      <circle cx={lx} cy={ly} r={7} fill={LAMP[s]} stroke="#fff" strokeWidth={2} className={s === "critical" ? "lamp-crit" : undefined} />
    </>
  );
}

export function LineScene({ stations, selected, onSelect, tagOf }: { stations: Station[]; selected: string; onSelect: (id: string) => void; tagOf: (s: Station) => ReactNode }) {
  const xs = stations.map((_, i) => 0.7 + i * STEP);
  const L = 16.6;
  const note = P(1.85, 7.05, 0.1);
  return (
    <svg className="scene" viewBox="0 22 1000 598" role="group" aria-label="Picture of the welding line with six stations">
      <defs>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <polygon points={pts([P(-0.2, 0.6, -0.9), P(L + 0.6, 0.6, -0.9), P(L + 0.6, 8, -0.9), P(-0.2, 8, -0.9)])} fill="#8b1f22" opacity={0.16} filter="url(#soft)" />
      <Box x={0} y={0.8} z={-0.42} w={L} d={6.8} h={0.42} top="#f7f9fc" left="#c5261f" right="#8e1a1a" />
      <g stroke="#e4e9f1" strokeWidth={1}>
        {Array.from({ length: 15 }, (_, i) => {
          const a = P(i + 1.1, 0.8), b = P(i + 1.1, 7.6);
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
        })}
        {Array.from({ length: 6 }, (_, i) => {
          const a = P(0, i + 1.8), b = P(L, i + 1.8);
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
        })}
      </g>

      {/* floor tile under each station */}
      {stations.map((s, i) => (
        <polygon
          key={s.id}
          points={pts([P(xs[i] - 0.42, 1.55), P(xs[i] + 1.95, 1.55), P(xs[i] + 1.95, 5.62), P(xs[i] - 0.42, 5.62)])}
          fill={TILE[s.status]}
          stroke={selected === s.id ? "#1f2f4a" : EDGE[s.status]}
          strokeWidth={selected === s.id ? 2.5 : 1.2}
          strokeLinejoin="round"
        />
      ))}

      {/* data line from every station to the AX CARE box */}
      <g fill="none" stroke="#c5261f" strokeWidth={2} strokeDasharray="6 5" className="flow">
        {xs.map((x, i) => (
          <polyline key={i} points={pts([P(x + 0.78, 5.62), P(x + 0.78, 6.3), P(2.7, 6.3)])} />
        ))}
      </g>

      {stations.map((s, i) => (
        <Body key={s.id} x={xs[i]} s={s.status} />
      ))}

      {/* conveyor with battery modules */}
      <Box x={0.2} y={4.3} z={0.16} w={L - 0.4} d={0.92} h={0.26} top="#3b4b66" left="#2b3e56" right="#1b2a3f" />
      <clipPath id="belt">
        <polygon points={pts([P(0.2, 5.3, 0.2), P(0.2, 5.3, 1), P(0.2, 4.2, 1), P(L - 0.2, 4.2, 1), P(L - 0.2, 4.2, 0.2), P(L - 0.2, 5.3, 0.2)])} />
      </clipPath>
      <g clipPath="url(#belt)">
        <g className="modules" style={{ ["--dx" as string]: `${STEP * U}px`, ["--dy" as string]: `${(STEP * U) / 2}px` }}>
          {Array.from({ length: 8 }, (_, i) => (
            <Box key={i} x={-2.35 + i * STEP} y={4.42} z={0.42} w={1.0} d={0.66} h={0.3} top="#dfe6f0" left="#9fb0c8" right="#7487a3" />
          ))}
        </g>
      </g>

      {stations.map((s, i) => (
        <Head key={s.id} x={xs[i]} s={s.status} />
      ))}

      {/* AX CARE box, stays inside the plant */}
      <Box x={1.0} y={5.86} z={0} w={1.7} d={1.3} h={0.12} {...REDC} />
      <Box x={1.1} y={5.95} z={0.12} w={1.5} d={1.1} h={0.95} {...NAVY} />
      <Box x={1.04} y={5.89} z={1.07} w={1.62} d={1.22} h={0.13} {...REDC} />
      {onFace(1.32, 7.05, 0.42, 0.42, 0.32, "#e2322b")}
      {onFace(1.95, 7.05, 0.66, 0.46, 0.06, "#8fa3bf")}
      {onFace(1.95, 7.05, 0.5, 0.46, 0.06, "#8fa3bf")}
      {onFace(1.95, 7.05, 0.34, 0.3, 0.06, "#5fd38d")}
      <g>
        <path d={`M${note[0]} ${note[1]} V452`} stroke="#1f2f4a" strokeWidth={1.4} fill="none" />
        <circle cx={note[0]} cy={note[1]} r={4} fill="#fff" stroke="#1f2f4a" strokeWidth={2} />
        <text x={14} y={474} className="scene-t">
          AX CARE box
        </text>
        <text x={14} y={494} className="scene-s">
          Reads every station.
        </text>
        <text x={14} y={512} className="scene-s">
          Data stays in the plant.
        </text>
      </g>

      {/* labels and hit areas on top */}
      {stations.map((s, i) => {
        const [tx, ty] = P(xs[i] + 0.75, 2.75, 2.62);
        const on = selected === s.id;
        return (
          <g
            key={s.id}
            className={`tag ${on ? "on" : ""} ${s.status}`}
            role="button"
            tabIndex={0}
            aria-pressed={on}
            aria-label={`${s.id}, ${s.status}`}
            onClick={() => onSelect(s.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(s.id);
              }
            }}
          >
            <polygon points={pts([P(xs[i] - 0.42, 1.55, 2), P(xs[i] + 1.95, 1.55, 2), P(xs[i] + 1.95, 5.62, 0), P(xs[i] - 0.42, 5.62, 0)])} fill="transparent" />
            <g transform={`translate(${tx} ${ty - 34})`}>
              <path d="M-5 14 L0 21 L5 14 Z" className="tag-bg" />
              <rect x={-47} y={-18} width={94} height={33} rx={8} className="tag-bg" />
              <circle cx={-34} cy={-1.5} r={5} fill={LAMP[s.status]} />
              <text x={-24} y={3} className="tag-t">
                {tagOf(s)}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
