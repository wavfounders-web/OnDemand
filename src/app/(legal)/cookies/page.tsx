import type { Metadata } from "next";
import { LegalDraftNotice } from "@/components/shared/legal-draft-notice";

export const metadata: Metadata = {
  title: "Cookie Policy — OnDemand",
};

export default function CookiePolicyPage() {
  return (
    <article>
      <p className="text-sm font-semibold uppercase tracking-widest text-brand-blue-600">
        Cookie Policy
      </p>
      <h1 className="font-display mt-2 text-3xl font-medium tracking-tight text-brand-ink">
        The cookies OnDemand uses
      </h1>
      <p className="mt-2 text-sm text-neutral-400">Last updated: August 2026</p>

      <LegalDraftNotice />

      <div className="space-y-8 text-sm leading-relaxed text-neutral-700">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">Essential cookies only</h2>
          <p>
            OnDemand currently uses only <strong>strictly necessary</strong> cookies — the ones
            required for the site to function. We do not use advertising, marketing, or
            third-party analytics cookies.
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                <tr>
                  <th className="px-4 py-2">Cookie</th>
                  <th className="px-4 py-2">Purpose</th>
                  <th className="px-4 py-2">Expires</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                <tr>
                  <td className="px-4 py-2 font-mono text-xs">authjs.session-token</td>
                  <td className="px-4 py-2">Keeps you signed in</td>
                  <td className="px-4 py-2">30 days</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-mono text-xs">authjs.csrf-token</td>
                  <td className="px-4 py-2">Protects the sign-in form from forgery</td>
                  <td className="px-4 py-2">Session</td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-mono text-xs">authjs.callback-url</td>
                  <td className="px-4 py-2">Returns you to the right page after signing in</td>
                  <td className="px-4 py-2">Session</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">Why there&apos;s no opt-out toggle</h2>
          <p>
            Because every cookie we currently set is strictly necessary for signing in and keeping
            your session secure, there&apos;s nothing non-essential to opt out of yet — blocking
            these cookies would simply prevent you from staying logged in. The banner you see on
            this site is a transparency notice, not a consent gate.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-brand-ink">If this changes</h2>
          <p>
            If we add analytics or marketing cookies in the future, we&apos;ll update this page and
            add a real opt-in/opt-out control before any non-essential cookie is set.
          </p>
        </section>
      </div>
    </article>
  );
}
