import prisma from "@/libs/prismadb";
import { getCurrentUser } from "@/actions/getCurrentUser";
import NullData from "@/app/components/NullData";
import FlashSalesAdminClient from "./FlashSalesAdminClient";

export const dynamic = "force-dynamic";

const FlashSalesAdminPage = async () => {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "ADMIN") {
    return <NullData title="Oops! Access denied" />;
  }

  // No images here: they are stored inline and would make this page heavy.
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      category: true,
      price: true,
      inStock: true,
      stockQuantity: true,
      compareAtPrice: true,
      flashSalePrice: true,
      flashSaleStart: true,
      flashSaleEnd: true,
      flashSaleStock: true,
      flashSaleSold: true,
    },
  });

  return (
    <FlashSalesAdminClient
      products={products.map((p) => ({
        ...p,
        flashSaleStart: p.flashSaleStart?.toISOString() ?? null,
        flashSaleEnd: p.flashSaleEnd?.toISOString() ?? null,
      }))}
    />
  );
};

export default FlashSalesAdminPage;
