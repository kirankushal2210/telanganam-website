import { Notice } from "@/components/ui/Notice";

// Stands where a checkout button would be while the shop takes no orders
export function OpeningSoon() {
  return (
    <Notice tone="info">
      <p className="font-semibold">Opening soon</p>
      <p>We aren&apos;t taking orders yet. What you added stays in your bag on this device.</p>
    </Notice>
  );
}
