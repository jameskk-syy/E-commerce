import { NextResponse } from "next/server";
import { getProductsPage, IProductParams } from "@/actions/getProducts";

export const dynamic = "force-dynamic";

const KEYS: (keyof IProductParams)[] = [
  "category",
  "searchTerm",
  "minPrice",
  "maxPrice",
  "rating",
  "color",
  "inStock",
  "sort",
  "page",
];

/** GET /api/products?page=2&category=… : one page (24) of storefront products. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const params: IProductParams = {};
  for (const k of KEYS) {
    const v = url.searchParams.get(k);
    if (v !== null && v !== "") (params as any)[k] = v;
  }
  return NextResponse.json(await getProductsPage(params));
}
