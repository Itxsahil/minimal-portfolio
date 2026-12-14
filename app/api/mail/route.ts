import { Resend } from "resend";
import { renderContactEmail } from "@/lib/contact-email";

function getResend() {
  const key = process.env.NEXT_RESEND_API_KEY;
  if (!key) throw new Error("Missing NEXT_RESEND_API_KEY");
  return new Resend(key);
}

interface ContactFormData {
  email: string;
  message: string;
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(request: Request) {
  const body: ContactFormData = await request.json();
  const { email, message } = body;

  // ------------------------------
  // 1. VALIDATION
  // ------------------------------
  const errors: string[] = [];


  if (!email || !validateEmail(email))
    errors.push("A valid email address is required.");

  if (!message || message.trim().length < 10)
    errors.push("Message must be at least 10 characters long.");

  if (errors.length > 0) {
    return new Response(JSON.stringify({ errors }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // ------------------------------
  // 2. SENDING EMAIL
  // ------------------------------
  const { subject, html, text } = renderContactEmail({ email, message });

  const { error } = await getResend().emails.send({
    from: "Portfolio <portfolio@sahilkhan.site>",
    to: ["sahilkh9087@gmail.com"],
    // Hitting reply in the inbox answers the visitor, not this address.
    replyTo: email,
    subject,
    html,
    text,
  });

  if (error) {
    return new Response(JSON.stringify({ error: JSON.stringify(error) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(
    JSON.stringify({
      message: "Email sent successfully",
      success: true,
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}
