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
}

export async function sendEmailNotification(params: EmailNotificationParams): Promise<void> {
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

  await prisma.notification.create({
    data: {
      userId: params.userId,
      type: params.type,
      channel: "EMAIL",
      content: params.subject,
      sentStatus,
    },
  });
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
