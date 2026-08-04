import Link from "next/link";

export function CtaBanner({ dashboardHref }: { dashboardHref: string | null }) {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24 sm:px-10">
      <div
        className="relative overflow-hidden rounded-[2rem] px-8 py-16 text-center sm:px-16"
        style={{
          background:
            "linear-gradient(120deg, #0f1f4d 0%, #1d4ed8 55%, #10b981 100%)",
        }}
      >
        <div className="bg-grain absolute inset-0" />
        <div className="relative">
          <h2 className="font-display mx-auto max-w-xl text-3xl font-medium tracking-tight text-white sm:text-4xl">
            Ready to get the job done right?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-white/75">
            Join clients and providers across Kingston &amp; St. Andrew already using OnDemand.
          </p>
          <Link
            href={dashboardHref ?? "/login"}
            className="mt-8 inline-block rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-brand-blue-700 shadow-lg transition hover:bg-brand-green-100"
          >
            {dashboardHref ? "Go to Dashboard" : "Create your account"}
          </Link>
        </div>
      </div>
    </section>
  );
}
