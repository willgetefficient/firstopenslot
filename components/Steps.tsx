const STEPS = [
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

export function Steps({ stacked = false }: { stacked?: boolean }) {
  return (
    <ol className={stacked ? "grid gap-3" : "grid gap-4 md:grid-cols-2 xl:grid-cols-4"}>
      {STEPS.map((step, index) => (
        <li key={step.title} className="rounded-2xl border border-line bg-paper p-5">
          <p className="text-sm font-semibold text-gold">Step {index + 1}</p>
          <h3 className="mt-2 text-xl text-navy">{step.title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
