import prisma from "@/libs/prismadb";
import { getDiscountedProducts } from "./getDeals";

export interface IProductParams {
  category?: string | null;
  searchTerm?: string | null;
  minPrice?: string | number | null;
  maxPrice?: string | number | null;
  rating?: string | number | null;
  color?: string | null;
  inStock?: string | boolean | null;
  sort?: string | null;
  page?: string | number | null;
}

export const PAGE_SIZE = 24;

export interface ProductPage {
  items: any[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
}

/** Prisma where / orderBy for the filters that the database can apply. */
function buildQuery(params: IProductParams) {
  const { category, searchTerm, minPrice, maxPrice, inStock, sort } = params;
  const where: any = {};

  if (category && category !== "All") where.category = category;

  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice && !isNaN(Number(minPrice))) where.price.gte = Number(minPrice);
    if (maxPrice && !isNaN(Number(maxPrice))) where.price.lte = Number(maxPrice);
  }

  if (inStock === "true" || inStock === true) where.inStock = true;

  if (searchTerm && searchTerm.trim() !== "") {
    const s = searchTerm.trim();
    where.OR = [{ name: { contains: s } }, { description: { contains: s } }, { brand: { contains: s } }];
  }

  // A tie-breaker on id keeps pages stable (no repeats or gaps between pages).
  const orderBy: any[] =
    sort === "price-asc"
      ? [{ price: "asc" }, { id: "asc" }]
      : sort === "price-desc"
      ? [{ price: "desc" }, { id: "asc" }]
      : [{ id: "desc" }];

  return { where, orderBy };
}

/** Filters the database cannot apply (average rating, image colour). */
function postFilter(products: any[], params: IProductParams) {
  let out = products;
  const { rating, color } = params;

  if (rating && !isNaN(Number(rating))) {
    const min = Number(rating);
    out = out.filter((p) => {
      if (!p.reviews || p.reviews.length === 0) return false;
      const avg = p.reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / p.reviews.length;
      return avg >= min;
    });
  }

  if (color && typeof color === "string") {
    const target = color.toLowerCase();
    out = out.filter(
      (p) => Array.isArray(p.images) && p.images.some((img: any) => img.color && img.color.toLowerCase() === target)
    );
  }

  return out;
}

/** All matching products (used by admin pages). */
export default async function getProducts(params: IProductParams) {
  try {
    const { where, orderBy } = buildQuery(params);
    const products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        reviews: { include: { user: true }, orderBy: { createdDate: "desc" } },
      },
    });
    return postFilter(products, params);
  } catch (error: any) {
    console.error("Error in getProducts:", error);
    throw new Error(error?.message || "Failed to load products");
  }
}

const toPage = (n: unknown) => Math.max(1, Math.floor(Number(n)) || 1);

/**
 * One page of products for the storefront grids (server-side pagination).
 * The database does the paging (skip / take + count) unless a filter has to
 * run in memory (rating, colour, "deals"), in which case the list is sliced.
 */
export async function getProductsPage(params: IProductParams, pageSize = PAGE_SIZE): Promise<ProductPage> {
  const page = toPage(params.page);
  const finish = (items: any[], total: number): ProductPage => ({
    items,
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    pageSize,
  });

  try {
    if (params.sort === "deals") {
      const all = await getDiscountedProducts(10000);
      return finish(all.slice((page - 1) * pageSize, page * pageSize), all.length);
    }

    const { where, orderBy } = buildQuery(params);
    const include = { reviews: { select: { rating: true } } };

    if (params.rating || params.color) {
      const all = postFilter(await prisma.product.findMany({ where, orderBy, include }), params);
      return finish(all.slice((page - 1) * pageSize, page * pageSize), all.length);
    }

    const [total, items] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({ where, orderBy, include, skip: (page - 1) * pageSize, take: pageSize }),
    ]);
    return finish(items, total);
  } catch (error) {
    console.error("Error in getProductsPage:", error);
    return finish([], 0);
  }
}
