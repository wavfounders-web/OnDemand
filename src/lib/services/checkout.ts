import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { BookingError, markDepositPaidAndConfirm, markFinalPaidAndClose } from "@/lib/services/booking";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

/**
 * Stripe does not support JMD as a checkout currency, so test-mode charges run in USD
 * with the same numeric amount shown to the client in J$. This is a demo-mode simplification —
 * a real launch needs a confirmed settlement currency and FX conversion before going live.
 */
const CHECKOUT_CURRENCY = "usd";

async function createCheckoutSession(
  bookingId: string,
  clientId: string,
  paymentType: "DEPOSIT" | "FINAL"
): Promise<string> {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { category: true, provider: { include: { user: true } } },
  });
  if (!booking || booking.clientId !== clientId) {
    throw new BookingError("Booking not found.");
  }

  const amount = paymentType === "DEPOSIT" ? booking.depositAmount : booking.finalAmount;
  if (paymentType === "DEPOSIT" && booking.depositPaid) {
    throw new BookingError("Deposit already paid.");
  }
  if (paymentType === "FINAL" && booking.finalPaid) {
    throw new BookingError("Final payment already made.");
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: CHECKOUT_CURRENCY,
          unit_amount: Math.round(Number(amount) * 100),
          product_data: {
            name: `${paymentType === "DEPOSIT" ? "Deposit" : "Final payment"} — ${booking.category.name} with ${booking.provider.user.name}`,
          },
        },
        quantity: 1,
      },
    ],
    metadata: { bookingId, paymentType, clientId },
    success_url: `${APP_URL}/client/bookings/${bookingId}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${APP_URL}/client/bookings/${bookingId}?payment=cancelled`,
  });

  if (!session.url) {
    throw new BookingError("Could not start checkout session.");
  }

  return session.url;
}

export function createDepositCheckoutSession(bookingId: string, clientId: string) {
  return createCheckoutSession(bookingId, clientId, "DEPOSIT");
}

export function createFinalCheckoutSession(bookingId: string, clientId: string) {
  return createCheckoutSession(bookingId, clientId, "FINAL");
}

/**
 * Confirms a checkout session on return from Stripe (via the success_url's session_id).
 * This lets the demo work end-to-end without a publicly reachable webhook endpoint;
 * the webhook route provides the production-correct path once deployed.
 */
export async function confirmCheckoutSession(sessionId: string, requestingClientId: string): Promise<void> {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") return;

  const bookingId = session.metadata?.bookingId;
  const paymentType = session.metadata?.paymentType;
  const sessionClientId = session.metadata?.clientId;
  if (!bookingId || !paymentType || sessionClientId !== requestingClientId) return;

  const transactionRef = typeof session.payment_intent === "string" ? session.payment_intent : session.id;

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.clientId !== requestingClientId) return;

  if (paymentType === "DEPOSIT" && !booking.depositPaid) {
    await markDepositPaidAndConfirm(bookingId, transactionRef);
  } else if (paymentType === "FINAL" && !booking.finalPaid) {
    await markFinalPaidAndClose(bookingId, transactionRef);
  }
}
