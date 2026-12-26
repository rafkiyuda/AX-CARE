"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { RESPONSE_TIME, hasTier } from "@/lib/config";
import { t } from "@/lib/i18n";
import { alertHeadline, alertWhy, partStates, stationStory, topAlert, windowLife } from "@/lib/plain";
import { fmtDay, fmtTime, openAlerts, siteToday, startScenario } from "@/lib/sim";
import { act, useSim } from "@/lib/store";
import type { Station } from "@/lib/types";
import { Icon } from "@/components/icons";
import { LineScene } from "@/components/LineScene";
import { Card, LevelBadge, Lock, Progress, Sparkline, Stat, StatusBadge, Tip } from "@/components/ui";

const RANK = { running: 0, warning: 1, critical: 2 };

function nextService(st: Station, now: number, hoursWarn: number) {
  const days = Math.max(0, (hoursWarn - st.laserHours) / 20);
  return fmtDay(now + days * 86_400_000);
}

/** One sentence that answers "is my line OK?" and one button for the next step. */
function Hero() {
  const sim = useSim();
  const care = hasTier(sim.tier, "CARE+");
  const alert = care ? topAlert(sim) : undefined;
  const bad = sim.stations.filter((s) => s.status !== "running");
  const level = alert ? (alert.severity === "critical" ? "act" : "watch") : bad.length ? "watch" : "good";
  return (
    <section className={`hero hero-${level}`}>
      <span className="hero-i">
        <Icon name={level === "good" ? "check" : "alert"} size={26} />
      </span>
      <div style={{ flex: 1, minWidth: 260 }}>
        <h2>{alert ? `${alert.stationId}: ${alertHeadline(alert).toLowerCase()}` : bad.length ? `${bad.map((s) => s.id).join(", ")} ${bad.length > 1 ? "need" : "needs"} a look` : "Your line is running normally"}</h2>
        <p>{alert ? `${alertWhy(alert)}${alert.autoActions.length ? " AX CARE has already started to help." : ""}` : bad.length ? "Open the station to see which signal is close to its limit." : `All ${sim.stations.length} stations are inside their limits. AX CARE keeps checking every second.`}</p>
      </div>
      {alert ? (
        <Link href={`/alerts?id=${alert.id}`} className="btn btn-primary btn-lg">
          See what to do <Icon name="arrow" size={16} />
        </Link>
      ) : bad.length ? (
        <Link href={`/station/${bad[0].id}`} className="btn btn-primary btn-lg">
          Open {bad[0].id} <Icon name="arrow" size={16} />
        </Link>
      ) : (
        !sim.scenario && (
          <button className="btn btn-lg" onClick={() => act((s) => startScenario(s, "S1"))}>
            <Icon name="play" size={15} /> Demo: show me a problem
          </button>
        )
      )}
    </section>
  );
}

function StationPanel({ st }: { st: Station }) {
  const sim = useSim();
  const care = hasTier(sim.tier, "CARE+");
  const story = stationStory(sim, st);
  const parts = partStates(sim, st);
  return (
    <aside className="scene-side">
      <div className="row">
        <h2 style={{ flex: 1, fontSize: 20 }}>{st.id}</h2>
        <StatusBadge s={st.status} />
      </div>
      <div className="small muted">
        {st.joint} joint · {st.laser}
      </div>
      <div className="story">
        <b>{story.title}</b>
        <p>{story.body}</p>
      </div>
      <dl className="facts">
        {(["source", "window", "depth"] as const).map((k) => (
          <div key={k}>
            <dt>{parts[k].name}</dt>
            <dd>
              {parts[k].value} <LevelBadge l={parts[k].level} />
            </dd>
          </div>
        ))}
        <div>
          <dt>Window life left</dt>
          <dd>{care ? windowLife(st) : <Lock need="CARE+" />}</dd>
        </div>
        <div>
          <dt>{t(sim.lang, "Next service")}</dt>
          <dd>{nextService(st, sim.now, sim.thresholds.hoursWarn)}</dd>
        </div>
      </dl>
      <Link href={`/station/${st.id}`} className="btn btn-primary btn-block">
        Open {st.id} <Icon name="arrow" size={16} />
      </Link>
    </aside>
  );
}

