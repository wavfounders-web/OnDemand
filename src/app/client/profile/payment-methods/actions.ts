"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

async function requireUser() {
  const session = await auth();
  if (!session?.user) throw new Error("Not authenticated.");
  return session.user;
}

async function getOrCreateStripeCustomerId(userId: string, email: string | null): Promise<string> {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  if (user.stripeCustomerId) return user.stripeCustomerId;

  const customer = await stripe.customers.create({
    email: email ?? undefined,
    metadata: { userId },
  });
  await prisma.user.update({ where: { id: userId }, data: { stripeCustomerId: customer.id } });
  return customer.id;
}

export async function createSetupIntentAction(): Promise<{ clientSecret: string } | { error: string }> {
  const user = await requireUser();
  const customerId = await getOrCreateStripeCustomerId(user.id, user.email ?? null);

  const setupIntent = await stripe.setupIntents.create({
    customer: customerId,
    payment_method_types: ["card"],
  });

  if (!setupIntent.client_secret) return { error: "Could not start card setup." };
  return { clientSecret: setupIntent.client_secret };
}

/** Confirms the payment method actually belongs to this customer before any mutation — without
 *  this, a client-supplied paymentMethodId could target another user's card (IDOR). */
async function assertOwnsPaymentMethod(paymentMethodId: string, customerId: string): Promise<void> {
  const paymentMethod = await stripe.paymentMethods.retrieve(paymentMethodId);
  if (paymentMethod.customer !== customerId) {
    throw new Error("That payment method doesn't belong to your account.");
  }
}

export async function setDefaultPaymentMethodAction(paymentMethodId: string): Promise<void> {
  const user = await requireUser();
  const customerId = await getOrCreateStripeCustomerId(user.id, user.email ?? null);
  await assertOwnsPaymentMethod(paymentMethodId, customerId);
  await stripe.customers.update(customerId, { invoice_settings: { default_payment_method: paymentMethodId } });
  revalidatePath("/client/profile/payment-methods");
}

export async function removePaymentMethodAction(paymentMethodId: string): Promise<void> {
  const user = await requireUser();
  const customerId = await getOrCreateStripeCustomerId(user.id, user.email ?? null);
  await assertOwnsPaymentMethod(paymentMethodId, customerId);
  await stripe.paymentMethods.detach(paymentMethodId);
  revalidatePath("/client/profile/payment-methods");
}
