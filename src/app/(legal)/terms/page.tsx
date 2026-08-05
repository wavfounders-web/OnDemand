import type { Metadata } from "next";
import { LegalDraftNotice } from "@/components/shared/legal-draft-notice";

export const metadata: Metadata = {
  title: "Terms of Service — OnDemand",
};

export default function TermsOfServicePage() {
  return (
    <article>
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-blue-600">
        Terms of Service
      </p>
      <h1 className="font-display mt-2 text-3xl font-medium tracking-tight text-brand-ink">
        The rules for using OnDemand
      </h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated: August 2026</p>

      <LegalDraftNotice />

      <div className="space-y-8 text-sm leading-relaxed text-neutral-700">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">1. Acceptance &amp; eligibility</h2>
          <p>
            By creating an account or using OnDemand, you agree to these Terms. You must be at
            least 18 years old and able to form a legally binding contract under the laws of
            Jamaica.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">2. What OnDemand is (and isn&apos;t)</h2>
          <p>
            OnDemand is a marketplace that connects Clients seeking trade services with
            independent Providers who offer them. <strong>Providers are independent
            contractors, not employees or agents of OnDemand.</strong> We do not perform,
            supervise, or guarantee the work itself — we verify Provider identity and
            certification/portfolio, facilitate booking and payment, and provide dispute
            resolution support.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">3. Accounts</h2>
          <p>
            You&apos;re responsible for the accuracy of the information on your account and for
            keeping access to your email secure, since sign-in is by one-time email link. One
            account may hold both Client and Provider roles.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">4. Booking, deposits &amp; payment</h2>
          <ul className="ml-5 list-disc space-y-2">
            <li>A service request expires automatically if the Provider hasn&apos;t responded within 48 hours.</li>
            <li>Once a Provider accepts, the Client pays a 20% deposit to confirm the booking.</li>
            <li>The remaining 80% is due on completion of the job.</li>
            <li>
              Card payments are processed by Stripe. Cancellation, refund, and dispute rules are
              set out in our{" "}
              <a href="/refund-policy" className="text-brand-blue-600 underline">
                Refund &amp; Cancellation Policy
              </a>.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">5. Provider terms</h2>
          <ul className="ml-5 list-disc space-y-2">
            <li>Providers must complete identity and certification/portfolio verification before appearing in client searches.</li>
            <li>Providers set their own prices and are responsible for their own tax obligations as independent contractors.</li>
            <li>Payouts are processed weekly in a batch, not instantly per job.</li>
            <li>
              Cancelling an accepted booking triggers a strike on the Provider&apos;s account.
              Three strikes flags the account for Admin review and possible suspension.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">6. Prohibited conduct</h2>
          <p>You agree not to:</p>
          <ul className="ml-5 mt-2 list-disc space-y-1">
            <li>Provide false identity, certification, or booking information.</li>
            <li>Arrange payment outside the platform to avoid fees or verification.</li>
            <li>Harass, threaten, or discriminate against another user.</li>
            <li>Use the platform for any unlawful purpose.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">7. Reviews &amp; disputes</h2>
          <p>
            Clients may leave a rating and review after a job is completed. If something goes
            wrong — an incomplete job, a no-show, property damage, or a payment discrepancy —
            either party can raise a dispute from the booking page, which is reviewed and resolved
            by OnDemand Admin.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">8. Intellectual property</h2>
          <p>
            The OnDemand name, branding, and app are our property. Content you submit (reviews,
            messages, photos) remains yours, but you grant us a license to use it to operate the
            service — for example, showing your review on a Provider&apos;s public profile.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">9. Disclaimers &amp; limitation of liability</h2>
          <p>
            OnDemand facilitates connections between Clients and independent Providers but does not
            control, and is not liable for, the quality, safety, or legality of the services a
            Provider performs. To the maximum extent permitted by Jamaican law, OnDemand&apos;s
            liability for any claim arising from a booking is limited to the amount paid for that
            booking.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">10. Suspension &amp; termination</h2>
          <p>
            We may suspend or terminate an account that violates these Terms, is subject to
            repeated disputes, or accumulates three or more Provider strikes, pending Admin
            review.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">11. Governing law</h2>
          <p>
            These Terms are governed by the laws of Jamaica. Any dispute not resolved through our
            in-app process is subject to the exclusive jurisdiction of the courts of Jamaica.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">12. Changes to these Terms</h2>
          <p>We&apos;ll post updates here and revise the &quot;last updated&quot; date above.</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">13. Contact</h2>
          <p>Questions about these Terms can be sent to legal@ondemand.example.</p>
        </section>
      </div>
    </article>
  );
}
