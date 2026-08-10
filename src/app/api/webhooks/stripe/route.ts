import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { markDepositPaidAndConfirm, markFinalPaidAndClose, BookingError } from "@/lib/services/booking";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function POST(request: Request): Promise<NextResponse> {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error: unknown) {
    logger.error("Stripe webhook signature verification failed", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const bookingId = session.metadata?.bookingId;
    const paymentType = session.metadata?.paymentType;
    const sessionClientId = session.metadata?.clientId;
    const transactionRef = typeof session.payment_intent === "string" ? session.payment_intent : session.id;

    if (bookingId && paymentType) {
      const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
      if (booking && booking.clientId === sessionClientId) {
        try {
          if (paymentType === "DEPOSIT" && !booking.depositPaid) {
            await markDepositPaidAndConfirm(bookingId, transactionRef);
          } else if (paymentType === "FINAL" && !booking.finalPaid) {
            await markFinalPaidAndClose(bookingId, transactionRef);
          }
        } catch (error: unknown) {
          // A duplicate webhook delivery for an already-processed booking hits the
          // guarded status check in these functions and throws BookingError — that's
          // expected on a legitimate retry, not a failure. Swallow it and still
          // acknowledge the webhook so Stripe doesn't retry indefinitely; anything
          // else is a real problem and should surface as a 500 for Stripe to retry.
          if (!(error instanceof BookingError)) throw error;
          logger.error(`Stripe webhook: duplicate/late delivery for booking ${bookingId}`, error);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
