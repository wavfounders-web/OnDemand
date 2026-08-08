import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

const resend = new Resend(process.env.RESEND_API_KEY);
const EMAIL_FROM = process.env.EMAIL_FROM ?? "OnDemand <onboarding@resend.dev>";

export interface EmailNotificationParams {
  userId: string;
  email: string;
  type: string;
  subject: string;
  html: string;
  text: string;
  /** Idempotency key (e.g. "booking-accepted:{bookingId}") — if a Notification with this
   *  key already exists, the send is skipped entirely so a retried caller can't duplicate it. */
  eventKey?: string;
}

export async function sendEmailNotification(params: EmailNotificationParams): Promise<void> {
  if (params.eventKey) {
    const existing = await prisma.notification.findUnique({ where: { eventKey: params.eventKey } });
    if (existing) return;
  }

  let sentStatus: "SENT" | "FAILED" = "SENT";

  try {
    await resend.emails.send({
      from: EMAIL_FROM,
      to: params.email,
      subject: params.subject,
      html: params.html,
      text: params.text,
    });
  } catch (error: unknown) {
    sentStatus = "FAILED";
    logger.error(`Failed to send email notification (${params.type})`, error);
  }

  try {
    await prisma.notification.create({
      data: {
        userId: params.userId,
        type: params.type,
        channel: "EMAIL",
        content: params.subject,
        sentStatus,
        eventKey: params.eventKey,
      },
    });
  } catch (error: unknown) {
    // Unique constraint race on eventKey (two concurrent callers) — the email
    // already went out at most once per caller; just don't double-log it.
    logger.error(`Failed to record notification row (${params.type})`, error);
  }
}

export interface SmsNotificationParams {
  userId: string;
  type: string;
  body: string;
}

/**
 * SMS is stubbed for the MVP demo (no Twilio account/number set up yet).
 * The notification is still recorded so status history and in-app "sent" indicators
 * work end-to-end; swap the body of this function for a real Twilio call to go live.
 */
export async function sendSmsNotificationStub(params: SmsNotificationParams): Promise<void> {
  await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      channel: "SMS",
      content: params.body,
      sentStatus: "STUBBED",
    },
  });
}