function FollowUp() {
  const sim = useSim();
  const care = hasTier(sim.tier, "CARE");
  const carePlus = hasTier(sim.tier, "CARE+");
  const quality = hasTier(sim.tier, "QUALITY+");
  const alerts = openAlerts(sim);
  const wo = sim.workOrders.filter((w) => !w.closed).length;
  const parts = sim.consumables.filter((c) => c.order.status === "ordered").length;
  const items = [
    { href: "/alerts", icon: "bell" as const, title: "Alerts to review", n: alerts.length, note: `${alerts.filter((a) => a.severity === "critical").length} critical`, ok: carePlus, need: "CARE+" },
    { href: "/service", icon: "wrench" as const, title: "Open work orders", n: wo, note: `${parts} part${parts === 1 ? "" : "s"} on the way`, ok: care, need: "CARE" },
    { href: "/quality", icon: "shield" as const, title: "Welds to re-inspect", n: sim.checkQueue.length, note: "marked CHECK today", ok: quality, need: "QUALITY+" },
  ];
  return (
    <div className="grid g3">
      {items.map((x) => (
        <Link key={x.href} href={x.href} className="card follow">
          <span className="follow-i">
            <Icon name={x.icon} />
          </span>
          <span style={{ flex: 1 }}>
            <span className="muted">{x.title}</span>
            {x.ok ? <b className="num">{x.n.toLocaleString("en-US")}</b> : <Lock need={x.need} />}
            <small>{x.ok ? x.note : "See it with an upgrade"}</small>
          </span>
          <Icon name="arrow" size={16} />
        </Link>
      ))}
    </div>
  );
}

function StationRow({ st }: { st: Station }) {
  const sim = useSim();
  const router = useRouter();
  const care = hasTier(sim.tier, "CARE+");
  const pgmHot = st.current.pgm >= sim.thresholds.pgmWarn;
  return (
    <tr className="click" onClick={() => router.push(`/station/${st.id}`)}>
      <td>
        <Link href={`/station/${st.id}`} className="st-name" onClick={(e) => e.stopPropagation()}>
          {st.id}
        </Link>
        <div className="tiny muted">
          {st.joint} · {st.laser}
        </div>
      </td>
      <td>
        <StatusBadge s={st.status} />
      </td>
      <td>
        <div className="meter">
          <b>{st.health}%</b>
          <Progress pct={st.health} good />
        </div>
      </td>
      <td>
        <div className="meter">
          <b style={{ color: pgmHot ? "var(--red)" : undefined }}>{Math.round(st.current.pgm)}%</b>
          <Progress pct={st.current.pgm} warn={sim.thresholds.pgmWarn} crit={sim.thresholds.pgmCrit} />
        </div>
      </td>
      <td className="num">{st.current.power.toFixed(1)}%</td>
      <td className="num">
        {care ? (
          <>
            <b>{Math.round(st.anomaly)}</b> <span className="tiny muted">{st.anomaly > 40 ? st.driver : "normal"}</span>
          </>
        ) : (
          <Lock need="CARE+" />
        )}
      </td>
      <td>
        <Sparkline data={st.recent.map((w) => w.depthMm)} lo={1.15} hi={1.3} width={120} height={30} />
      </td>
      <td className="num">{nextService(st, sim.now, sim.thresholds.hoursWarn)}</td>
    </tr>
  );
}

