const CONCIERGE_STEPS = [
  {
    title: "Pick locations and dates",
    body: "Tell us the appointment type, up to three offices or enrollment centers, and the date window that works.",
  },
  {
    title: "We watch and text you",
    body: "We monitor cancellations and send an SMS when a matching slot opens. No daily refreshing required.",
  },
  {
    title: "Reply with the verification code",
    body: "Text back the one-time verification code. We lock the appointment in your name.",
  },
  {
    title: "Pay $39 only if confirmed",
    body: "The flat fee is due only after the appointment is confirmed. No slot, no concierge fee.",
  },
];

const ALERT_STEPS = [
  {
    title: "Confirm approval and pick centers",
    body: "A conditionally approved Global Entry or NEXUS application is required. Choose the enrollment centers and date window that work.",
  },
  {
    title: "Pay the $29 alert fee",
    body: "Checkout is upfront. The fee covers 90 days of texts or until you book, whichever comes first.",
  },
  {
    title: "We text the opening",
    body: "We monitor CBP enrollment-center availability and text you the moment a matching interview opens, with a direct link.",
  },
  {
    title: "You book it yourself",
    body: "Sign in to your own Trusted Traveler account and book the interview. Reply BOOKED when you are done. Full refund if no matching slot appears in 90 days.",
  },
];

export function Steps({
  stacked = false,
  variant = "concierge",
}: {
  stacked?: boolean;
  variant?: "concierge" | "alerts";
}) {
  const steps = variant === "alerts" ? ALERT_STEPS : CONCIERGE_STEPS;
  return (
    <ol className={stacked ? "grid gap-3" : "grid gap-4 md:grid-cols-2 xl:grid-cols-4"}>
      {steps.map((step, index) => (
        <li key={step.title} className="rounded-2xl border border-line bg-paper p-5">
          <p className="text-sm font-semibold text-gold">Step {index + 1}</p>
          <h3 className="mt-2 text-xl text-navy">{step.title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
