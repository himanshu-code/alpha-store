import { Suspense } from "react";
import AccountClient from "@/components/samaan/AccountClient";
import { getServerSessionUser } from "@/lib/auth/session";

async function AccountContent() {
  const initialUser = await getServerSessionUser();
  return <AccountClient initialUser={initialUser} />;
}

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountClient initialUser={null} />}>
      <AccountContent />
    </Suspense>
  );
}
