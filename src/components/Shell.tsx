"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ROLES, SITE, TIERS, hasTier, type Tier } from "@/lib/config";
import { t } from "@/lib/i18n";
import { SCENARIOS, openAlerts, startScenario } from "@/lib/sim";
import { act, resetSim, setPaused, startTicker, usePaused, useSim } from "@/lib/store";
import { useUI } from "@/lib/ui";
import type { Scenario } from "@/lib/types";
import { Copilot } from "./Copilot";
import { Icon, type IconName } from "./icons";

const NAV: { group?: string; items: { href: string; label: string; icon: IconName; need?: Tier }[] }[] = [
  {
    items: [
      { href: "/", label: "Overview", icon: "grid" },
      { href: "/station/WELD-01", label: "Stations", icon: "machine" },
      { href: "/how", label: "How it works", icon: "info" },
    ],
  },
  {
    group: "Keep it running",
    items: [
      { href: "/alerts", label: "Alerts", icon: "bell", need: "CARE+" },
      { href: "/service", label: "Service & parts", icon: "wrench", need: "CARE" },
    ],
  },
  {
    group: "Quality & value",
    items: [
      { href: "/quality", label: "Quality", icon: "shield", need: "QUALITY+" },
      { href: "/value", label: "Value report", icon: "chart" },
    ],
  },
  { items: [{ href: "/settings", label: "Settings", icon: "gear" }] },
];
const isOn = (href: string, path: string) => (href === "/" ? path === "/" : path.startsWith(href.split("/").slice(0, 2).join("/")));

function useClickAway(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open, close]);
  return ref;
}

function ScenarioMenu() {
  const sim = useSim();
  const [open, setOpen] = useState(false);
  const ref = useClickAway(open, () => setOpen(false));
  const paused = usePaused();
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button className="btn btn-block" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Icon name="play" size={15} /> {t(sim.lang, "Play a scenario")}
      </button>
      {open && (
        <div className="menu menu-up">
          <div className="small muted" style={{ padding: "6px 12px 8px" }}>
            Pick a problem and watch how AX CARE reacts. A long trend plays in about 30 seconds.
          </div>
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              className={`menu-item ${sim.scenario?.id === s.id ? "on" : ""}`}
              onClick={() => {
                if (s.id === "S0") resetSim();
                else act((x) => startScenario(x, s.id as Scenario["id"]));
                setOpen(false);
              }}
            >
              <div className="row" style={{ gap: 6 }}>
                <b>
                  {s.id} {s.label}
                </b>
                <span className="badge b-grey">{s.stationId}</span>
                <span className="spacer" />
                <span className="tiny muted">{s.lapse}</span>
              </div>
              <div className="small muted">{s.what}</div>
            </button>
          ))}
          <div className="row" style={{ padding: "8px 12px" }}>
            <button className="btn btn-sm" onClick={() => setPaused(!paused)}>
              <Icon name={paused ? "play" : "pause"} size={13} /> {paused ? "Resume data" : "Pause data"}
            </button>
            <span className="tiny muted">S0 resets the whole demo.</span>
          </div>
        </div>
      )}
    </div>
  );
}

/** AX CARE wordmark, cut out of public/axcare-logo.webp with a transparent background. */
export function Brand({ width = 150 }: { width?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/art/wordmark.webp" alt="AX CARE" width={width} height={Math.round((width * 141) / 804)} />;
}

/** Controls that belong to the demo, not to the product. Kept apart so the product screens stay clean. */
function DemoDock() {
  const sim = useSim();
  const router = useRouter();
  return (
    <div className="dock">
      <div className="dock-t">{t(sim.lang, "Demo controls")}</div>
      <label>
        <span>{t(sim.lang, "Plan")}</span>
        <select className="input" value={sim.tier} onChange={(e) => act((s) => (s.tier = e.target.value as Tier))}>
          {TIERS.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <label>
        <span>{t(sim.lang, "View as")}</span>
        <select
          className="input"
          value={sim.role}
          onChange={(e) => {
            const r = ROLES.find((x) => x.id === e.target.value)!;
            act((s) => (s.role = r.id));
            router.push(r.landing);
          }}
        >
          {ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              {r.title}
            </option>
          ))}
        </select>
      </label>
      <ScenarioMenu />
    </div>
  );
}

