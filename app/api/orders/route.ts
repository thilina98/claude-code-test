import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateTrackingNumber } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { cartItems, shippingAddress, totalAmount, paymentIntentId } =
      await request.json();

    // Generate order number and tracking number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    const trackingNumber = generateTrackingNumber();

    // Create order
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        order_number: orderNumber,
        tracking_number: trackingNumber,
        total_amount: totalAmount,
        status: "pending",
        shipping_address: shippingAddress,
        payment_intent_id: paymentIntentId,
        payment_status: "pending",
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // Create order items and update stock
    for (const item of cartItems) {
      // Get current variant data
      const { data: variant } = await supabase
        .from("product_variants")
        .select("*, product:products(*)")
        .eq("id", item.variant_id)
        .single();

      if (!variant) continue;

      // Create order item
      await supabase.from("order_items").insert({
        order_id: order.id,
        variant_id: item.variant_id,
        quantity: item.quantity,
        price_at_purchase: variant.price,
        product_snapshot: {
          product_name: variant.product.name,
          variant_name: variant.name,
          sku: variant.sku,
          image_url: variant.image_urls?.[0],
        },
      });

      // Update stock
      await supabase
        .from("product_variants")
        .update({
          stock_quantity: Math.max(0, variant.stock_quantity - item.quantity),
        })
        .eq("id", item.variant_id);
    }

    // Clear user's cart
    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (cart) {
      await supabase.from("cart_items").delete().eq("cart_id", cart.id);
    }

    return NextResponse.json({ order });
  } catch (error: any) {
    console.error("Order creation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create order" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: orders, error } = await supabase
      .from("orders")
      .select(
        `
        *,
        items:order_items(
          id,
          quantity,
          price_at_purchase,
          product_snapshot,
          variant:product_variants(
            id,
            name,
            product:products(name, slug)
          )
        )
      `
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ orders: orders || [] });
  } catch (error: any) {
    console.error("Orders fetch error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
