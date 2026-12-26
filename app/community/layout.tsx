import type { Metadata } from "next";
import { Shell } from "@/components/community/Shell";

export const metadata: Metadata = { title: { default: "Community", template: "%s · edgekit community" }, description: "A social feed for traders and quants who test their ideas: market analysis, charts, and backtest reports shared straight from the edgekit playground. Open to read, free to join." };
export default function Layout({ children }: { children: React.ReactNode }) { return <Shell>{children}</Shell>; }