export default function Overview() {
  const sim = useSim();
  const L = (s: string) => t(sim.lang, s);
  const [picked, setPicked] = useState<string | null>(null);
  const today = siteToday(sim);
  const uptime = sim.uptime30.reduce((s, d) => s + d.pct, 0) / sim.uptime30.length;
  const care = hasTier(sim.tier, "CARE+");
  const open = openAlerts(sim);
  const siteAnom = sim.stations.reduce((s, x) => s + x.anomaly, 0) / sim.stations.length;
  // Until the visitor picks one, show the station that needs the most attention (or the one in the scenario).
  const worst = [...sim.stations].sort((a, b) => RANK[b.status] - RANK[a.status] || b.anomaly - a.anomaly)[0];
  const auto = worst.status !== "running" ? worst.id : (sim.scenario?.stationId ?? "WELD-03");
  const sel = sim.stations.find((s) => s.id === (picked ?? auto))!;
  const hours = [...sim.hours.values()].sort((a, b) => a.hour - b.hour).map((h) => ({ hour: fmtTime(h.hour), welds: h.n }));
  const yields = sim.stations.map((s) => ({ id: s.id, y: s.today.n ? (s.today.ok / s.today.n) * 100 : 100 })).sort((a, b) => a.y - b.y);
  const yMin = Math.floor(Math.min(...yields.map((y) => y.y)) - 0.5);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{L("Overview")}</h1>
          <div className="sub">Six laser welding stations that build battery modules, checked every second.</div>
        </div>
      </div>

      <Hero />

      <section className="card scene-card">
        <div className="scene-main">
          <div className="scene-h">
            <div>
              <h2>{L("Your line, live")}</h2>
              <div className="small muted">Click a station for details.</div>
            </div>
            <div className="legend">
              <span>
                <i className="dot running" /> Running
              </span>
              <span>
                <i className="dot warning" /> Watch
              </span>
              <span>
                <i className="dot critical still" /> Act now
              </span>
            </div>
          </div>
          <LineScene stations={sim.stations} selected={sel.id} onSelect={setPicked} tagOf={(s) => s.id} />
        </div>
        <StationPanel st={sel} />
      </section>

      <div className="stats">
        <Stat label={L("Line uptime (30 d)")} value={uptime.toFixed(1)} unit="%" foot="Target 98%" hot tip={"Mean of daily uptime over the last 30 days\n= Σ daily uptime % / 30"} />
        <Stat label={L("Stations online")} value={sim.stations.length} unit={`/ ${sim.stations.length}`} foot="All stations reporting" />
        <Stat label={L("Good welds today")} value={today.okPct.toFixed(2)} unit="%" foot={`${today.n.toLocaleString("en-US")} welds · ${today.check} to check · ${today.ng} failed`} tip={"OK welds / all welds today\nOK = quality score ≥ 85"} />
        <Stat label={L("Open alerts")} value={care ? open.length : <Lock need="CARE+" />} foot={care ? `AXBIS help: ${RESPONSE_TIME[sim.tier].split(" · ")[0]}` : "Problems found before they stop the line"} />
      </div>

      <h2 className="sec">{L("Needs follow-up")}</h2>
      <FollowUp />

      <Card
        className="mt flush"
        title={L("All stations")}
        right={
          care ? (
            <Tip text={"Mean of the station anomaly scores (0–100)\nnormal is below 40"}>
              <span className="small muted">
                <span className="formula">{L("Site anomaly index")}</span> <b className="num">{Math.round(siteAnom)}</b> (normal below 40)
              </span>
            </Tip>
          ) : undefined
        }
      >
        <div className="table-wrap">
          <table className="t big">
            <thead>
              <tr>
                <th>{L("Station")}</th>
                <th>{L("Status")}</th>
                <th>{L("Health")}</th>
                <th>Window dirt</th>
                <th>Laser power</th>
                <th>Anomaly score</th>
                <th>Depth, last 50 welds</th>
                <th>{L("Next service")}</th>
              </tr>
            </thead>
            <tbody>
              {sim.stations.map((st) => (
                <StationRow key={st.id} st={st} />
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <h2 className="sec">{L("Trends")}</h2>
      <div className="grid g3">
        <Card title={L("Uptime by day, last 30 days")}>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={sim.uptime30} margin={{ left: -18, right: 8, top: 6 }}>
              <CartesianGrid vertical={false} stroke="#eef1f4" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} interval={6} tickLine={false} axisLine={false} />
              <YAxis domain={[95, 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `${v}%`} />
              <ReferenceLine y={98} stroke="var(--red)" strokeDasharray="4 3" />
              <Bar dataKey="pct" name="Uptime" isAnimationActive={false} radius={[3, 3, 0, 0]}>
                {sim.uptime30.map((d, i) => (
                  <Cell key={i} fill={d.pct < 98 ? "var(--red-2)" : "var(--navy)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="tiny muted">Red line: 98% target. Red bars: days below it.</div>
        </Card>
        <Card title={L("Welds per hour today")}>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={hours} margin={{ left: -10, right: 8, top: 6 }}>
              <CartesianGrid vertical={false} stroke="#eef1f4" />
              <XAxis dataKey="hour" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip />
              <Bar dataKey="welds" name="Welds" fill="var(--navy)" isAnimationActive={false} radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="tiny muted">The current hour is still filling.</div>
        </Card>
        <Card title={L("Yield by station today")}>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={yields} layout="vertical" margin={{ left: 4, right: 34, top: 6 }}>
              <CartesianGrid horizontal={false} stroke="#eef1f4" />
              <XAxis type="number" domain={[Math.min(yMin, 98), 100]} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis type="category" dataKey="id" tick={{ fontSize: 11 }} width={64} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => `${v.toFixed(2)}%`} />
              <Bar dataKey="y" name="Good welds" isAnimationActive={false} radius={[0, 3, 3, 0]} label={{ position: "right", fontSize: 11, fill: "var(--ink-2)", formatter: (v: number) => v.toFixed(1) }}>
                {yields.map((d, i) => (
                  <Cell key={i} fill={d.y < 99 ? "var(--amber-2)" : "var(--green)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="tiny muted">Amber: below 99% good welds.</div>
        </Card>
      </div>
    </div>
  );
}
