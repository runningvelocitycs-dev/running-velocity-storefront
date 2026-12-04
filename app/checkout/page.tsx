import type { Metadata } from "next";
import { Checkout } from "@/components/checkout";

export const metadata: Metadata = {
  title: "Checkout - Running Velocity",
};

export default function CheckoutPage() {
  return <Checkout />;
}
