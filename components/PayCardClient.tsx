"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { DISCLAIMER } from "@/lib/site";

const CardOnFileForm = dynamic(
  () => import("@/components/CardOnFileForm").then((mod) => mod.CardOnFileForm),
  { ssr: false },
);

type PayState =
  | { status: "loading" }
  | { status: "error"; message: string; invalid: boolean }
  | {
      status: "saved";
      requestId: string;
      already: boolean;
    }
  | {
      status: "ready";
      requestId: string;
      firstName: string;
      serviceLabel: string;
      place: string;
      clientSecret: string;
      publishableKey: string;
      setupIntentId: string;
      token: string;
    };

export function PayCardClient({ requestId, token }: { requestId: string; token: string }) {
  const [state, setState] = useState<PayState>(
    token
      ? { status: "loading" }
      : { status: "error", message: "This payment link is invalid.", invalid: true },
  );

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    fetch(`/api/pay/${encodeURIComponent(requestId)}?t=${encodeURIComponent(token)}`)
      .then(async (response) => {
        const data = (await response.json()) as {
          error?: string;
          saved?: boolean;
          requestId?: string;
          firstName?: string;
          serviceLabel?: string;
          place?: string;
          clientSecret?: string;
          publishableKey?: string;
          setupIntentId?: string;
        };
        if (cancelled) return;
        if (!response.ok || !data.requestId) {
          setState({
            status: "error",
            message: data.error || "This payment link is invalid.",
            invalid: response.status === 404,
          });
          return;
        }
        if (data.saved) {
          setState({ status: "saved", requestId: data.requestId, already: true });
          return;
        }
        if (!data.clientSecret || !data.publishableKey || !data.setupIntentId) {
          setState({
            status: "error",
            message: "Card setup is not available right now.",
            invalid: false,
          });
          return;
        }
        setState({
          status: "ready",
          requestId: data.requestId,
          firstName: data.firstName || "there",
          serviceLabel: data.serviceLabel || "Texas DPS appointment",
          place: data.place || "Texas DPS",
          clientSecret: data.clientSecret,
          publishableKey: data.publishableKey,
          setupIntentId: data.setupIntentId,
          token,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setState({ status: "error", message: "Could not open this payment link.", invalid: false });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestId, token]);

  if (state.status === "loading") {
    return <p className="text-muted">Opening your card link…</p>;
  }

  if (state.status === "error") {
    return (
      <div className="rounded-3xl border border-line bg-paper p-6">
        <h1 className="font-display text-3xl text-navy">
          {state.invalid ? "Link unavailable" : "Card setup unavailable"}
        </h1>
        <p className="mt-3 leading-7 text-muted">{state.message}</p>
      </div>
    );
  }

  if (state.status === "saved") {
    return (
      <div className="rounded-3xl border border-line bg-paper p-6 shadow-sm">
        <p className="text-sm font-semibold text-good">
          {state.already ? "Card already saved — $0 charged today" : "Card saved — $0 charged today"}
        </p>
        <h1 className="mt-2 font-display text-3xl text-navy">You are all set</h1>
        <p className="mt-3 leading-7 text-muted">
          Reference {state.requestId}. We will text you when a matching DPS slot opens.
        </p>
        <p className="mt-4 text-sm leading-6 text-muted">{DISCLAIMER}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-gold">First Open Slot</p>
        <h1 className="mt-2 font-display text-3xl text-navy">Hi {state.firstName}</h1>
        <p className="mt-2 leading-7 text-muted">
          {state.serviceLabel} · {state.place}
        </p>
      </div>
      <CardOnFileForm
        clientSecret={state.clientSecret}
        publishableKey={state.publishableKey}
        reference={state.requestId}
        eyebrow="Save your card"
        returnPath={`/pay/${state.requestId}?t=${encodeURIComponent(state.token)}`}
        onSaved={async (setupIntentId) => {
          const response = await fetch(`/api/pay/${encodeURIComponent(state.requestId)}/complete`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ t: state.token, setupIntentId: setupIntentId || state.setupIntentId }),
          });
          if (!response.ok) {
            throw new Error("Could not record the saved card.");
          }
          setState({ status: "saved", requestId: state.requestId, already: false });
        }}
      />
    </div>
  );
}
