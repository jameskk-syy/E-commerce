import prisma from "@/libs/prismadb";

export interface CategoryItem {
  label: string;
  count?: number;
}

/**
 * Categories come only from the database: the Category table (managed in
 * Admin › Categories) plus any category name already used by a product.
 * Nothing is hardcoded; an empty store shows just "All".
 */
export default async function getCategories(
  options: { includeEmpty?: boolean } = {}
): Promise<CategoryItem[]> {
  const { includeEmpty = true } = options;
  try {
    const [dbCategories, grouped] = await Promise.all([
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { name: true },
      }),
      prisma.product.groupBy({
        by: ["category"],
        _count: { _all: true },
      }),
    ]);

    const counts = new Map<string, number>();
    grouped.forEach((g) => {
      if (g.category) counts.set(g.category, g._count._all);
    });

    const names: string[] = dbCategories.map((c) => c.name);
    // Product categories missing from the Category table go after, A–Z.
    Array.from(counts.keys())
      .filter((n) => !names.includes(n))
      .sort((a, b) => a.localeCompare(b))
      .forEach((n) => names.push(n));

    const list = names
      .map((label) => ({ label, count: counts.get(label) ?? 0 }))
      .filter((c) => includeEmpty || c.count > 0);

    const total = Array.from(counts.values()).reduce((a, b) => a + b, 0);
    return [{ label: "All", count: total }, ...list];
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [{ label: "All" }];
  }
}
