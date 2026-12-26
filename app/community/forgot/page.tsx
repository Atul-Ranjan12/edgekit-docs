import type { Metadata } from "next";
import { ForgotForm } from "@/components/community/Reset";
export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };
export default function Page() { return <ForgotForm />; }
