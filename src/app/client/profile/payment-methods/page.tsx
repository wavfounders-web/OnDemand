import type Stripe from "stripe";
import { CreditCard } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { PageHeader } from "@/components/shared/page-header";
import { AddCardForm } from "./add-card-form";
import { CardRowActions } from "./card-row-actions";

export default async function PaymentMethodsPage() {
  const session = await auth();
  if (!session?.user) return null;

  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.user.id } });

  let cards: Stripe.PaymentMethod[] = [];
  let defaultPaymentMethodId: string | null = null;

  if (user.stripeCustomerId) {
    const [paymentMethods, customer] = await Promise.all([
      stripe.paymentMethods.list({ customer: user.stripeCustomerId, type: "card" }),
      stripe.customers.retrieve(user.stripeCustomerId),
    ]);
    cards = paymentMethods.data;
    if (!customer.deleted) {
      const defaultPm = customer.invoice_settings?.default_payment_method;
      defaultPaymentMethodId = typeof defaultPm === "string" ? defaultPm : (defaultPm?.id ?? null);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        pretitle="Client"
        title="Payment Methods"
        description={`${cards.length} saved card${cards.length === 1 ? "" : "s"}`}
      />

      {cards.length > 0 ? (
        <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-panel">
          {cards.map((card) => (
            <div key={card.id} className="flex items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <CreditCard className="h-4 w-4 text-brand-green-600" />
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium capitalize text-ink">
                      {card.card?.brand} •••• {card.card?.last4}
                    </p>
                    {card.id === defaultPaymentMethodId ? (
                      <span className="rounded-full bg-brand-green-100 px-2 py-0.5 text-xs font-medium text-brand-green-600">
                        Default
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm text-ink-faint">
                    Expires {card.card?.exp_month}/{card.card?.exp_year}
                  </p>
                </div>
              </div>
              <CardRowActions paymentMethodId={card.id} isDefault={card.id === defaultPaymentMethodId} />
            </div>
          ))}
        </div>
      ) : null}

      <div className="rounded-2xl border border-hairline bg-panel p-5">
        <h2 className="mb-3 text-sm font-semibold text-ink">Add a card</h2>
        <AddCardForm />
        <p className="mt-3 text-xs text-ink-faint">
          Payments are securely processed by Stripe. We never store your full card number.
        </p>
      </div>
    </div>
  );
}
