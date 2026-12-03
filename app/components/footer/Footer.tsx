import Link from "next/link";
import Container from "../Container";
import Logo from "../nav/Logo";
import getCategories from "@/actions/getCategories";

/** Dark footer from the design; category links come from the database. */
const Footer = async () => {
  const categories = (await getCategories({ includeEmpty: false })).filter((c) => c.label !== "All").slice(0, 6);
  const link = "text-ink-mist hover:text-white underline-offset-2 hover:underline";

  return (
    <footer className="bg-ink text-ink-mist text-sm mt-3">
      <Container>
        <div className="py-9 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 flex flex-col gap-3">
            <Logo dark />
            <p className="leading-relaxed max-w-xs">
              Phones, laptops, audio and more, delivered across Kenya. Pay with M-Pesa or card.
            </p>
          </div>
          <nav aria-label="Shop" className="flex flex-col gap-2.5">
            <h2 className="text-white font-bold mb-1">Shop</h2>
            <Link href="/flash-sales" className={link}>Flash Sales</Link>
            {categories.map((c) => (
              <Link key={c.label} href={`/?category=${encodeURIComponent(c.label)}`} className={link}>
                {c.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Help" className="flex flex-col gap-2.5">
            <h2 className="text-white font-bold mb-1">Help</h2>
            <Link href="/track-order" className={link}>Track order</Link>
            <Link href="/cart" className={link}>Cart</Link>
            <Link href="/login" className={link}>Sign in</Link>
          </nav>
          <div className="flex flex-col gap-2.5">
            <h2 className="text-white font-bold mb-1">We accept</h2>
            <div className="flex gap-2">
              <span className="px-2.5 py-1 rounded-md bg-brand-100 text-brand-800 text-xs font-bold">M-Pesa</span>
              <span className="px-2.5 py-1 rounded-md bg-[#E5ECFB] text-[#1E3A8A] text-xs font-bold">Card</span>
            </div>
          </div>
        </div>
        <div className="border-t border-ink-line py-4 text-xs">
          &copy; {new Date().getFullYear()} Brooklyn Hub
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
