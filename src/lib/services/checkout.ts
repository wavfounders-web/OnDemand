import { prisma } from "@/lib/prisma";
import {
  createOrder,
  getOrder,
  captureOrder,
  encodeCheckoutMetadata,
  decodeCheckoutMetadata,
} from "@/lib/paypal";
import { BookingError, markDepositPaidAndConfirm, markFinalPaidAndClose } from "@/lib/services/booking";
import { logger } from "@/lib/logger";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

/**
 * PayPal does not support JMD as a checkout currency, so test-mode charges run in USD
 * with the same numeric amount shown to the client in J$. This is a demo-mode simplification —
 * a real launch needs a confirmed settlement currency and FX conversion before going live.
 */
const CHECKOUT_CURRENCY = "USD";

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

  const order = await createOrder({
    amount: Number(amount),
    currency: CHECKOUT_CURRENCY,
    description: `${paymentType === "DEPOSIT" ? "Deposit" : "Final payment"} — ${booking.category.name} with ${booking.provider.user.name}`,
    customId: encodeCheckoutMetadata({ bookingId, paymentType, clientId }),
    returnUrl: `${APP_URL}/client/bookings/${bookingId}`,
    cancelUrl: `${APP_URL}/client/bookings/${bookingId}?payment=cancelled`,
  });

  const approveUrl = order.links.find((link) => link.rel === "approve")?.href;
  if (!approveUrl) {
    throw new BookingError("Could not start checkout session.");
  }

  return approveUrl;
}

export function createDepositCheckoutSession(bookingId: string, clientId: string) {
  return createCheckoutSession(bookingId, clientId, "DEPOSIT");
}

export function createFinalCheckoutSession(bookingId: string, clientId: string) {
  return createCheckoutSession(bookingId, clientId, "FINAL");
}

/**
 * Confirms an order on return from PayPal (via the return_url's `token` order ID).
 * This lets the demo work end-to-end without a publicly reachable webhook endpoint;
 * the webhook route provides the production-correct path once deployed.
 */
export async function confirmCheckoutSession(orderId: string, requestingClientId: string): Promise<void> {
  let order = await getOrder(orderId);
  if (order.status === "APPROVED") {
    try {
      order = await captureOrder(orderId);
    } catch (error: unknown) {
      // A concurrent request (double navigation, browser retry) may have already
      // captured this order between our getOrder and captureOrder calls. Re-fetch
      // to check before treating this as a real failure.
      order = await getOrder(orderId);
      if (order.status !== "COMPLETED") {
        logger.error(`PayPal capture failed for order ${orderId}`, error);
        throw error;
      }
    }
  }
  if (order.status !== "COMPLETED") return;

  const purchaseUnit = order.purchase_units?.[0];
  const metadata = decodeCheckoutMetadata(purchaseUnit?.custom_id);
  if (!metadata || metadata.clientId !== requestingClientId) {
    logger.error(`PayPal order ${orderId} metadata missing or client mismatch`, { metadata, requestingClientId });
    return;
  }

  const captureId = purchaseUnit?.payments?.captures?.[0]?.id;
  if (!captureId) {
    logger.error(`PayPal order ${orderId} completed with no capture id`, { purchaseUnit });
    return;
  }

  const booking = await prisma.booking.findUnique({ where: { id: metadata.bookingId } });
  if (!booking || booking.clientId !== requestingClientId) {
    logger.error(`PayPal order ${orderId} booking not found or client mismatch`, { metadata, requestingClientId });
    return;
  }

  try {
    if (metadata.paymentType === "DEPOSIT" && !booking.depositPaid) {
      await markDepositPaidAndConfirm(metadata.bookingId, captureId);
    } else if (metadata.paymentType === "FINAL" && !booking.finalPaid) {
      await markFinalPaidAndClose(metadata.bookingId, captureId);
    }
  } catch (error: unknown) {
    // The atomic status guard inside markDepositPaidAndConfirm/markFinalPaidAndClose
    // throws BookingError when the booking already moved on (e.g. the webhook or a
    // concurrent page load won this race first) — that's a benign duplicate, not a
    // real failure. Anything else should surface.
    if (!(error instanceof BookingError)) throw error;
    logger.error(`PayPal order ${orderId}: duplicate/late confirmation for booking ${metadata.bookingId}`, error);
  }
}
