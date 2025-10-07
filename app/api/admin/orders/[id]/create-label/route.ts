import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { shippo, WAREHOUSE_ADDRESS } from "@/lib/shippo";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    // Check if user is admin/employee
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin" && profile?.role !== "employee") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get parcel details from request
    const { weight, length, width, height } = await request.json();

    if (!weight || !length || !width || !height) {
      return NextResponse.json(
        { error: "Parcel dimensions (weight, length, width, height) are required" },
        { status: 400 }
      );
    }

    // Fetch order details
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("*, user:user_profiles(email, first_name, last_name)")
      .eq("id", id)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check if label already exists
    if (order.shippo_transaction_id) {
      return NextResponse.json(
        { error: "Shipping label already created for this order" },
        { status: 400 }
      );
    }

    // Prepare shipping address from order
    const shippingAddr = order.shipping_address;
    const toAddress = {
      name: shippingAddr.name || `${order.user.first_name} ${order.user.last_name}`,
      street1: shippingAddr.address?.line1 || shippingAddr.street1,
      street2: shippingAddr.address?.line2 || shippingAddr.street2 || "",
      city: shippingAddr.address?.city || shippingAddr.city,
      state: shippingAddr.address?.state || shippingAddr.state,
      zip: shippingAddr.address?.postal_code || shippingAddr.zip,
      country: shippingAddr.address?.country || shippingAddr.country,
      email: order.user.email,
    };

    // Create parcel object
    const parcel = {
      length: length.toString(),
      width: width.toString(),
      height: height.toString(),
      distanceUnit: "in" as const,
      weight: weight.toString(),
      massUnit: "lb" as const,
    };

    // Step 1: Create shipment to get rates
    const shipment = await shippo.shipments.create({
      addressFrom: WAREHOUSE_ADDRESS,
      addressTo: toAddress,
      parcels: [parcel],
      async: false,
    });

    // Check if we got rates
    if (!shipment.rates || shipment.rates.length === 0) {
      return NextResponse.json(
        { error: "No shipping rates available for this shipment" },
        { status: 400 }
      );
    }

    // Select the cheapest rate
    const cheapestRate = shipment.rates.reduce((prev, current) =>
      parseFloat(current.amount) < parseFloat(prev.amount) ? current : prev
    );

    // Step 2: Purchase label with the selected rate
    const transaction = await shippo.transactions.create({
      rate: cheapestRate.objectId,
      labelFileType: "PDF" as const,
      async: false,
    });

    // Check transaction status
    if (transaction.status !== "SUCCESS") {
      return NextResponse.json(
        {
          error: "Failed to create shipping label",
          details: transaction.messages
        },
        { status: 400 }
      );
    }

    // Update order with Shippo data
    const { error: updateError } = await supabase
      .from("orders")
      .update({
        tracking_number: transaction.trackingNumber || null,
        shippo_transaction_id: transaction.objectId,
        label_url: transaction.labelUrl || null,
        carrier: cheapestRate.provider || null,
        estimated_delivery: cheapestRate.estimatedDays
          ? new Date(Date.now() + cheapestRate.estimatedDays * 24 * 60 * 60 * 1000).toISOString()
          : null,
        status: "processing",
      })
      .eq("id", id);

    if (updateError) {
      console.error("Error updating order:", updateError);
      return NextResponse.json(
        { error: "Failed to update order with shipping info" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      tracking_number: transaction.trackingNumber,
      label_url: transaction.labelUrl,
      carrier: cheapestRate.provider,
      rate_amount: cheapestRate.amount,
      estimated_days: cheapestRate.estimatedDays,
    });
  } catch (error: any) {
    console.error("Shippo label creation error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create shipping label" },
      { status: 500 }
    );
  }
}
