import Link from "next/link";
import { CalendarClock, Banknote, Star, UserCheck, IdCard, MapPinned, ShieldCheck, Landmark } from "lucide-react";
import { MarketingNav } from "@/components/marketing/marketing-nav";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { ImmersiveSection } from "@/components/marketing/immersive-section";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { ValueProp } from "@/components/marketing/value-prop";
import { ProviderSignupTimeline } from "@/components/marketing/provider-signup-timeline";

const REQUIREMENTS = [
  { icon: IdCard, label: "Government-issued ID", detail: "Passport, driver's license, or national ID" },
  { icon: MapPinned, label: "Proof of address", detail: "Utility bill or bank statement, max 3 months old" },
  { icon: ShieldCheck, label: "Police record", detail: "Certificate of Character from the JCF" },
  { icon: Landmark, label: "TRN & bank details", detail: "For weekly payouts" },
];

const FAQS = [
  {
    question: "How much can I earn?",
    answer: "You set your own prices per service. Most providers keep the vast majority of what they charge — there's no listing fee to join.",
  },
  {
    question: "How do I get paid?",
    answer: "Clients pay a 20% deposit up front and the balance once the job's done. Payouts run weekly to the bank account you register.",
  },
  {
    question: "How long does approval take?",
    answer: "Our team typically reviews submitted documents within 1–2 business days.",
  },
  {
    question: "What documents do I need?",
    answer: "A government-issued ID, proof of address, a police record, and your TRN and bank details for payouts — see the checklist above.",
  },
  {
    question: "Can I choose which jobs to accept?",
    answer: "Yes — every job offer comes with a countdown to accept or decline. You're never charged or penalized for declining a job.",
  },
];

export default function BecomeAProviderPage() {
  return (
    <main className="flex flex-1 flex-col">
      <ImmersiveSection
        photoSrc="https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=2400&auto=format&fit=crop"
        photoAlt="An electrician confidently at work"
        overlay="bg-[linear-gradient(115deg,rgba(15,31,77,0.94)_0%,rgba(29,78,216,0.82)_45%,rgba(16,185,129,0.5)_100%)]"
        className="py-28"
      >
        <MarketingNav />
        <div className="bg-grain absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-6xl px-6 pt-16 sm:px-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-100">For skilled professionals</p>
          <h1 className="font-display mt-3 max-w-xl text-4xl font-medium tracking-tight text-white sm:text-5xl">
            Turn your skills into income.
          </h1>
          <p className="mt-4 max-w-lg text-white/80">
            Set your own hours, your own prices, and get matched with clients who need exactly what you do best.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/login"
              className="rounded-full bg-brand-green-500 px-7 py-3.5 text-sm font-semibold text-brand-ink shadow-[0_8px_30px_rgba(16,185,129,0.35)] transition hover:bg-brand-green-400"
            >
              Get started
            </Link>
            <span className="text-sm text-white/70">Free to join — no listing fees.</span>
          </div>
        </div>
      </ImmersiveSection>

      <section className="mx-auto max-w-6xl px-6 py-16 sm:px-10">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          <ValueProp icon={CalendarClock} title="Set your own schedule" copy="Work as much or as little as you want, whenever suits you." />
          <ValueProp icon={Banknote} title="Keep what you earn" copy="No listing fees — set your own prices per job." />
          <ValueProp icon={Star} title="Build your reputation" copy="Real client reviews help you win more work over time." />
          <ValueProp icon={UserCheck} title="Choose your jobs" copy="Accept or decline any job offer — no penalties either way." />
          <ValueProp icon={Landmark} title="Get paid weekly" copy="Automatic payouts straight to your bank account." />
        </div>
      </section>

      <ProviderSignupTimeline />

      <section className="bg-panel-muted py-20">
        <div className="mx-auto max-w-4xl px-6 sm:px-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-600">Before you start</p>
          <h2 className="font-display mt-3 text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            What you&apos;ll need
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {REQUIREMENTS.map((requirement) => (
              <div key={requirement.label} className="flex items-start gap-3 rounded-xl border border-hairline bg-panel p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-green-100 text-brand-green-600">
                  <requirement.icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{requirement.label}</p>
                  <p className="text-xs text-ink-faint">{requirement.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-20 sm:px-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand-green-600">FAQ</p>
        <h2 className="font-display mt-3 text-2xl font-medium tracking-tight text-ink sm:text-3xl">
          Common questions
        </h2>
        <div className="mt-8 divide-y divide-hairline rounded-2xl border border-hairline bg-panel">
          {FAQS.map((faq) => (
            <div key={faq.question} className="p-5">
              <p className="font-medium text-ink">{faq.question}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-faint">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaBanner />
      <MarketingFooter />
    </main>
  );
}
