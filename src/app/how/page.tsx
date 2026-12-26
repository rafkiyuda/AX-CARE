"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TIERS, TIER_INFO, hasTier } from "@/lib/config";
import { startScenario } from "@/lib/sim";
import { act, useSim } from "@/lib/store";
import { Icon } from "@/components/icons";
import { Card } from "@/components/ui";

const STEPS = [
  { img: "machine", t: "Detect", d: "Sensors on the machine read the laser power, the protective window and the weld depth every second.", href: "/station/WELD-03", go: "See a station" },
  { img: "box", t: "Warn", d: "The AX CARE box in the plant compares each signal with its limits and tells you before the line stops.", href: "/alerts", go: "See alerts" },
  { img: "parts", t: "Act", d: "Spare parts are ordered automatically. AXBIS helps remotely after you approve, or sends an engineer.", href: "/service", go: "See service" },
  { img: "report", t: "Renew", d: "Every fix is logged. The report shows what the service saved compared with its fee.", href: "/value", go: "See the value" },
];

const FLOW = [
  { icon: "lock" as const, t: "Stays inside", d: "Weld data, images and the AI model", c: "red" },
  { icon: "alert" as const, t: "Goes out", d: "Only the alert, for example “window dirty, station 3”", c: "amber" },
  { icon: "check" as const, t: "Comes in", d: "AXBIS support, after the customer approves", c: "navy" },
];

export default function HowPage() {
  const sim = useSim();
  const router = useRouter();
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>How AX CARE works</h1>
          <div className="sub">From a small warning sign to a fixed machine, in four steps.</div>
        </div>
        <span className="spacer" />
        <button
          className="btn btn-primary btn-lg"
          onClick={() => {
            act((s) => startScenario(s, "S1"));
            router.push("/");
          }}
        >
          <Icon name="play" size={15} /> Watch it happen
        </button>
      </div>

      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s.t} className="card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/art/${s.img}.webp`} alt="" />
            <h2>
              <span className="step-n">{i + 1}</span> {s.t}
            </h2>
            <p>{s.d}</p>
            <Link href={s.href} className="link">
              {s.go} <Icon name="arrow" size={14} />
            </Link>
          </li>
        ))}
      </ol>

      <Card className="mt" title="The software goes to the data. The data does not go to AXBIS.">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/plant.webp" alt="Left: the customer's plant with machines, the AX CARE box, a dashboard and the plant's own servers. Right: the AXBIS service centre. Only an alert leaves the plant, and AXBIS comes in through an approval gate." className="plant-art" />
        <div className="plant-cap">
          <span>
            <b>Customer&apos;s plant</b> machines, AX CARE box, dashboard, plant servers
          </span>
          <span>
            <b>Approval gate</b> opened by the customer
          </span>
          <span>
            <b>AXBIS service</b> fixes remotely or ships parts
          </span>
        </div>
        <div className="grid g3" style={{ marginTop: 18 }}>
          {FLOW.map((f) => (
            <div key={f.t} className={`flow-card ${f.c}`}>
              <Icon name={f.icon} />
              <div>
                <b>{f.t}</b>
                <div>{f.d}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="tiny muted" style={{ marginBottom: 0 }}>
          Proposed design. In this online demo all data is simulated in your browser. If a Gemini key is set, the AI assistant sends a small snapshot of that sample data to Google.
        </p>
      </Card>

      <h2 className="sec">Start small, then move up</h2>
      <div className="ladder">
        {TIERS.map((x, i) => (
          <div key={x} className={`card rung ${sim.tier === x ? "on" : ""}`} style={{ ["--i" as string]: i }}>
            <div className="row">
              <h2 style={{ flex: 1 }}>{x}</h2>
              {sim.tier === x ? <span className="badge b-ok">Your plan</span> : hasTier(sim.tier, x) ? <span className="badge b-grey">Included</span> : null}
            </div>
            <p>{TIER_INFO[x].unlocks.replace(/^\+ /, "Adds ")}</p>
            {sim.tier !== x && (
              <button className="link" onClick={() => act((s) => (s.tier = x))}>
                Try {x} in this demo
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
