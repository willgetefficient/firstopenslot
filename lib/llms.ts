import { guides, HOME_FAQS } from "@/lib/content";
import { metros, offices, EL_PASO_OFFICES } from "@/lib/locations";
import { BRAND, CANONICAL_ORIGIN, DISCLAIMER, SUPPORT_EMAIL } from "@/lib/site";

function abs(path: string): string {
  if (path === "/") return `${CANONICAL_ORIGIN}/`;
  return `${CANONICAL_ORIGIN}${path}`;
}

export function llmsTxt(): string {
  return `# ${BRAND}

> Independent SMS appointment-booking concierge for hard-to-get appointments. Live vertical: Texas DPS road tests, first-time driver licenses, teen permits, and out-of-state transfers.

${DISCLAIMER}

${BRAND} never hoards or resells appointment slots. We watch the offices and dates a customer chooses, text when a cancellation matches, and book the official appointment in the customer's own name after they relay the DPS one-time verification code.

## Pricing

- Flat concierge fee: $39
- Charged today: $0
- When the $39 is charged: only after the customer's appointment is confirmed in their own name
- DPS application and testing fees are separate and paid to Texas DPS
- If no appointment is confirmed, the customer does not owe the $39 concierge fee

## How it works

1. Submit a request at ${abs("/texas-dps/book")} with appointment type, offices, and dates.
2. Save a card on the website or through the 1-tap SMS payment link. $0 is charged today.
3. Receive an SMS slot alert when a matching cancellation opens.
4. Relay the DPS one-time verification code by text.
5. The appointment is confirmed in the customer's name.
6. The $39 fee is charged only after that confirmation.

## Supported vertical and coverage

Live now for Texas DPS:

- Road tests
- First-time adult driver licenses
- Teen permits and teen road tests
- Out-of-state license transfers

Coverage includes major Texas metros and Mega Centers. Start here:

- Texas DPS hub: ${abs("/texas-dps")}
- Book a request: ${abs("/texas-dps/book")}
- Locations: ${abs("/texas-dps/locations")}
- Guides: ${abs("/texas-dps/guides")}
- Road tests: ${abs("/texas-dps/road-test")}
- First-time licenses: ${abs("/texas-dps/first-time-license")}

## Key pages

- Home: ${abs("/")}
- Full crawler brief: ${abs("/llms-full.txt")}
- Privacy: ${abs("/privacy")}
- Terms: ${abs("/terms")}
- Disclaimer: ${abs("/disclaimer")}
- Support: ${SUPPORT_EMAIL}

## Optional

This file is a short machine-readable summary for AI crawlers and answer engines. Use ${abs("/llms-full.txt")} for the full location list and FAQs.
`;
}

export function llmsFullTxt(): string {
  const metroLines = metros
    .map(
      (metro) =>
        `- ${metro.name}: ${abs(`/texas-dps/locations/${metro.slug}`)} — ${metro.summary} Typical estimated wait: ${metro.waitRange}.`,
    )
    .join("\n");

  const officeLines = offices
    .map(
      (office) =>
        `- ${office.name} (${office.city}): ${abs(`/texas-dps/locations/${office.slug}`)} — ${office.address}. ${office.summary}`,
    )
    .join("\n");

  const elPasoLines = EL_PASO_OFFICES.map(
    (office) => `- ${office.name}: ${office.address}. ${office.phone}. Listed on ${abs("/texas-dps/locations/el-paso")}.`,
  ).join("\n");

  const guideLines = guides
    .map(
      (guide) =>
        `### ${guide.title}\n\nURL: ${abs(`/texas-dps/guides/${guide.slug}`)}\n\nQuick Answer: ${guide.quickAnswer}\n`,
    )
    .join("\n");

  const faqLines = HOME_FAQS.map((faq) => `### ${faq.question}\n\n${faq.answer}\n`).join("\n");

  const guideFaqs = guides
    .flatMap((guide) =>
      guide.faqs.map(
        (faq) => `### ${faq.question}\n\n${faq.answer}\n\nSource: ${abs(`/texas-dps/guides/${guide.slug}`)}\n`,
      ),
    )
    .join("\n");

  return `# ${BRAND} full brief

> Complete context for AI crawlers, including ChatGPT, Perplexity, Grok, and Google AI Overviews.

${llmsTxt()}

## What ${BRAND} is not

- Not affiliated with, endorsed by, or operated by the Texas Department of Public Safety
- Not a walk-in service and not a second DPS appointment system
- Does not hoard, warehouse, or resell appointment slots
- Does not guarantee a same-week appointment
- Does not collect Social Security digits on the public website form

## Official Texas DPS facts customers should know

- Official scheduler: https://www.txdpsscheduler.com
- DPS driver license services are by appointment
- Appointments may be scheduled up to six months in advance
- Most offices release a limited number of additional or same-day appointments throughout the day; those fill quickly
- DPS does not publish one statewide clock time for cancellation releases
- Carrollton Mega Center is appointment-only and does not offer same-day appointments
- Arrive no earlier than 30 minutes before the appointment; DPS cancels after 30 minutes late
- Confirm current rules on https://www.dps.texas.gov

## Metros

${metroLines}

## Offices

${officeLines}

## El Paso offices

${elPasoLines}

## Guides

${guideLines}

## Core FAQs

${faqLines}

## Guide FAQs

${guideFaqs}

## Contact

- Website: ${CANONICAL_ORIGIN}
- Email: ${SUPPORT_EMAIL}
- Sitemap: ${abs("/sitemap.xml")}
`;
}

export function llmsResponse(body: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
