import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

const CATEGORIES = [
  "Plumbing",
  "Electrical",
  "Masonry",
  "Carpentry",
  "AC & Refrigeration",
  "Landscaping",
  "Welding",
  "Cleaning",
];

export default async function HomePage() {
  const session = await auth();

  if (session?.user) {
    if (session.user.isAdmin) redirect("/admin/dashboard");
    if (session.user.isProvider) redirect("/provider/dashboard");
    redirect("/client/dashboard");
  }

  return (
    <main className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <span className="text-lg font-semibold tracking-tight">OnDemand</span>
        <Link
          href="/login"
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium transition hover:border-neutral-900"
        >
          Sign in
        </Link>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-16 text-center sm:px-10">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
            Trusted trades, on demand.
          </h1>
          <p className="mt-4 text-lg text-neutral-600">
            Book verified plumbers, electricians, masons, and more across Kingston &amp;
            St. Andrew — with upfront pricing and secure payments.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
            >
              Get started
            </Link>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((category) => (
            <span
              key={category}
              className="rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-600"
            >
              {category}
            </span>
          ))}
        </div>
      </section>

      <footer className="border-t border-neutral-200 px-6 py-6 text-center text-xs text-neutral-400 sm:px-10">
        OnDemand — Kingston &amp; St. Andrew
      </footer>
    </main>
  );
}
