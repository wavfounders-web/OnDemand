import type { Metadata } from "next";
import { LegalDraftNotice } from "@/components/shared/legal-draft-notice";

export const metadata: Metadata = {
  title: "Privacy Policy — OnDemand",
};

export default function PrivacyPolicyPage() {
  return (
    <article>
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-blue-600">
        Privacy Policy
      </p>
      <h1 className="font-display mt-2 text-3xl font-medium tracking-tight text-brand-ink">
        How OnDemand handles your information
      </h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated: August 2026</p>

      <LegalDraftNotice />

      <div className="space-y-8 text-sm leading-relaxed text-neutral-700">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">1. Who we are</h2>
          <p>
            OnDemand (&quot;OnDemand&quot;, &quot;we&quot;, &quot;us&quot;) operates a web app
            connecting Clients with independent, verified trade service Providers (plumbers,
            electricians, masons, and similar trades) in Kingston &amp; St. Andrew, Jamaica. This
            policy explains what personal data we collect, why, and what rights you have over it.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">2. What we collect</h2>
          <ul className="ml-5 list-disc space-y-2">
            <li>
              <strong>Account information:</strong> name, email, phone number, parish, and profile
              photo.
            </li>
            <li>
              <strong>Booking details:</strong> job description, job address, scheduled date, and
              any photos you attach to a service request.
            </li>
            <li>
              <strong>Provider verification documents:</strong> a government-issued ID and either a
              certification (e.g., HEART/NSTA) or a portfolio of past work, submitted by anyone
              applying to become a Provider. These are stored with restricted access — visible only
              to you and OnDemand Admin staff reviewing your application.
            </li>
            <li>
              <strong>Payment information:</strong> card payments are processed directly by Stripe.
              We never receive or store your full card number — only the amount, status, and a
              transaction reference.
            </li>
            <li>
              <strong>Location:</strong> we store your parish for search/matching. Your exact job
              address is only shared with a Provider after they accept your request, never while
              you&apos;re browsing.
            </li>
            <li>
              <strong>Communications:</strong> messages sent through in-app chat on a booking, and
              any emails we send you (booking confirmations, status updates, receipts).
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">3. How we use it</h2>
          <p>We use your information to:</p>
          <ul className="ml-5 mt-2 list-disc space-y-1">
            <li>Operate the booking marketplace — matching Clients with Providers, and processing requests, payments, and reviews.</li>
            <li>Verify Provider identity and qualifications before they can appear in client searches.</li>
            <li>Send transactional notifications (booking status, payment confirmations).</li>
            <li>Investigate and resolve disputes between Clients and Providers.</li>
            <li>Maintain platform security and prevent fraud or abuse.</li>
            <li>Comply with applicable law.</li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">4. Who we share it with</h2>
          <ul className="ml-5 list-disc space-y-2">
            <li><strong>The other party on a booking</strong> — a Provider sees your job address and description only after accepting; a Client sees the Provider&apos;s public profile.</li>
            <li><strong>Stripe</strong> — processes card payments and payouts on our behalf.</li>
            <li><strong>Our infrastructure providers</strong> — database hosting, file storage, and email delivery, acting strictly as data processors under our instructions.</li>
            <li><strong>Law enforcement or regulators</strong>, where required by Jamaican law.</li>
          </ul>
          <p className="mt-2">We do not sell personal data to third parties.</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">5. How long we keep it</h2>
          <p>
            We retain account and booking data for as long as your account is active. If a
            Provider application is rejected, the submitted ID and certification documents are
            deleted after 90 days of account inactivity.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">6. Your rights</h2>
          <p>
            Under Jamaica&apos;s Data Protection Act, 2020, you have the right to access, correct,
            or request deletion of your personal data, and to withdraw any consent you&apos;ve
            given. To exercise these rights, contact us using the details below. You may also
            lodge a complaint with Jamaica&apos;s Office of the Information Commissioner.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">7. Security</h2>
          <p>
            All traffic to OnDemand is encrypted over HTTPS. Card details are entered directly into
            Stripe&apos;s secure payment form and never touch our servers. Verification documents
            are stored in access-restricted storage. Passwords are never used for login — accounts
            are secured via one-time email sign-in links.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">8. Cookies</h2>
          <p>
            See our <a href="/cookies" className="text-brand-blue-600 underline">Cookie Policy</a>{" "}
            for details on the essential cookies we use to keep you signed in.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">9. Children</h2>
          <p>OnDemand is not directed at, and should not be used by, anyone under 18.</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">10. Changes to this policy</h2>
          <p>
            We&apos;ll post any changes to this page and update the &quot;last updated&quot; date
            above.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">11. Contact</h2>
          <p>Questions about this policy or your data can be sent to privacy@ondemand.example.</p>
        </section>
      </div>
    </article>
  );
}
