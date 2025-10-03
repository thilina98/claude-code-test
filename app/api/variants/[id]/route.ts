import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    const { data: variant, error } = await supabase
      .from("product_variants")
      .select(
        `
        id,
        sku,
        name,
        price,
        stock_quantity,
        image_urls,
        product:products(id, name, slug, brand)
      `
      )
      .eq("id", id)
      .single();

    if (error) throw error;
    if (!variant) {
      return NextResponse.json({ error: "Variant not found" }, { status: 404 });
    }

    return NextResponse.json(variant);
  } catch (error: any) {
    console.error("Variant API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch variant" },
      { status: 500 }
    );
  }
}
