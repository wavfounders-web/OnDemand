import Link from "next/link";
import { ImmersiveSection } from "./immersive-section";

export function CtaBanner({ dashboardHref }: { dashboardHref: string | null }) {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24 sm:px-10">
      <ImmersiveSection
        photoSrc="https://images.unsplash.com/photo-1466779561253-0a08336ba2ab?q=80&w=2400&auto=format&fit=crop"
        photoAlt="A welder at work, sparks flying"
        overlay="bg-[linear-gradient(120deg,rgba(15,31,77,0.92)_0%,rgba(29,78,216,0.82)_55%,rgba(16,185,129,0.65)_100%)]"
        className="rounded-[2rem] px-8 py-16 text-center sm:px-16"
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
      </ImmersiveSection>
    </section>
  );
}
