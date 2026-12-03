import React from "react";
import Link from "next/link";
import { FiCheck } from "react-icons/fi";

/** Cart › Details › Pay progress indicator. */
const CheckoutSteps: React.FC<{ current: 1 | 2 | 3 }> = ({ current }) => {
  const steps = [
    { n: 1, label: "Cart", href: "/cart" },
    { n: 2, label: "Details", href: null },
    { n: 3, label: "Pay", href: null },
  ];
  return (
    <ol aria-label="Checkout steps" className="flex items-center gap-2 text-sm font-semibold">
      {steps.map((s, i) => {
        const done = s.n < current;
        const active = s.n === current;
        const dot = (
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
              done
                ? "bg-brand-100 text-brand-800"
                : active
                ? "bg-brand text-white"
                : "border-2 border-surface-border text-ink-muted"
            }`}
          >
            {done ? <FiCheck aria-hidden="true" /> : s.n}
          </span>
        );
        const label = (
          <span className={active || done ? "text-ink" : "text-ink-muted"}>{s.label}</span>
        );
        return (
          <React.Fragment key={s.n}>
            {i > 0 && (
              <li aria-hidden="true" className={`w-6 sm:w-8 h-0.5 ${s.n <= current ? "bg-brand" : "bg-surface-border"}`} />
            )}
            <li aria-current={active ? "step" : undefined}>
              {done && s.href ? (
                <Link href={s.href} className="flex items-center gap-1.5">
                  {dot}
                  {label}
                </Link>
              ) : (
                <span className="flex items-center gap-1.5">
                  {dot}
                  {label}
                </span>
              )}
            </li>
          </React.Fragment>
        );
      })}
    </ol>
  );
};

export default CheckoutSteps;
