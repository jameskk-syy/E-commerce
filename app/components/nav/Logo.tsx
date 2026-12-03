import Link from "next/link";

/** Brooklyn Hub wordmark: green tile + name, as in the design. */
const Logo: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="Brooklyn Hub home">
    <span className="w-8 h-8 rounded-[9px] bg-brand flex items-center justify-center">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 7h16M12 7v13M7 4h10" />
      </svg>
    </span>
    <span className={`text-[19px] font-extrabold tracking-tight ${dark ? "text-white" : "text-ink"}`}>
      Brooklyn<span className={dark ? "text-flash" : "text-brand"}> Hub</span>
    </span>
  </Link>
);

export default Logo;
