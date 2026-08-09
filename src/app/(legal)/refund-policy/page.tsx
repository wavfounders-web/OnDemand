import type { Metadata } from "next";
import { LegalDraftNotice } from "@/components/shared/legal-draft-notice";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy — OnDemand",
};

export default function RefundPolicyPage() {
  return (
    <article>
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-blue-600">
        Refund &amp; Cancellation Policy
      </p>
      <h1 className="font-display mt-2 text-3xl font-medium tracking-tight text-brand-ink">
        What happens if a booking is cancelled
      </h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated: August 2026</p>

      <LegalDraftNotice />

      <div className="space-y-8 text-sm leading-relaxed text-neutral-700">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">How payment works</h2>
          <p>
            Every booking is split into a 20% deposit, paid once a Provider accepts your request,
            and an 80% final payment, due when the job is completed. Both are charged via PayPal.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">If the Client cancels</h2>
          <ul className="ml-5 list-disc space-y-2">
            <li><strong>Before a deposit is paid:</strong> no charge, no refund needed.</li>
            <li><strong>After the deposit is paid:</strong> the Client receives a full refund of the deposit.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">If the Provider cancels</h2>
          <p>
            If a Provider cancels an accepted booking (including a no-show), the Client receives a
            full refund of any deposit paid, and the Provider receives a strike on their account.
            Three strikes flags the Provider&apos;s account for Admin review and possible
            suspension.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">If a request simply expires</h2>
          <p>
            A service request that a Provider hasn&apos;t responded to within 48 hours expires
            automatically. No payment is taken for an expired request.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">If something goes wrong with the job</h2>
          <p>
            If the job wasn&apos;t completed as described, the Provider didn&apos;t show up, there
            was property damage, or you believe a charge is incorrect, raise a dispute from the
            booking page. An OnDemand Admin will review it — including chat history and job
            details — and decide the outcome, which may include a full or partial refund.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">Refund timing</h2>
          <p>
            Approved refunds are issued to your original payment method through PayPal and
            typically appear within 5–10 business days, depending on your card issuer.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">How to request a cancellation or refund</h2>
          <p>
            Use the <strong>Cancel booking</strong> or <strong>Raise a dispute</strong> action on
            your booking&apos;s status page — no need to email support first.
          </p>
        </section>
      </div>
    </article>
  );
}
