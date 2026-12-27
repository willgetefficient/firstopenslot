"use client";

import { FormEvent, useMemo, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe, type Stripe } from "@stripe/stripe-js";

const stripePromises = new Map<string, Promise<Stripe | null>>();

function stripePromiseFor(publishableKey: string): Promise<Stripe | null> {
  const existing = stripePromises.get(publishableKey);
  if (existing) return existing;
  const created = loadStripe(publishableKey);
  stripePromises.set(publishableKey, created);
  return created;
}

function CardFields({
  reference,
  returnPath,
  onSaved,
  onTextLink,
}: {
  reference: string;
  returnPath: string;
  onSaved: (setupIntentId: string) => void | Promise<void>;
  onTextLink?: () => Promise<void>;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [textStatus, setTextStatus] = useState("");
  const [textPending, setTextPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!stripe || !elements) return;
    setError("");
    setPending(true);
    try {
      const result = await stripe.confirmSetup({
        elements,
        redirect: "if_required",
        confirmParams: {
          return_url: `${window.location.origin}${returnPath}`,
        },
      });
      if (result.error) {
        setError(result.error.message || "Check the card details and try again.");
        return;
      }
      if (result.setupIntent?.status === "succeeded") {
        await onSaved(result.setupIntent.id);
        return;
      }
      setError("The card was not saved. Try again.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Card setup failed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function textLink() {
    if (!onTextLink) return;
    setTextStatus("");
    setTextPending(true);
    try {
      await onTextLink();
      setTextStatus("Link sent. Check your texts.");
    } catch (caught) {
      setTextStatus(caught instanceof Error ? caught.message : "Could not send the link.");
    } finally {
      setTextPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <PaymentElement />
      {error ? <p className="text-sm font-medium text-red-800">{error}</p> : null}
      <button
        type="submit"
        disabled={!stripe || pending}
        className="h-12 w-full rounded-full bg-navy font-semibold text-paper disabled:opacity-60"
      >
        {pending ? "Saving card…" : "Save card"}
      </button>
      {onTextLink ? (
        <button
          type="button"
          onClick={textLink}
          disabled={textPending}
          className="h-12 w-full rounded-full border border-line font-semibold text-navy disabled:opacity-60"
        >
          {textPending ? "Sending link…" : "Text me this link to finish on my phone"}
        </button>
      ) : null}
      {textStatus ? <p className="text-sm leading-6 text-muted">{textStatus}</p> : null}
      <p className="sr-only">Reference {reference}</p>
    </form>
  );
}

export function CardOnFileForm({
  clientSecret,
  publishableKey,
  reference,
  onSaved,
  onTextLink,
  eyebrow = "Step 2",
  returnPath,
}: {
  clientSecret: string;
  publishableKey: string;
  reference: string;
  onSaved: (setupIntentId: string) => void | Promise<void>;
  onTextLink?: () => Promise<void>;
  eyebrow?: string;
  returnPath?: string;
}) {
  const stripePromise = useMemo(() => stripePromiseFor(publishableKey), [publishableKey]);
  const resolvedReturnPath =
    returnPath ?? `/texas-dps/book?reference=${encodeURIComponent(reference)}`;

  return (
    <div className="rounded-3xl border border-line bg-paper p-5 shadow-sm sm:p-6">
      <p className="text-sm font-semibold text-gold">{eyebrow}</p>
      <h2 className="mt-2 font-display text-3xl text-navy">Save a card</h2>
      <p className="mt-3 leading-7 text-navy">$0 charged today — $39 only when we book your appointment</p>
      <p className="mt-2 text-sm leading-6 text-muted">
        Reference {reference}. We save the card now and charge the $39 fee only after the appointment
        is confirmed.
      </p>
      <div className="mt-5">
        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            appearance: {
              theme: "stripe",
              variables: {
                colorPrimary: "#10233f",
                colorBackground: "#fffdf8",
                colorText: "#1c2838",
                borderRadius: "12px",
              },
            },
          }}
        >
          <CardFields
            reference={reference}
            returnPath={resolvedReturnPath}
            onSaved={onSaved}
            onTextLink={onTextLink}
          />
        </Elements>
      </div>
    </div>
  );
}
