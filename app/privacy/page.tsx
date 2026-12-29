import { pageMetadata } from "@/lib/seo";
import { BRAND, DISCLAIMER } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${BRAND} collects, uses, and texts about appointment requests. SMS consent, retention, and your choices.`,
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl text-navy">Privacy policy</h1>
      <p className="mt-4 leading-7 text-muted">Last updated December 26, 2026.</p>
      <div className="mt-6 space-y-5 leading-7 text-muted">
        <p>{DISCLAIMER}</p>
        <p>
          {BRAND} collects the details you submit on the intake form. Texas DPS, Florida DHSMV, and
          New Jersey MVC requests include appointment type, preferred metro and offices, date window,
          name, email, mobile number, SMS consent, and optional notes. Global Entry and NEXUS alert
          requests include application type, conditional-approval status, preferred enrollment
          centers, date window, email, mobile number, and SMS consent. We do not collect Login.gov or
          Trusted Traveler passwords. We use that information to watch for openings and text you.
          Texas, Florida, and New Jersey bookings are completed in your name after you relay a
          verification code. Global Entry and NEXUS customers book the interview themselves.
        </p>
        <h2 className="font-display text-2xl text-navy">SMS</h2>
        <p>
          We communicate by text. If you opt in, we send booking updates and messages needed to
          relay a one-time verification code. Message frequency varies. Message and data rates
          may apply. Reply STOP to opt out and HELP for help. Consent is not a condition of purchase
          of any government service. We do not sell mobile numbers or share them with third parties
          for their marketing.
        </p>
        <h2 className="font-display text-2xl text-navy">What we do not collect on the public form</h2>
        <p>
          The public form does not ask for Social Security digits, driver license numbers, Login.gov
          passwords, Trusted Traveler passwords, or payment card numbers. Card details, when Stripe
          is enabled, are handled by Stripe.
        </p>
        <h2 className="font-display text-2xl text-navy">Processors</h2>
        <p>
          We may use hosting, database, SMS, and payment processors to operate the service. Those
          processors receive only what they need to perform that function.
        </p>
        <h2 className="font-display text-2xl text-navy">Retention and requests</h2>
        <p>
          We keep request records as long as needed to complete the concierge service, handle
          payment disputes, and meet legal obligations. To ask what we hold, or to request deletion
          where the law allows, email support@firstopenslot.com or reply to our text.
        </p>
      </div>
    </main>
  );
}