function Sidebar({ open, close }: { open: boolean; close: () => void }) {
  const sim = useSim();
  const path = usePathname();
  const alerts = hasTier(sim.tier, "CARE+") ? openAlerts(sim).length : 0;
  return (
    <>
      {open && <div className="side-back" onClick={close} />}
      <aside className={`side ${open ? "open" : ""}`}>
        <Link href="/" className="side-logo" aria-label="AX CARE home" onClick={close}>
          <Brand />
        </Link>
        <Link href="/settings" className="plant" onClick={close}>
          <span className="plant-top">
            <span className="plant-i">A</span>
            <span>
              <b>{SITE.name.split(" · ")[0]}</b>
              <small>{SITE.name.split(" · ")[1]}</small>
            </span>
          </span>
          <span className="plant-lic">
            <span className="dot running" /> {sim.tier} · {t(sim.lang, "active to")} {SITE.contractEnd}
          </span>
        </Link>
        <nav className="side-nav" aria-label="Main">
          {NAV.map((g, i) => (
            <div key={i} className="side-g">
              {g.group && <div className="side-gt">{t(sim.lang, g.group)}</div>}
              {g.items.map((n) => (
                <Link key={n.href} href={n.href} className={isOn(n.href, path) ? "on" : ""} onClick={close}>
                  <Icon name={n.icon} />
                  <span style={{ flex: 1 }}>{t(sim.lang, n.label)}</span>
                  {n.href === "/alerts" && alerts > 0 && <span className="count">{alerts}</span>}
                  {n.need && !hasTier(sim.tier, n.need) && <Icon name="lock" size={14} aria-label={`Needs ${n.need}`} />}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <DemoDock />
      </aside>
    </>
  );
}

function TopBar({ openMenu }: { openMenu: () => void }) {
  const sim = useSim();
  const ui = useUI();
  const path = usePathname();
  const open = openAlerts(sim).length;
  const item = NAV.flatMap((g) => g.items).find((n) => isOn(n.href, path));
  const station = path.startsWith("/station/") ? path.split("/")[2] : null;
  return (
    <header className="topbar">
      <button className="icon-btn only-small" onClick={openMenu} aria-label="Open menu">
        <Icon name="menu" />
      </button>
      <div className="crumb">
        <span className="hide-small">{SITE.name}</span>
        <i className="hide-small">/</i>
        <b>{t(sim.lang, item?.label ?? "Overview")}</b>
        {station && (
          <>
            <i>/</i>
            <b>{station}</b>
          </>
        )}
      </div>
      <span className="spacer" />
      {hasTier(sim.tier, "CARE+") && (
        <Link href="/alerts" className="icon-btn" title={t(sim.lang, "Alerts")} aria-label={`Alerts, ${open} open`}>
          <Icon name="bell" />
          {open > 0 && <span className="count">{open}</span>}
        </Link>
      )}
      <button className="icon-btn" onClick={() => act((s) => (s.lang = s.lang === "EN" ? "KO" : "EN"))} title={t(sim.lang, "Language")}>
        <Icon name="globe" size={16} /> {sim.lang}
      </button>
      <button className="btn btn-primary" onClick={() => ui.openCopilot()}>
        <Icon name="spark" size={16} /> {t(sim.lang, "Ask AI")}
      </button>
    </header>
  );
}

function ScenarioBanner() {
  const sim = useSim();
  const sc = sim.scenario;
  if (!sc) return null;
  const pct = ((sc.total - sc.ticksLeft) / sc.total) * 100;
  return (
    <div className="banner">
      <span className="badge b-check">{t(sim.lang, "Scenario")} {sc.id}</span>
      <span>
        <b>{sc.label}</b> on{" "}
        <Link href={`/station/${sc.stationId}`} className="link">
          {sc.stationId}
        </Link>{" "}
        · {sc.lapse}
      </span>
      <div className="bar">
        <span style={{ width: `${pct}%` }} />
      </div>
      <span className="muted small">{sc.ticksLeft} s left</span>
    </div>
  );
}

function Toast() {
  const toast = useUI((s) => s.toast);
  if (!toast) return null;
  return <div className="toast">{toast}</div>;
}

export function Shell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    startTicker();
    setReady(true);
  }, []);
  if (!ready)
    return (
      <div className="loading">
        <div style={{ textAlign: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/wordmark.webp" alt="AX CARE" style={{ width: 240, maxWidth: "70vw" }} />
          <div style={{ marginTop: 18 }}>Getting the line ready…</div>
          <div className="tiny">Creating 50,000 sample welds</div>
        </div>
      </div>
    );
  return <Inner>{children}</Inner>;
}

function Inner({ children }: { children: ReactNode }) {
  const sim = useSim();
  const [menu, setMenu] = useState(false);
  return (
    <div className="app">
      <Sidebar open={menu} close={() => setMenu(false)} />
      <div className="body">
        <TopBar openMenu={() => setMenu(true)} />
        <ScenarioBanner />
        <main>{children}</main>
        <footer className="footer">
          <b>
            <Icon name="lock" size={14} /> {t(sim.lang, "Runs on-premise · data never leaves the plant")}
          </b>
          <span>{t(sim.lang, "Sample data")}: simulated signals and prototype limits, not AXBIS or customer values</span>
          <span className="spacer" />
          <span className="num">{new Date(sim.now).toLocaleString("en-GB", { timeZone: "Asia/Seoul" })} KST</span>
        </footer>
      </div>
      <Copilot />
      <Toast />
    </div>
  );
}
