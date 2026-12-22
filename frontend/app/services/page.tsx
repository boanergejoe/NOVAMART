import type { Metadata } from "next";
import { CollectionView } from "@/components/collection-view";

export const metadata: Metadata = {
  title: "Service marketplace — NOVAMART",
  description: "Book professional services from verified NOVAMART experts.",
};

export default function ServicesPage() {
  return (
    <CollectionView
      kind="service"
      eyebrow="SERVICE MARKETPLACE"
      title="Professional services"
      description="Book experts for setup, design, photography and more."
      note="Booking requests are preview-only. Scheduling, provider assignment and payouts need the service marketplace backend."
    />
  );
}
