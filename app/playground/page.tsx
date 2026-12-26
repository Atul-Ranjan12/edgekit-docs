import type { Metadata } from "next";
import { PlaygroundLoader } from "@/components/playground/Loader";

export const metadata: Metadata = {
  title: "Playground",
  description: "Describe a trading strategy, research it, watch it trade on real crypto, stock and forex history, stress-test it and size it for your account. Everything stays in your browser.",
};

export default function Page() {
  return (
    <>
      <span hidden data-playground /> {/* globals.css brightens the light theme on this page only */}
      <PlaygroundLoader />
    </>
  );
}
