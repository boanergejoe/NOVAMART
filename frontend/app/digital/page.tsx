import type { Metadata } from "next";
import { CollectionView } from "@/components/collection-view";

export const metadata: Metadata = {
  title: "Digital marketplace — NOVAMART",
  description: "Downloadable products, templates and digital licenses on NOVAMART.",
};

export default function DigitalPage() {
  return (
    <CollectionView
      kind="digital"
      eyebrow="DIGITAL MARKETPLACE"
      title="Digital products"
      description="Templates, guides and licenses delivered to your account."
      note="Digital delivery is shown as a preview. Secure file hosting and license verification require the digital delivery backend."
    />
  );
}
