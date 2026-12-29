import { pageMetadata } from "@/lib/seo";
import { BRAND, DISCLAIMER } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description: `Terms for using ${BRAND}, including the $39 pay-on-confirmation fee, the $29 Global Entry alert fee, and SMS terms.`,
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
          By submitting a request, you ask {BRAND} to watch for appointment openings that match the
          locations and dates you chose. We do not guarantee that a slot will appear.
        </p>
        <h2 className="font-display text-2xl text-navy">Booking</h2>
        <p>
          For Texas DPS, Florida DHSMV, and New Jersey MVC, we book appointments in your name on the
          official agency scheduler. We do not hoard appointments or sell slots. You must reply with
          the one-time verification code when we text you. If you do not reply in time, the opening
          may be taken by someone else.
        </p>
        <p>
          For Global Entry and NEXUS, we monitor CBP enrollment-center availability and text you when
          a matching interview opens, with a direct link. You book the interview yourself in your own
          Trusted Traveler account. We do not sign in or book for you, and we never collect Login.gov
          or TTP credentials. A conditionally approved application is required.
        </p>
        <h2 className="font-display text-2xl text-navy">Fee</h2>
        <p>
          For Texas DPS, Florida DHSMV, and New Jersey MVC, the concierge fee is a flat $39, due only
          after an appointment is confirmed. Government fees are separate. If no appointment is
          confirmed, the concierge fee is not charged. When card processing is enabled, a card may be
          saved as a hold and charged only after confirmation.
        </p>
        <p>
          For Global Entry and NEXUS, the alert fee is a one-time $29 paid upfront through Stripe
          Checkout. It covers 90 days of text alerts or until you book, whichever comes first. If no
          slot matching your chosen centers and date window appears in 90 days, the fee is refunded
          in full.
        </p>
        <h2 className="font-display text-2xl text-navy">Your responsibilities</h2>
        <p>
          You are responsible for eligibility, documents, the vehicle, arriving on time, and
          following agency rules. A confirmed appointment can still be refused if government
          requirements are not met.
        </p>
        <h2 className="font-display text-2xl text-navy">SMS</h2>
        <p>
          Texts are part of the service. Reply STOP to opt out. Opting out may prevent us from
          completing a booking that depends on the verification-code relay.
        </p>
        <h2 className="font-display text-2xl text-navy">Limitation</h2>
        <p>
          The service is provided as a scheduling aid. We are not responsible for government system
          outages, office closures, examiner or officer decisions, or changes to official
          requirements.
        </p>
      </div>
    </main>
  );
}
