import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const supabase = await createClient();

    // Get product with all related data
    const { data: product, error } = await supabase
      .from("products")
      .select(
        `
        *,
        category:categories!category_id(id, name, slug),
        subcategory:categories!subcategory_id(id, name, slug),
        variants:product_variants(
          id,
          sku,
          name,
          price,
          stock_quantity,
          image_urls,
          variant_values:product_variant_values(
            id,
            option_value:variant_option_values(
              id,
              value,
              option:variant_options(id, name)
            )
          )
        ),
        variant_options:product_variant_options(
          id,
          option:variant_options(
            id,
            name,
            display_order,
            values:variant_option_values(id, value, display_order)
          )
        ),
        tags:product_tags(*)
      `
      )
      .eq("slug", slug)
      .single();

    if (error) throw error;
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Get ratings
    const { data: ratings } = await supabase
      .from("product_ratings")
      .select("*, user:user_profiles(first_name, last_name)")
      .eq("product_id", product.id)
      .order("created_at", { ascending: false });

    const avgRating =
      ratings && ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
        : 0;

    return NextResponse.json({
      ...product,
      rating: avgRating,
      review_count: ratings?.length || 0,
      ratings: ratings || [],
    });
  } catch (error: any) {
    console.error("Product detail API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch product" },
      { status: 500 }
    );
  }
}
