import type { Metadata } from "next";
import { AuthForm } from "@/components/community/Auth";
export const metadata: Metadata = { title: "Join", robots: { index: false } };
export default function Page() { return <AuthForm mode="join" />; }
