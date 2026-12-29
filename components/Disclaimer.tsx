import { DISCLAIMER } from "@/lib/site";

export function Disclaimer({ tone = "default" }: { tone?: "default" | "onDark" }) {
  return (
    <p className={tone === "onDark" ? "text-sm leading-6 text-paper/90" : "text-sm leading-6 text-navy/80"}>
      {DISCLAIMER}
    </p>
  );
}
