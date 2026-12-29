import { pageMetadata } from "@/lib/seo";
import { BRAND, DISCLAIMER } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Independent Concierge Disclaimer",
  description: `${BRAND} is not affiliated with Texas DPS, CBP, FLHSMV, NJMVC, or any government agency. Read the independent concierge disclaimer.`,
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl text-navy">Disclaimer</h1>
      <div className="mt-6 space-y-5 leading-7 text-muted">
        <p className="text-lg text-navy">{DISCLAIMER}</p>
        <p>
          First Open Slot does not issue driver licenses, administer road tests, conduct Trusted
          Traveler interviews, or control government appointment inventory. Office addresses, hours,
          fees, and document rules can change. Always confirm details on the official agency website
          before you travel.
        </p>
        <p>
          Wait times on this site are typical estimates, not live government data. A sooner
          appointment depends on cancellations and on your ability to accept the slot we text you
          about. We never hoard or resell slots.
        </p>
        <p>
          Nothing on this site is legal advice. For official instructions, use the agency scheduler
          for the service you are booking. Questions about this concierge can go to
          support@firstopenslot.com.
        </p>
      </div>
    </main>
  );
}
