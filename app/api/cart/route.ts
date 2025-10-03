import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// GET user's cart
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's cart with items and variants
    const { data: cart } = await supabase
      .from("carts")
      .select(
        `
        id,
        items:cart_items(
          id,
          variant_id,
          quantity,
          variant:product_variants(
            id,
            sku,
            name,
            price,
            stock_quantity,
            image_urls,
            product:products(id, name, slug, brand)
          )
        )
      `
      )
      .eq("user_id", user.id)
      .single();

    return NextResponse.json({ cart: cart || { items: [] } });
  } catch (error: any) {
    console.error("Cart GET error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

// POST - Merge guest cart with user cart on login
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { guestCartItems } = await request.json();
    console.log("Merging guest cart for user:", user.id, "Items:", guestCartItems);

    // Get or create user's cart
    let { data: userCart, error: cartFetchError } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (cartFetchError && cartFetchError.code !== 'PGRST116') {
      console.error("Error fetching cart:", cartFetchError);
      throw cartFetchError;
    }

    if (!userCart) {
      console.log("Creating new cart for user:", user.id);
      const { data: newCart, error: createError } = await supabase
        .from("carts")
        .insert({ user_id: user.id })
        .select("id")
        .single();

      if (createError) {
        console.error("Error creating cart:", createError);
        throw createError;
      }

      userCart = newCart;
    }

    if (!userCart) {
      throw new Error("Failed to create cart");
    }

    console.log("User cart ID:", userCart.id);

    // Merge guest items into user cart
    if (guestCartItems && guestCartItems.length > 0) {
      for (const guestItem of guestCartItems) {
        // Check if item already exists in user cart
        const { data: existingItem } = await supabase
          .from("cart_items")
          .select("id, quantity")
          .eq("cart_id", userCart.id)
          .eq("variant_id", guestItem.variant_id)
          .single();

        if (existingItem) {
          // Update quantity
          await supabase
            .from("cart_items")
            .update({
              quantity: existingItem.quantity + guestItem.quantity,
            })
            .eq("id", existingItem.id);
        } else {
          // Insert new item
          await supabase.from("cart_items").insert({
            cart_id: userCart.id,
            variant_id: guestItem.variant_id,
            quantity: guestItem.quantity,
          });
        }
      }
    }

    // Return updated cart
    const { data: updatedCart } = await supabase
      .from("carts")
      .select(
        `
        id,
        items:cart_items(
          id,
          variant_id,
          quantity,
          variant:product_variants(
            id,
            sku,
            name,
            price,
            stock_quantity,
            image_urls,
            product:products(id, name, slug, brand)
          )
        )
      `
      )
      .eq("id", userCart.id)
      .single();

    return NextResponse.json({ cart: updatedCart });
  } catch (error: any) {
    console.error("Cart merge error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to merge cart" },
      { status: 500 }
    );
  }
}

// PUT - Update cart item quantity or add new item
export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { variant_id, quantity } = await request.json();

    // Check if user profile exists
    const { data: profile, error: profileError } = await supabase
      .from("user_profiles")
      .select("id")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      console.error("User profile not found:", profileError);
      return NextResponse.json(
        { error: "User profile not found. Please complete your profile setup." },
        { status: 400 }
      );
    }

    // Get or create cart
    let { data: cart, error: cartError } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (cartError && cartError.code === 'PGRST116') {
      // Cart doesn't exist, create it
      const { data: newCart, error: createError } = await supabase
        .from("carts")
        .insert({ user_id: user.id })
        .select("id")
        .single();

      if (createError) {
        console.error("Error creating cart:", createError);
        throw createError;
      }

      cart = newCart;
    } else if (cartError) {
      console.error("Error fetching cart:", cartError);
      throw cartError;
    }

    if (!cart) {
      return NextResponse.json({ error: "Failed to get or create cart" }, { status: 500 });
    }

    if (quantity === 0) {
      // Remove item
      await supabase
        .from("cart_items")
        .delete()
        .eq("cart_id", cart.id)
        .eq("variant_id", variant_id);
    } else {
      // Update or insert item
      const { data: existingItem } = await supabase
        .from("cart_items")
        .select("id, quantity")
        .eq("cart_id", cart.id)
        .eq("variant_id", variant_id)
        .single();

      if (existingItem) {
        // Item exists, add to existing quantity
        await supabase
          .from("cart_items")
          .update({ quantity: existingItem.quantity + quantity })
          .eq("id", existingItem.id);
      } else {
        // Item doesn't exist, create new
        await supabase.from("cart_items").insert({
          cart_id: cart.id,
          variant_id,
          quantity,
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Cart update error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update cart" },
      { status: 500 }
    );
  }
}

// DELETE - Clear cart
export async function DELETE(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: cart } = await supabase
      .from("carts")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (cart) {
      await supabase.from("cart_items").delete().eq("cart_id", cart.id);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Cart clear error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to clear cart" },
      { status: 500 }
    );
  }
}
