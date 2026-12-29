import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-display text-4xl text-navy">Page not found</h1>
      <p className="mt-4 leading-7 text-muted">That page is not on this site.</p>
      <Link href="/" className="mt-6 inline-flex font-semibold text-navy">
        Back to First Open Slot
      </Link>
    </main>
  );
}
