import type { Metadata } from "next";
import { Notices } from "@/components/community/Notices";
export const metadata: Metadata = { title: "Notifications", robots: { index: false } };
export default function Page() { return <Notices />; }
