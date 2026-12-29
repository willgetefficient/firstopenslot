"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getVertical, type VerticalId } from "@/lib/verticals";

const TIMES = [
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "any", label: "Any" },
  { id: "asap-day-of", label: "ASAP / day-of" },
] as const;

type Props = {
  vertical?: VerticalId;
  initialMetro?: string;
  initialOffice?: string;
  compact?: boolean;
};

export function IntakeForm({
  vertical = "texas-dps",
  initialMetro = "",
  initialOffice = "",
  compact = false,
}: Props) {
  const catalog = getVertical(vertical);
  const [step, setStep] = useState(1);
  const [appointmentType, setAppointmentType] = useState("");
  const [metroSlug, setMetroSlug] = useState(initialMetro);
  const [officeSlugs, setOfficeSlugs] = useState<string[]>(initialOffice ? [initialOffice] : []);
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [timeOfDay, setTimeOfDay] = useState<(typeof TIMES)[number]["id"]>("any");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [smsOptIn, setSmsOptIn] = useState(false);
  const [notes, setNotes] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ reference: string; demoMode: boolean; cardSaved: boolean } | null>(null);
  const [checkoutSetup, setCheckoutSetup] = useState<{
    reference: string;
    payToken: string;
  } | null>(null);
  const [textStatus, setTextStatus] = useState("");
  const [textPending, setTextPending] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (done) successRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [done]);

  const officeChoices = useMemo(() => {
    const metro = catalog.metros.find((item) => item.slug === metroSlug);
    return metro?.offices.map((office) => ({ slug: office.slug, name: office.shortName })) ?? [];
  }, [catalog.metros, metroSlug]);

  const locationLabel = vertical === "global-entry" ? "Enrollment center" : "Preferred location";
  const officeLabel =
    vertical === "global-entry"
      ? "Enrollment center"
      : vertical === "texas-dps"
        ? "Up to 3 DPS offices"
        : "Up to 3 offices";

  function toggleOffice(slug: string) {
    setOfficeSlugs((current) => {
      if (current.includes(slug)) return current.filter((item) => item !== slug);
      if (current.length >= 3) return current;
      return [...current, slug];
    });
  }

  function next() {
    setError("");
    if (step === 1 && !appointmentType) return setError("Choose an appointment type.");
    if (step === 2 && (!metroSlug || officeSlugs.length === 0)) {
      return setError("Choose a location and at least one office.");
    }
    if (step === 3 && (!dateStart || !dateEnd)) return setError("Choose a date window.");
    setStep((value) => Math.min(4, value + 1));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!smsOptIn) {
      setError("SMS consent is required. We communicate by text.");
      return;
    }
    setPending(true);
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical,
          appointmentType,
          metroSlug,
          officeSlugs,
          dateStart,
          dateEnd,
          timeOfDay,
          fullName,
          email,
          phone,
          smsOptIn,
          notes,
          company,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        reference?: string;
        demoMode?: boolean;
        checkout?: boolean;
        payToken?: string | null;
      };
      if (!response.ok || !data.reference) {
        setError(data.error || "We could not submit the request.");
        return;
      }
      if (data.checkout && data.payToken) {
        setCheckoutSetup({
          reference: data.reference,
          payToken: data.payToken,
        });
        return;
      }
      setDone({ reference: data.reference, demoMode: Boolean(data.demoMode), cardSaved: false });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (checkoutSetup) {
    const checkoutHref = `/pay/${encodeURIComponent(checkoutSetup.reference)}?t=${encodeURIComponent(checkoutSetup.payToken)}`;
    return (
      <div className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
        <p className="text-sm font-semibold text-good">Request received</p>
        <h2 className="mt-2 font-display text-3xl text-navy">Save a payment method</h2>
        <p className="mt-3 leading-7 text-muted">
          Reference {checkoutSetup.reference}. Apple Pay, Google Pay, Link, or a card can be saved now.
          $0 is charged today. The $39 fee is due only after the appointment is confirmed.
        </p>
        <a
          href={checkoutHref}
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-navy px-5 text-center font-semibold text-paper"
        >
          Save payment method with Apple Pay / Link / Card — $0 today
        </a>
        <button
          type="button"
          disabled={textPending}
          className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-full border border-line px-5 font-semibold text-navy disabled:opacity-60"
          onClick={async () => {
            setTextStatus("");
            setTextPending(true);
            try {
              const response = await fetch("/api/requests/send-link", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ requestId: checkoutSetup.reference, token: checkoutSetup.payToken }),
              });
              const data = (await response.json()) as { error?: string };
              if (!response.ok) throw new Error(data.error || "Could not send the link.");
              setTextStatus("Check your texts for the payment-method link.");
            } catch (error) {
              setTextStatus(error instanceof Error ? error.message : "Could not send the link.");
            } finally {
              setTextPending(false);
            }
          }}
        >
          {textPending ? "Sending…" : "Text me this link to finish on my phone"}
        </button>
        {textStatus ? <p className="mt-3 text-sm leading-6 text-muted">{textStatus}</p> : null}
        <p className="mt-4 text-sm leading-6 text-muted">{catalog.disclaimer}</p>
      </div>
    );
  }

  if (done) {
    return (
      <div ref={successRef} className="scroll-mt-28 rounded-3xl border border-line bg-paper p-6 shadow-sm">
        <p className="text-sm font-semibold text-good">Request received</p>
        <h2 className="mt-2 font-display text-3xl text-navy">Watch your texts</h2>
        <p className="mt-3 leading-7 text-muted">
          Reference {done.reference}. We will text the mobile number you entered when a matching slot
          opens. Reply with the {catalog.codeNoun} so we can lock it in your name.
        </p>
        {done.cardSaved ? (
          <p className="mt-3 leading-7 text-navy">Card saved — $0 charged today</p>
        ) : (
          <p className="mt-3 leading-7 text-muted">
            You pay $39 only after the appointment is confirmed. Nothing was charged when you submitted
            this form.
          </p>
        )}
        {done.demoMode ? (
          <p className="mt-3 rounded-xl bg-gold-soft px-4 py-3 text-sm leading-6 text-navy">
            Demo mode is on because Stripe or Twilio is not fully configured. The request was saved,
            and no live text or card hold was sent.
          </p>
        ) : null}
        <p className="mt-4 text-sm leading-6 text-muted">{catalog.disclaimer}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={`rounded-3xl border border-line bg-paper p-5 ${compact ? "" : "md:p-7"}`}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gold">SMS intake</p>
          <h2 className="font-display text-2xl text-navy">{catalog.bookHeadline}</h2>
        </div>
        <p className="text-sm text-muted">Step {step} of 4</p>
      </div>

      {step === 1 ? (
        <fieldset>
          <legend className="mb-3 font-semibold text-navy">Appointment type</legend>
          <div className="grid gap-2">
            {catalog.appointmentTypes.map((type) => (
              <label key={type.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-3">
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
      ) : null}

      {step === 2 ? (
        <div className="space-y-4">
          <label className="block">
            <span className="mb-2 block font-semibold text-navy">{locationLabel}</span>
            <select
              className="w-full rounded-xl border border-line bg-cream px-3 py-3"
              value={metroSlug}
              onChange={(event) => {
                const nextMetro = event.target.value;
                setMetroSlug(nextMetro);
                const metro = catalog.metros.find((item) => item.slug === nextMetro);
                setOfficeSlugs(metro && metro.offices.length === 1 ? [metro.offices[0].slug] : []);
              }}
            >
              <option value="">Choose a location</option>
              {catalog.metros.map((metro) => (
                <option key={metro.slug} value={metro.slug}>
                  {metro.name}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend className="mb-2 font-semibold text-navy">{officeLabel}</legend>
            <div className="grid gap-2">
              {officeChoices.map((office) => (
                <label key={office.slug} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-3">
                  <input
                    type="checkbox"
                    checked={officeSlugs.includes(office.slug)}
                    onChange={() => toggleOffice(office.slug)}
                  />
                  {office.name}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block font-semibold text-navy">Earliest date</span>
              <input
                type="date"
                className="w-full rounded-xl border border-line bg-cream px-3 py-3"
                value={dateStart}
                onChange={(event) => setDateStart(event.target.value)}
              />
            </label>
            <label className="block">
              <span className="mb-2 block font-semibold text-navy">Latest date</span>
              <input
                type="date"
                className="w-full rounded-xl border border-line bg-cream px-3 py-3"
                value={dateEnd}
                onChange={(event) => setDateEnd(event.target.value)}
              />
            </label>
          </div>
          <fieldset>
            <legend className="mb-2 font-semibold text-navy">Time of day</legend>
            <div className="grid grid-cols-2 gap-2">
              {TIMES.map((time) => (
                <label key={time.id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-line px-3 py-3">
                  <input
                    type="radio"
                    name="timeOfDay"
                    checked={timeOfDay === time.id}
                    onChange={() => setTimeOfDay(time.id)}
                  />
                  {time.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-4">
          <label className="block">
            <span className="mb-2 block font-semibold text-navy">Full name</span>
            <input
              className="w-full rounded-xl border border-line bg-cream px-3 py-3"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              autoComplete="name"
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block font-semibold text-navy">Email</span>
            <input
              type="email"
              className="w-full rounded-xl border border-line bg-cream px-3 py-3"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block font-semibold text-navy">Mobile phone</span>
            <input
              type="tel"
              className="w-full rounded-xl border border-line bg-cream px-3 py-3"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              autoComplete="tel"
              required
            />
          </label>
          <label className="flex items-start gap-3 rounded-xl border border-line bg-cream px-4 py-3 text-sm leading-6">
            <input
              type="checkbox"
              className="mt-1"
              checked={smsOptIn}
              onChange={(event) => setSmsOptIn(event.target.checked)}
            />
            <span>
              I agree to receive SMS texts from First Open Slot about this request, including booking
              updates and the relay of a {catalog.codeNoun}. Message and data rates may
              apply. Reply STOP to opt out. Consent is not a condition of any government service.
            </span>
          </label>
          <label className="block">
            <span className="mb-2 block font-semibold text-navy">Notes (optional)</span>
            <textarea
              className="min-h-24 w-full rounded-xl border border-line bg-cream px-3 py-3"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={1000}
            />
          </label>
          <div className="hidden" aria-hidden="true">
            <label>
              Company
              <input value={company} onChange={(event) => setCompany(event.target.value)} tabIndex={-1} />
            </label>
          </div>
          <p className="text-sm leading-6 text-muted">
            We do not ask for Social Security digits on this form. If booking requires those
            details, we request them securely only when we are ready to lock a slot.
          </p>
          <p className="text-sm leading-6 text-muted">{catalog.disclaimer}</p>
          <p className="text-sm leading-6 text-navy">
            Pay-on-confirmation: the $39 fee is due only after your appointment is confirmed. A card
            hold is used only when Stripe is configured.
          </p>
        </div>
      ) : null}

      {error ? <p className="mt-4 text-sm font-medium text-red-800">{error}</p> : null}

      <div className="mt-6 flex gap-3">
        {step > 1 ? (
          <button
            type="button"
            className="h-12 flex-1 rounded-full border border-line font-semibold text-navy"
            onClick={() => setStep((value) => value - 1)}
          >
            Back
          </button>
        ) : null}
        {step < 4 ? (
          <button type="button" className="h-12 flex-1 rounded-full bg-navy font-semibold text-paper" onClick={next}>
            Continue
          </button>
        ) : (
          <button
            type="submit"
            disabled={pending}
            className="h-12 flex-1 rounded-full bg-navy font-semibold text-paper disabled:opacity-60"
          >
            {pending ? "Sending…" : "Submit request"}
          </button>
        )}
      </div>
    </form>
  );
}
