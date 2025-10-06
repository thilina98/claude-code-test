import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "No signature provided" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 }
    );
  }

  // Handle the event
  try {
    switch (event.type) {
      case "payment_intent.succeeded":
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        await handlePaymentSuccess(paymentIntent);
        break;

      case "payment_intent.payment_failed":
        const failedPayment = event.data.object as Stripe.PaymentIntent;
        await handlePaymentFailure(failedPayment);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook handler error:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

async function handlePaymentSuccess(paymentIntent: Stripe.PaymentIntent) {
  const supabase = await createClient();

  // Update order payment status
  const { error } = await supabase
    .from("orders")
    .update({
      payment_status: "completed",
      status: "processing",
    })
    .eq("payment_intent_id", paymentIntent.id);

  if (error) {
    console.error("Error updating order after payment success:", error);
  } else {
    console.log(`Payment succeeded for PaymentIntent: ${paymentIntent.id}`);
  }
}

async function handlePaymentFailure(paymentIntent: Stripe.PaymentIntent) {
  const supabase = await createClient();

  // Update order payment status
  const { error } = await supabase
    .from("orders")
    .update({
      payment_status: "failed",
      status: "cancelled",
    })
    .eq("payment_intent_id", paymentIntent.id);

  if (error) {
    console.error("Error updating order after payment failure:", error);
  } else {
    console.log(`Payment failed for PaymentIntent: ${paymentIntent.id}`);
  }
}
