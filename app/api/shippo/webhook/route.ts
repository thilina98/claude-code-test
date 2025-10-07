import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Shippo webhook events structure
    // See: https://docs.goshippo.com/docs/guides_general/webhooks/
    const { event, data } = body;

    console.log("Shippo webhook received:", event, data);

    // Handle tracking status updates
    if (event === "track_updated") {
      const trackingNumber = data?.tracking_number;
      const trackingStatus = data?.tracking_status?.status;

      if (!trackingNumber) {
        return NextResponse.json(
          { error: "No tracking number in webhook data" },
          { status: 400 }
        );
      }

      const supabase = await createClient();

      // Map Shippo tracking status to order status
      let orderStatus: string | null = null;
      switch (trackingStatus) {
        case "TRANSIT":
        case "IN_TRANSIT":
          orderStatus = "shipped";
          break;
        case "DELIVERED":
          orderStatus = "delivered";
          break;
        case "RETURNED":
        case "FAILURE":
          orderStatus = "cancelled";
          break;
        // Other statuses like PRE_TRANSIT remain as processing
        default:
          orderStatus = null;
      }

      // Update order status if we have a mapping
      if (orderStatus) {
        const { error } = await supabase
          .from("orders")
          .update({ status: orderStatus })
          .eq("tracking_number", trackingNumber);

        if (error) {
          console.error("Error updating order from Shippo webhook:", error);
          return NextResponse.json(
            { error: "Failed to update order" },
            { status: 500 }
          );
        }

        console.log(
          `Order with tracking ${trackingNumber} updated to status: ${orderStatus}`
        );
      }
    }

    // Handle transaction created/updated events
    if (event === "transaction_created" || event === "transaction_updated") {
      const trackingNumber = data?.tracking_number;
      const objectId = data?.object_id;

      if (trackingNumber && objectId) {
        const supabase = await createClient();

        // Update order with tracking info from transaction
        const { error } = await supabase
          .from("orders")
          .update({
            tracking_number: trackingNumber,
          })
          .eq("shippo_transaction_id", objectId);

        if (error) {
          console.error(
            "Error updating order tracking from transaction webhook:",
            error
          );
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Shippo webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
