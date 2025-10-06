import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: order, error } = await supabase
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
            image_urls,
            product:products(id, name, slug, brand)
          )
        ),
        user:user_profiles(first_name, last_name, email)
      `
      )
      .eq("id", id)
      .single();

    if (error) throw error;

    // Check authorization
    if (order.user_id !== user.id) {
      // Check if user is admin/employee
      const { data: profile } = await supabase
        .from("user_profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin" && profile?.role !== "employee") {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    return NextResponse.json({ order });
  } catch (error: any) {
    console.error("Order fetch error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch order" },
      { status: 500 }
    );
  }
}
