import React from "react";

export type TrackStage = "awaiting" | "failed" | "confirmed" | "dispatched" | "delivered";

/** Small scene for each order stage, in the store palette. */
const TrackIllustration: React.FC<{ stage: TrackStage; className?: string }> = ({ stage, className }) => (
  <svg viewBox="0 0 240 140" className={className} role="img" aria-label={LABEL[stage]}>
    <style>{`
      @keyframes th-drive { 0%,100% { transform: translateX(0) } 50% { transform: translateX(10px) } }
      @keyframes th-road { to { stroke-dashoffset: -24 } }
      @keyframes th-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-4px) } }
      @keyframes th-pulse { 0%,100% { opacity: .35 } 50% { opacity: 1 } }
      .th-drive { animation: th-drive 1.6s ease-in-out infinite }
      .th-road { animation: th-road .6s linear infinite }
      .th-bob { animation: th-bob 2s ease-in-out infinite; transform-box: fill-box }
      .th-pulse { animation: th-pulse 1.4s ease-in-out infinite }
      @media (prefers-reduced-motion: reduce) { .th-drive,.th-road,.th-bob,.th-pulse { animation: none } }
    `}</style>
    <rect width="240" height="140" rx="16" fill={stage === "failed" ? "#FCEBDD" : "#F2F8F5"} />
    {SCENES[stage]}
  </svg>
);

const LABEL: Record<TrackStage, string> = {
  awaiting: "Waiting for M-Pesa payment",
  failed: "Payment not completed",
  confirmed: "Order confirmed and being packed",
  dispatched: "Order on the way",
  delivered: "Order delivered",
};

const Box = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 14 L30 0 L60 14 L30 28 Z" fill="#E9C97A" />
    <path d="M0 14 V48 L30 62 V28 Z" fill="#D9AE52" />
    <path d="M60 14 V48 L30 62 V28 Z" fill="#C79A3E" />
    <path d="M15 7 L45 21 V30 L39 27 V18 L9 4 Z" fill="#F5E3B5" />
  </g>
);

const Phone = () => (
  <g>
    <rect x="94" y="22" width="52" height="94" rx="9" fill="#14201C" />
    <rect x="99" y="31" width="42" height="72" rx="3" fill="#FFFFFF" />
    <rect x="113" y="107" width="14" height="3" rx="1.5" fill="#45524D" />
  </g>
);

const SCENES: Record<TrackStage, React.ReactNode> = {
  awaiting: (
    <g>
      <Phone />
      <rect x="104" y="44" width="32" height="6" rx="3" fill="#0B6E4F" />
      <rect x="104" y="56" width="24" height="4" rx="2" fill="#C9D1CD" />
      <g className="th-pulse">
        <circle cx="110" cy="80" r="4" fill="#0B6E4F" />
        <circle cx="120" cy="80" r="4" fill="#0B6E4F" opacity=".7" />
        <circle cx="130" cy="80" r="4" fill="#0B6E4F" opacity=".4" />
      </g>
      <circle cx="176" cy="40" r="14" fill="#F5C542" />
      <text x="176" y="45" textAnchor="middle" fontSize="14" fontWeight="800" fill="#14201C">KES</text>
    </g>
  ),
  failed: (
    <g>
      <Phone />
      <circle cx="120" cy="66" r="16" fill="#B83A10" />
      <path d="M113 59 L127 73 M127 59 L113 73" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  ),
  confirmed: (
    <g>
      <rect x="40" y="104" width="160" height="8" rx="4" fill="#C3E0D3" />
      <g className="th-bob">
        <Box x={90} y={44} />
      </g>
      <circle cx="170" cy="40" r="16" fill="#0B6E4F" />
      <path d="M162 40 L168 46 L179 34" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="44" y="40" width="30" height="40" rx="4" fill="#FFFFFF" stroke="#C3E0D3" strokeWidth="2" />
      <path d="M50 52h18M50 60h18M50 68h12" stroke="#5B6661" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  dispatched: (
    <g>
      <path d="M0 116 H240" stroke="#5B6661" strokeWidth="3" strokeDasharray="12 12" className="th-road" />
      <g className="th-drive">
        <rect x="52" y="52" width="86" height="50" rx="6" fill="#0B6E4F" />
        <path d="M138 66 H166 L182 84 V102 H138 Z" fill="#08523B" />
        <path d="M144 71 H163 L174 84 H144 Z" fill="#E4F1EC" />
        <rect x="64" y="62" width="34" height="8" rx="4" fill="#F5C542" />
        <circle cx="78" cy="106" r="11" fill="#14201C" />
        <circle cx="78" cy="106" r="4" fill="#C9D1CD" />
        <circle cx="160" cy="106" r="11" fill="#14201C" />
        <circle cx="160" cy="106" r="4" fill="#C9D1CD" />
        <path d="M30 70 H44 M24 82 H44 M34 94 H44" stroke="#C3E0D3" strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  ),
  delivered: (
    <g>
      <rect x="30" y="112" width="180" height="6" rx="3" fill="#C3E0D3" />
      <path d="M58 64 L100 32 L142 64 V112 H58 Z" fill="#FFFFFF" stroke="#0B6E4F" strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 68 L100 28 L150 68" fill="none" stroke="#0B6E4F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="88" y="80" width="24" height="32" rx="2" fill="#0B6E4F" />
      <Box x={150} y={78} s={0.55} />
      <circle cx="186" cy="40" r="16" fill="#F5C542" />
      <path d="M178 40 L184 46 L195 34" fill="none" stroke="#14201C" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
};

export default TrackIllustration;
