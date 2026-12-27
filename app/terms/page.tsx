import { pageMetadata } from "@/lib/seo";
import { BRAND, DISCLAIMER } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: `Terms for using the ${BRAND} Texas DPS appointment concierge, including the $39 pay-on-confirmation fee and SMS terms.`,
  path: "/terms",
});

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl text-navy">Terms of service</h1>
      <p className="mt-4 leading-7 text-muted">Last updated December 26, 2026.</p>
      <div className="mt-6 space-y-5 leading-7 text-muted">
        <p>{DISCLAIMER}</p>
        <p>
          By submitting a request, you ask {BRAND} to watch for Texas DPS appointment openings that
          match the offices and dates you chose. We do not guarantee that a slot will appear.
        </p>
        <h2 className="font-display text-2xl text-navy">Booking</h2>
        <p>
          We book appointments in your name on the official DPS scheduler. We do not hoard
          appointments or sell slots. You must reply with the DPS one-time verification code when we
          text you. If you do not reply in time, the opening may be taken by someone else.
        </p>
        <h2 className="font-display text-2xl text-navy">Fee</h2>
        <p>
          The concierge fee is a flat $39, due only after an appointment is confirmed. DPS fees are
          separate. If no appointment is confirmed, the concierge fee is not charged. When card
          processing is enabled, a card may be saved as a hold and charged only after confirmation.
        </p>
        <h2 className="font-display text-2xl text-navy">Your responsibilities</h2>
        <p>
          You are responsible for eligibility, documents, the vehicle, arriving on time, and
          following DPS rules. A confirmed appointment can still be refused at the office if DPS
          requirements are not met.
        </p>
        <h2 className="font-display text-2xl text-navy">SMS</h2>
        <p>
          Texts are part of the service. Reply STOP to opt out. Opting out may prevent us from
          completing a booking that depends on the verification-code relay.
        </p>
        <h2 className="font-display text-2xl text-navy">Limitation</h2>
        <p>
          The service is provided as a scheduling aid. We are not responsible for DPS system
          outages, office closures, examiner decisions, or changes to government requirements.
        </p>
      </div>
    </main>
  );
}
