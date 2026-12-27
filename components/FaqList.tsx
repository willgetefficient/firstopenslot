import type { Faq } from "@/lib/locations";

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-paper">
      {faqs.map((faq) => (
        <details key={faq.question} className="group px-5 py-4">
          <summary className="cursor-pointer list-none font-semibold text-navy marker:content-none">
            <span className="flex items-start justify-between gap-4">
              {faq.question}
              <span className="text-gold group-open:hidden">+</span>
              <span className="hidden text-gold group-open:inline">–</span>
            </span>
          </summary>
          <p className="mt-3 text-[1.02rem] leading-7 text-muted">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
