import { NextResponse } from "next/server";
import { verifyWebhookSignature, decodeCheckoutMetadata } from "@/lib/paypal";
import { markDepositPaidAndConfirm, markFinalPaidAndClose, BookingError } from "@/lib/services/booking";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

interface PaypalCaptureResource {
  id: string;
  status: string;
  custom_id?: string;
}

export async function POST(request: Request): Promise<NextResponse> {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  const transmissionId = request.headers.get("paypal-transmission-id");
  const transmissionTime = request.headers.get("paypal-transmission-time");
  const transmissionSig = request.headers.get("paypal-transmission-sig");
  const certUrl = request.headers.get("paypal-cert-url");
  const authAlgo = request.headers.get("paypal-auth-algo");

  if (!webhookId || !transmissionId || !transmissionTime || !transmissionSig || !certUrl || !authAlgo) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
  }

  const rawBody = await request.text();
  const event = JSON.parse(rawBody) as { event_type: string; resource: PaypalCaptureResource };

  let verified: boolean;
  try {
    verified = await verifyWebhookSignature({
      authAlgo,
      certUrl,
      transmissionId,
      transmissionSig,
      transmissionTime,
      webhookEvent: event,
    });
  } catch (error: unknown) {
    logger.error("PayPal webhook signature verification failed", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  if (!verified) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.event_type === "PAYMENT.CAPTURE.COMPLETED") {
    const resource = event.resource;
    const metadata = decodeCheckoutMetadata(resource.custom_id);

    if (metadata) {
      const booking = await prisma.booking.findUnique({ where: { id: metadata.bookingId } });
      if (booking && booking.clientId === metadata.clientId) {
        try {
          if (metadata.paymentType === "DEPOSIT" && !booking.depositPaid) {
            await markDepositPaidAndConfirm(metadata.bookingId, resource.id);
          } else if (metadata.paymentType === "FINAL" && !booking.finalPaid) {
            await markFinalPaidAndClose(metadata.bookingId, resource.id);
          }
        } catch (error: unknown) {
          // A duplicate webhook delivery for an already-processed booking hits the
          // guarded status check in these functions and throws BookingError — that's
          // expected on a legitimate retry, not a failure. Swallow it and still
          // acknowledge the webhook so PayPal doesn't retry indefinitely; anything
          // else is a real problem and should surface as a 500 for PayPal to retry.
          if (!(error instanceof BookingError)) throw error;
          logger.error(`PayPal webhook: duplicate/late delivery for booking ${metadata.bookingId}`, error);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
