import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductDetailClient from "@/components/samaan/ProductDetailClient";
import { getAllProducts, getProductById } from "@/lib/api/catalog";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

async function ProductDetailContent({ params }: ProductPageProps) {
  const { id } = await params;

  const [product, allProducts] = await Promise.all([
    getProductById(id).catch(() => null),
    getAllProducts().catch(() => []),
  ]);

  if (!product) {
    notFound();
  }

  const relatedProducts = allProducts
    .filter((p) => p.category === product.category && p._id !== product._id)
    .slice(0, 4);

  return (
    <ProductDetailClient product={product} relatedProducts={relatedProducts} />
  );
}

export default function ProductDetailPage(props: ProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-8">
          <div className="h-[520px] rounded-[16px] bg-surface-container-low animate-pulse" />
        </div>
      }
    >
      <ProductDetailContent params={props.params} />
    </Suspense>
  );
}
