import { Suspense } from "react";
import CartCheckoutClient from "@/components/samaan/CartCheckoutClient";
import { getServerSessionUser } from "@/lib/auth/session";

async function CartContent() {
  const initialUser = await getServerSessionUser();
  return <CartCheckoutClient initialUser={initialUser} />;
}

export default function CartPage() {
  return (
    <Suspense fallback={<CartCheckoutClient initialUser={null} />}>
      <CartContent />
    </Suspense>
  );
}
