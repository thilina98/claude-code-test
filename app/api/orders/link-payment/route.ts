import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { orderId, paymentIntentId } = await request.json();

    // Update order with payment_intent_id
    const { error: orderError } = await supabase
      .from("orders")
      .update({ payment_intent_id: paymentIntentId })
      .eq("id", orderId)
      .eq("user_id", user.id);

    if (orderError) throw orderError;

    // Update Stripe payment intent metadata with order_id
    await stripe.paymentIntents.update(paymentIntentId, {
      metadata: {
        order_id: orderId,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Link payment error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to link payment" },
      { status: 500 }
    );
  }
}
