import type { Metadata } from "next";
import { Shell } from "@/components/shell";

export const metadata: Metadata = { title: { default: "Back-office", template: "%s | Back-office CoeurUni" }, robots: { index: false, follow: false } };
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
