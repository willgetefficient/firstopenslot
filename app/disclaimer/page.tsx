import { pageMetadata } from "@/lib/seo";
import { BRAND, DISCLAIMER } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Independent Concierge Disclaimer",
  description: `${BRAND} is not affiliated with the Texas Department of Public Safety. Read the independent concierge disclaimer.`,
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-display text-4xl text-navy">Disclaimer</h1>
      <div className="mt-6 space-y-5 leading-7 text-muted">
        <p className="text-lg text-navy">{DISCLAIMER}</p>
        <p>
          First Open Slot does not issue driver licenses, administer road tests, or control DPS
          appointment inventory. Office addresses, hours, fees, and document rules can change. Always
          confirm details on the official Texas DPS website before you travel.
        </p>
        <p>
          Wait times on this site are typical estimates, not live DPS data. A sooner appointment
          depends on cancellations and on your ability to accept the slot we text you about.
        </p>
        <p>
          Nothing on this site is legal advice. For official instructions, use dps.texas.gov and the
          DPS appointment scheduler. Questions about this concierge can go to
          support@firstopenslot.com.
        </p>
      </div>
    </main>
  );
}
