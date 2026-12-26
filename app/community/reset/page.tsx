import type { Metadata } from "next";
import { ResetForm } from "@/components/community/Reset";
export const metadata: Metadata = { title: "Choose a password", robots: { index: false } };
export default function Page() { return <ResetForm />; }
