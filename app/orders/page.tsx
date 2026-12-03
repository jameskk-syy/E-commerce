import Container from "@/app/components/Container";
import OrderClient from "./OrderClient";
import { getCurrentUser } from "@/actions/getCurrentUser";
import NullData from "@/app/components/NullData";
import Link from "next/link";
import { FiUser } from "react-icons/fi";
import getOrdersByUserId from "@/actions/getOrdersByUserId";

export const dynamic = "force-dynamic";

const Orders = async () => {
  const currentUser = await getCurrentUser();

  //check if we have user or if user has admin role
  if (!currentUser) {
    return (
      <div className="py-6 px-4">
        <section className="max-w-md mx-auto bg-white rounded-xl border border-surface-line p-5 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-brand-50 text-brand flex items-center justify-center">
            <FiUser className="text-xl" aria-hidden="true" />
          </div>
          <h1 className="m-0 text-lg font-extrabold text-ink">Your account</h1>
          <p className="m-0 text-[13px] text-ink-soft">
            Sign in to see your orders and receipts. Checked out as a guest? Track with the M-Pesa number you paid with.
          </p>
          <div className="w-full grid grid-cols-2 gap-2 mt-1">
            <Link href="/login" className="h-10 rounded-[10px] bg-brand text-white text-sm font-bold flex items-center justify-center">
              Sign in
            </Link>
            <Link href="/track-order" className="h-10 rounded-[10px] border border-surface-border text-ink text-sm font-bold flex items-center justify-center">
              Track order
            </Link>
          </div>
          <Link href="/register" className="text-[13px] font-semibold text-brand">
            New here? Create an account
          </Link>
        </section>
      </div>
    );
  }

  const orders = await getOrdersByUserId(currentUser.id);

  if (!orders) {
    return <NullData title="No orders yet..." />;
  }

  return (
    <div className="pt-8">
      <Container>
        <OrderClient orders={orders} />
      </Container>
    </div>
  );
};

export default Orders;
