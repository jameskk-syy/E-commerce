"use client";

import React, { useEffect, useState } from "react";

interface CountdownProps {
  /** ISO time the countdown runs to. */
  to: string;
  /** sm: "02h 14m 37s" chips (rails). lg: big boxes with HRS / MIN / SEC labels (flash page). */
  size?: "xs" | "sm" | "lg";
  onDone?: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Live flash-sale countdown in the design's yellow (#F5C542) chips. */
const Countdown: React.FC<CountdownProps> = ({ to, size = "sm", onDone }) => {
  const target = new Date(to).getTime();
  // Render after mount so server and client markup match.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= target) {
        clearInterval(t);
        onDone?.();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [target, onDone]);

  if (now === null) return <span className={size === "lg" ? "inline-block h-[58px]" : "inline-block h-6"} aria-hidden="true" />;

  const left = Math.max(0, Math.floor((target - now) / 1000));
  const days = Math.floor(left / 86400);
  const h = Math.floor(left / 3600); // hours shown in total when < 2 days
  const m = Math.floor((left % 3600) / 60);
  const s = left % 60;
  const label = `${h} hours ${m} minutes ${s} seconds left`;

  if (size === "lg") {
    const parts: [string, string][] =
      days >= 2
        ? [[String(days), "DAYS"], [pad(h % 24), "HRS"], [pad(m), "MIN"]]
        : [[pad(h), "HRS"], [pad(m), "MIN"], [pad(s), "SEC"]];
    return (
      <span role="timer" aria-label={label} className="inline-flex items-center gap-1.5 tabular-nums">
        {parts.map(([v, unit], i) => (
          <React.Fragment key={unit}>
            {i > 0 && <span className="text-lg font-extrabold pb-[16px]">:</span>}
            <span className="flex flex-col items-center gap-[3px]">
              <span className="w-11 h-10 rounded-lg bg-flash text-ink text-xl font-extrabold flex items-center justify-center">
                {v}
              </span>
              <span className="text-[11px] text-ink-mist">{unit}</span>
            </span>
          </React.Fragment>
        ))}
      </span>
    );
  }

  if (size === "xs") {
    const v = days >= 2 ? [String(days), pad(h % 24), pad(m)] : [pad(h), pad(m), pad(s)];
    return (
      <span role="timer" aria-label={label} className="inline-flex items-center gap-1 tabular-nums">
        {v.map((x, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="font-extrabold">:</span>}
            <span className="bg-flash text-ink font-extrabold text-xs rounded-[5px] px-1 py-0.5">{x}</span>
          </React.Fragment>
        ))}
      </span>
    );
  }

  const chips: string[] = days >= 2 ? [`${days}d`, `${pad(h % 24)}h`, `${pad(m)}m`] : [`${pad(h)}h`, `${pad(m)}m`, `${pad(s)}s`];
  return (
    <span role="timer" aria-label={label} className="inline-flex items-center gap-1 tabular-nums">
      {chips.map((c) => (
        <span key={c.slice(-1)} className="bg-flash text-ink font-extrabold text-xs rounded-md px-1.5 py-0.5">
          {c}
        </span>
      ))}
    </span>
  );
};

export default Countdown;
