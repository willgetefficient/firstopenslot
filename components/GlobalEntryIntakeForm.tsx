"use client";

import { useMemo, useState } from "react";
import { getVertical } from "@/lib/verticals";

type Props = {
  initialOffice?: string;
  paid?: boolean;
  canceled?: boolean;
};

export function GlobalEntryIntakeForm({ initialOffice = "", paid = false, canceled = false }: Props) {
  const catalog = getVertical("global-entry");
  const centers = useMemo(
    () => catalog.metros.map((metro) => ({ slug: metro.offices[0]?.slug ?? metro.slug, name: metro.name })),
    [catalog.metros],
  );
  const [appointmentType, setAppointmentType] = useState("");
  const [conditionalApproved, setConditionalApproved] = useState<boolean | null>(null);
  const [officeSlugs, setOfficeSlugs] = useState<string[]>(initialOffice ? [initialOffice] : []);
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [phone, setPhone] = useState("");
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [blocked, setBlocked] = useState("");
  const [done, setDone] = useState<{ reference: string; demoMode: boolean } | null>(null);

  function toggleCenter(slug: string) {
    setOfficeSlugs((current) =>
      current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug],
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBlocked("");
    if (!appointmentType) return setError("Choose Global Entry or NEXUS.");
    if (conditionalApproved === null) return setError("Tell us whether the application is conditionally approved.");
    if (conditionalApproved === false) {
      setBlocked(
        "A conditionally approved application is required before interview alerts can start. Finish conditional approval in your Trusted Traveler account first. We do not take payment until then.",
      );
      return;
    }
    if (officeSlugs.length === 0) return setError("Choose at least one enrollment center.");
    if (!dateStart || !dateEnd) return setError("Choose a date window.");
    if (!smsOptIn) return setError("SMS consent is required. We communicate by text.");
    setPending(true);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical: "global-entry",
          appointmentType,
          metroSlug: officeSlugs[0],
          officeSlugs,
          dateStart,
          dateEnd,
          timeOfDay: "any",
          email,
          phone,
          smsOptIn,
          conditionalApproved: true,
          company,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        reference?: string;
        demoMode?: boolean;
        checkoutUrl?: string | null;
        needsConditionalApproval?: boolean;
        message?: string;
      };
      if (data.needsConditionalApproval) {
        setBlocked(data.message || "Conditional approval is required before payment.");
        return;
      }
      if (!response.ok || !data.reference) {
        setError(data.error || "We could not submit the request.");
        return;
      }
      if (data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }
      setDone({ reference: data.reference, demoMode: Boolean(data.demoMode) });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (paid) {
    return (
      <div className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
        <p className="text-sm font-semibold text-good">Payment received</p>
        <h2 className="mt-2 font-display text-3xl text-navy">Watch your texts</h2>
        <p className="mt-3 leading-7 text-muted">
          Stripe confirmed the $29 alert fee. We will text you when a matching interview opens, with a
          direct link. Book it yourself in your Trusted Traveler account. Reply BOOKED after you
          schedule it.
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
        <p className="text-sm font-semibold text-good">Request received</p>
        <h2 className="mt-2 font-display text-3xl text-navy">Watch your texts</h2>
        <p className="mt-3 leading-7 text-muted">
          Reference {done.reference}. We will text you when a matching interview opens. You book it
          yourself in your own Trusted Traveler account.
        </p>
        {done.demoMode ? (
          <p className="mt-3 rounded-xl bg-gold-soft px-4 py-3 text-sm leading-6 text-navy">
            Demo mode is on because Stripe or Twilio is not fully configured. Alerts were saved, and
            no live checkout was started.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-line bg-paper p-5 md:p-7">
      <p className="text-sm font-semibold text-gold">Interview alert intake</p>
      <h2 className="mt-1 font-display text-2xl text-navy">Start $29 interview alerts</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Requires a conditionally approved application. We never ask for Login.gov or TTP passwords.
      </p>
      {canceled ? (
        <p className="mt-3 rounded-xl bg-gold-soft px-4 py-3 text-sm leading-6 text-navy">
          Checkout was canceled. You can submit again when you are ready to pay the $29 alert fee.
        </p>
      ) : null}

      <fieldset className="mt-5">
        <legend className="mb-3 font-semibold text-navy">Application type</legend>
        <div className="grid gap-2">
          {catalog.appointmentTypes.map((type) => (
            <label key={type.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-3">
              <input
                type="radio"
                name="appointmentType"
                checked={appointmentType === type.id}
                onChange={() => setAppointmentType(type.id)}
              />
              {type.label}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="mb-3 font-semibold text-navy">Conditionally approved?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="flex items-center gap-3 rounded-xl border border-line px-3 py-3">
            <input
              type="radio"
              name="conditionalApproved"
              checked={conditionalApproved === true}
              onChange={() => setConditionalApproved(true)}
            />
            Yes
          </label>
          <label className="flex items-center gap-3 rounded-xl border border-line px-3 py-3">
            <input
              type="radio"
              name="conditionalApproved"
              checked={conditionalApproved === false}
              onChange={() => setConditionalApproved(false)}
            />
            No
          </label>
        </div>
      </fieldset>

      {conditionalApproved === false || blocked ? (
        <p className="mt-4 rounded-xl bg-gold-soft px-4 py-3 text-sm leading-6 text-navy">
          {blocked ||
            "A conditionally approved application is required before interview alerts can start. Finish conditional approval in your Trusted Traveler account first. We do not take payment until then."}
        </p>
      ) : null}

      <fieldset className="mt-5">
        <legend className="mb-3 font-semibold text-navy">Preferred enrollment centers</legend>
        <div className="grid gap-2">
          {centers.map((center) => (
            <label key={center.slug} className="flex items-center gap-3 rounded-xl border border-line px-3 py-3">
              <input
                type="checkbox"
                checked={officeSlugs.includes(center.slug)}
                onChange={() => toggleCenter(center.slug)}
              />
              {center.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold text-navy">
          Start date
          <input
            type="date"
            value={dateStart}
            onChange={(event) => setDateStart(event.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-line px-3 font-normal"
          />
        </label>
        <label className="text-sm font-semibold text-navy">
          End date
          <input
            type="date"
            value={dateEnd}
            onChange={(event) => setDateEnd(event.target.value)}
            className="mt-1 h-11 w-full rounded-xl border border-line px-3 font-normal"
          />
        </label>
      </div>

      <label className="mt-5 block text-sm font-semibold text-navy">
        Mobile number
        <input
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="mt-1 h-11 w-full rounded-xl border border-line px-3 font-normal"
          autoComplete="tel"
        />
      </label>
      <label className="mt-3 flex items-start gap-3 text-sm leading-6 text-muted">
        <input
          type="checkbox"
          checked={smsOptIn}
          onChange={(event) => setSmsOptIn(event.target.checked)}
          className="mt-1"
        />
        I agree to receive interview alert texts from First Open Slot. Message and data rates may
        apply. Reply STOP to opt out.
      </label>
      <label className="mt-5 block text-sm font-semibold text-navy">
        Email
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-1 h-11 w-full rounded-xl border border-line px-3 font-normal"
          autoComplete="email"
        />
      </label>
      <input
        type="text"
        value={company}
        onChange={(event) => setCompany(event.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}
      <button
        type="submit"
        disabled={pending || conditionalApproved === false}
        className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-navy px-5 font-semibold text-paper disabled:opacity-60"
      >
        {pending ? "Starting checkout…" : "Pay $29 and start alerts"}
      </button>
      <p className="mt-3 text-sm leading-6 text-muted">
        $29 covers 90 days of texts or until you book, whichever comes first. Full refund if no
        matching slot appears in 90 days. Apple Pay, Google Pay, and Link stay available at checkout.
      </p>
    </form>
  );
}
