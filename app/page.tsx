export const revalidate = 0;

import Link from "next/link";
import { FiInbox } from "react-icons/fi";
import Container from "./components/Container";
import PagedProductGrid from "./components/products/PagedProductGrid";
import ProductGridHeader from "./components/products/ProductGridHeader";
import HomeDesktop from "./components/home/HomeDesktop";
import HomeMobile from "./components/home/HomeMobile";
import { HomeData } from "./components/home/homeTypes";
import { getProductsPage, IProductParams } from "@/actions/getProducts";
import getCategories from "@/actions/getCategories";
import getBanners from "@/actions/getBanners";
import { getDiscountedProducts, getLiveFlashSales } from "@/actions/getDeals";

interface HomeProps {
  searchParams: IProductParams;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = searchParams || {};
  // "page" alone keeps the home sections (it pages "Recommended for you").
  const hasQuery = Object.entries(params).some(([k, v]) => k !== "page" && v !== undefined && v !== "");

  if (!hasQuery) {
    const [categories, banners, flash, deals, products] = await Promise.all([
      getCategories(),
      getBanners(),
      getLiveFlashSales(12),
      getDiscountedProducts(12),
      getProductsPage({ page: params.page }),
    ]);

    const data: HomeData = {
      categories: categories.map((c) => c.label),
      banners: banners.map((b) => ({
        id: b.id,
        title: b.title,
        subtitle: b.subtitle,
        badge: b.badge,
        discount: b.discount,
        link: b.link,
        image: b.image,
      })),
      flash,
      flashEndsAt: flash[0]?.flashSaleEnd ? new Date(flash[0].flashSaleEnd).toISOString() : null,
      deals,
      recommended: products,
    };

    return (
      <>
        <div className="hidden lg:block">
          <HomeDesktop {...data} />
        </div>
        <div className="lg:hidden">
          <HomeMobile {...data} />
        </div>
      </>
    );
  }

  // Search, category or "See all deals" results: a plain grid, no sidebar.
  const result = await getProductsPage(params);
  // Filters without "page", so page links and "load more" keep them.
  const query: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    if (k !== "page" && v !== undefined && v !== null && v !== "") query[k] = String(v);
  }

  const title = params.searchTerm
    ? `Results for “${params.searchTerm}”`
    : params.sort === "deals"
    ? "Top deals"
    : params.category && params.category !== "All"
    ? params.category
    : "All products";

  return (
    <div className="py-4 pb-6 lg:pb-10">
      <Container>
        <section className="bg-white rounded-xl p-3 sm:p-4">
          <h1 className="m-0 mb-2 text-lg font-extrabold text-ink">{title}</h1>
          <ProductGridHeader totalCount={result.total} />

          {result.items.length > 0 ? (
            <PagedProductGrid
              {...result}
              query={query}
              mode="auto"
              variant="deal"
              size="lg"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-2.5 lg:gap-3"
            />
          ) : (
            <div className="py-10 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-surface-field flex items-center justify-center text-ink-muted text-xl mb-3">
                <FiInbox aria-hidden="true" />
              </div>
              <h2 className="font-bold text-base text-ink mb-1">No products found</h2>
              <p className="text-[13px] text-ink-soft max-w-sm mb-4">Try a different category or search term.</p>
              <Link href="/" className="h-9 px-4 rounded-[9px] bg-brand hover:bg-brand-800 text-white text-[13px] font-bold flex items-center">
                Back to home
              </Link>
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}
