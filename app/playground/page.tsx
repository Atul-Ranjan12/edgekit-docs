import type { Metadata } from "next";
import { PlaygroundLoader } from "@/components/playground/Loader";

export const metadata: Metadata = {
  title: "Playground",
  description: "Write a crypto strategy, test it on real data, and try to kill it. Python, data and results all stay in your browser.",
};

export default function Page() {
  return <PlaygroundLoader />;
}
