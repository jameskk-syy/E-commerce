import Container from "../Container";
import Link from "next/link";
import CartCount from "./CartCount";
import UserMenu from "./UserMenu";
import { getCurrentUser } from "@/actions/getCurrentUser";
import SearchBar from "./SearchBar";
import getCategories from "@/actions/getCategories";
import Logo from "./Logo";
import CategoryChips from "./CategoryChips";

const Navbar = async () => {
  const [currentUser, categories] = await Promise.all([
    getCurrentUser(),
    getCategories({ includeEmpty: false }),
  ]);

  return (
    <header className="sticky top-0 z-30 w-full">
      {/* Top strip: one slim line on phones, full text from md up */}
      <div className="bg-ink text-[11px] md:text-xs text-[#E6EBE8]">
        <Container>
          <div className="py-1.5 flex items-center justify-between gap-x-4">
            <span className="truncate">
              <span className="md:hidden">Pay with M-Pesa · Delivery across Kenya</span>
              <span className="hidden md:inline">Pay with M-Pesa at checkout · Delivery across Kenya</span>
            </span>
            <span className="flex shrink-0 gap-4 md:gap-5">
              {currentUser?.role === "ADMIN" && (
                <Link href="/admin" className="hidden sm:inline underline hover:text-white">
                  Admin panel
                </Link>
              )}
              <Link href="/track-order" className="font-semibold text-flash md:text-inherit md:font-normal underline hover:text-white">
                Track order
              </Link>
            </span>
          </div>
        </Container>
      </div>

      {/* Main header */}
      <div className="bg-white border-b border-surface-line">
        <Container>
          <div className="py-2.5 flex flex-wrap items-center gap-x-6 gap-y-2.5">
            <Logo />
            <div className="order-3 md:order-none basis-full md:basis-auto md:flex-1">
              <SearchBar />
            </div>
            <div className="ml-auto md:ml-0 flex items-center gap-1.5">
              <UserMenu currentUser={currentUser} />
              <CartCount />
            </div>
          </div>
        </Container>
        {/* Category chips: phone/tablet only (desktop has the side menu, as in the design) */}
        <div className="lg:hidden">
          <CategoryChips categories={categories.map((c) => c.label)} />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
