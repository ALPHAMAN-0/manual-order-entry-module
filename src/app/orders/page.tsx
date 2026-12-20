import type { Metadata } from "next";
import { OrderList } from "@/components/order-list/OrderList";

export const metadata: Metadata = { title: "All orders" };

export default function OrdersPage() {
  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">All orders</h1>
      <OrderList />
    </>
  );
}
