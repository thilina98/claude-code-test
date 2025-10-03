import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const searchParams = request.nextUrl.searchParams;

    // Parse filters
    const category = searchParams.get("category");
    const subcategory = searchParams.get("subcategory");
    const brand = searchParams.get("brand")?.split(",");
    const tag = searchParams.get("tag");
    const priceMin = searchParams.get("priceMin");
    const priceMax = searchParams.get("priceMax");
    const inStock = searchParams.get("inStock") === "true";
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sortBy") || "newest";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    // Build query
    let query = supabase
      .from("products")
      .select(
        `
        *,
        category:categories!category_id(id, name, slug),
        subcategory:categories!subcategory_id(id, name, slug),
        variants:product_variants(id, price, stock_quantity, image_urls),
        tags:product_tags(*)
      `,
        { count: "exact" }
      );

    // Apply filters
    if (category) {
      const { data: cat } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", category)
        .single();
      if (cat) query = query.eq("category_id", cat.id);
    }

    if (subcategory) {
      const { data: subcat } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", subcategory)
        .single();
      if (subcat) query = query.eq("subcategory_id", subcat.id);
    }

    if (brand && brand.length > 0) {
      query = query.in("brand", brand);
    }

    if (search) {
      query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
    }

    // Execute query
    const { data: products, error, count } = await query;

    if (error) {
      console.error("Products query error:", error);
      throw error;
    }

    console.log(`Fetched ${products?.length || 0} products`);

    // Post-process filtering (for complex conditions)
    let filteredProducts = products || [];

    // Filter by price range
    if (priceMin || priceMax) {
      filteredProducts = filteredProducts.filter((p) => {
        const price = p.variants?.[0]?.price || p.base_price;
        const min = priceMin ? parseFloat(priceMin) : 0;
        const max = priceMax ? parseFloat(priceMax) : Infinity;
        return price >= min && price <= max;
      });
    }

    // Filter by stock
    if (inStock) {
      filteredProducts = filteredProducts.filter((p) =>
        p.variants?.some((v: any) => v.stock_quantity > 0)
      );
    }

    // Filter by tags
    if (tag) {
      filteredProducts = filteredProducts.filter((p) =>
        p.tags?.some((t: any) => t.tag_type === tag)
      );
    }

    // Calculate ratings (simplified - in production, use the view)
    const productsWithRatings = await Promise.all(
      filteredProducts.map(async (product) => {
        const { data: ratings } = await supabase
          .from("product_ratings")
          .select("rating")
          .eq("product_id", product.id);

        const avgRating =
          ratings && ratings.length > 0
            ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
            : 0;

        return {
          ...product,
          rating: avgRating,
          review_count: ratings?.length || 0,
        };
      })
    );

    // Sort
    let sortedProducts = [...productsWithRatings];
    switch (sortBy) {
      case "price_asc":
        sortedProducts.sort((a, b) => {
          const priceA = a.variants?.[0]?.price || a.base_price;
          const priceB = b.variants?.[0]?.price || b.base_price;
          return priceA - priceB;
        });
        break;
      case "price_desc":
        sortedProducts.sort((a, b) => {
          const priceA = a.variants?.[0]?.price || a.base_price;
          const priceB = b.variants?.[0]?.price || b.base_price;
          return priceB - priceA;
        });
        break;
      case "rating":
        sortedProducts.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
      default:
        sortedProducts.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
    }

    // Paginate
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedProducts = sortedProducts.slice(startIndex, endIndex);

    return NextResponse.json({
      products: paginatedProducts,
      pagination: {
        page,
        limit,
        total: sortedProducts.length,
        totalPages: Math.ceil(sortedProducts.length / limit),
      },
    });
  } catch (error: any) {
    console.error("Products API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch products" },
      { status: 500 }
    );
  }
}
