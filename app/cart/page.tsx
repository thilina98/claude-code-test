"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/lib/stores/cartStore";
import { useAuth } from "@/lib/hooks/useAuth";
import { toast } from "sonner";

interface CartItemWithVariant {
  id?: string;
  variant_id: string;
  quantity: number;
  variant: {
    id: string;
    name: string;
    price: number;
    stock_quantity: number;
    image_urls: string[];
    product: {
      id: string;
      name: string;
      slug: string;
      brand?: string;
    };
  };
}

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const hasHydrated = useCartStore((state) => state._hasHydrated);
  const cartStore = useCartStore();

  const [cartItems, setCartItems] = useState<CartItemWithVariant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return; // Wait for Zustand store to hydrate from localStorage

    // Debug: Check localStorage directly
    const stored = localStorage.getItem('guest-cart-storage');
    console.log("Raw localStorage value:", stored);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        console.log("Parsed cart storage:", parsed);
      } catch (e) {
        console.error("Failed to parse cart storage:", e);
      }
    }

    loadCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, hasHydrated]);

  const loadCart = async () => {
    setLoading(true);
    try {
      if (user) {
        console.log("User is logged in, loading user cart");
        // Merge guest cart if exists
        if (cartStore.items.length > 0) {
          console.log("Merging guest cart items:", cartStore.items);
          const mergeResponse = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ guestCartItems: cartStore.items }),
          });

          if (!mergeResponse.ok) {
            const errorData = await mergeResponse.json();
            console.error("Failed to merge cart:", errorData);
            throw new Error(errorData.error || "Failed to merge cart");
          }

          cartStore.clearCart();
        }

        // Load user cart from database
        const response = await fetch("/api/cart");
        if (!response.ok) {
          const errorData = await response.json();
          console.error("Failed to load user cart:", errorData);
          throw new Error(errorData.error || "Failed to load cart");
        }

        const data = await response.json();
        console.log("User cart loaded:", data);
        setCartItems(data.cart?.items || []);
      } else {
        console.log("Guest user, loading cart from localStorage");
        // Load guest cart with variant details
        const guestItems = cartStore.items;
        console.log("Guest cart items from store:", guestItems);

        if (guestItems.length > 0) {
          const itemsWithDetails = await Promise.all(
            guestItems.map(async (item) => {
              console.log("Fetching variant:", item.variant_id);
              const response = await fetch(`/api/variants/${item.variant_id}`);

              if (!response.ok) {
                console.error(`Failed to fetch variant ${item.variant_id}:`, response.status);
                return null;
              }

              const variant = await response.json();
              console.log("Variant fetched:", variant);
              return { ...item, variant };
            })
          );

          // Filter out null items (failed fetches)
          const validItems = itemsWithDetails.filter(item => item !== null);
          console.log("Valid cart items:", validItems);
          setCartItems(validItems);
        } else {
          console.log("No items in guest cart");
          setCartItems([]);
        }
      }
    } catch (error) {
      console.error("Failed to load cart:", error);
      toast.error("Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (variantId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      if (user) {
        await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variant_id: variantId, quantity: newQuantity }),
        });
      } else {
        cartStore.updateQuantity(variantId, newQuantity);
      }
      await loadCart();
    } catch (error) {
      toast.error("Failed to update quantity");
    }
  };

  const removeItem = async (variantId: string) => {
    try {
      if (user) {
        await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variant_id: variantId, quantity: 0 }),
        });
      } else {
        cartStore.removeItem(variantId);
      }
      await loadCart();
      toast.success("Item removed from cart");
    } catch (error) {
      toast.error("Failed to remove item");
    }
  };

  const clearCart = async () => {
    try {
      if (user) {
        await fetch("/api/cart", { method: "DELETE" });
      } else {
        cartStore.clearCart();
      }
      await loadCart();
      toast.success("Cart cleared");
    } catch (error) {
      toast.error("Failed to clear cart");
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce(
      (sum, item) => sum + item.variant.price * item.quantity,
      0
    );
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>
        <p>Loading cart...</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-md text-center">
          <ShoppingBag className="mx-auto h-20 w-20 text-muted-foreground" />
          <h1 className="mt-6 text-2xl font-bold">Your cart is empty</h1>
          <p className="mt-2 text-muted-foreground">
            Start shopping to add items to your cart
          </p>
          <Button asChild className="mt-6">
            <Link href="/shop">Browse Products</Link>
          </Button>
        </div>
      </div>
    );
  }

  const total = calculateTotal();
  const shipping = total > 50 ? 0 : 5.99;
  const finalTotal = total + shipping;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Shopping Cart</h1>
        <Button variant="outline" size="sm" onClick={clearCart}>
          <Trash2 className="mr-2 h-4 w-4" />
          Clear Cart
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-4 lg:col-span-2">
          {cartItems.map((item) => (
            <Card key={item.variant_id}>
              <CardContent className="p-4">
                <div className="flex gap-4">
                  {/* Image */}
                  <Link
                    href={`/products/${item.variant.product.slug}`}
                    className="shrink-0"
                  >
                    <div className="h-24 w-24 overflow-hidden rounded-md bg-muted">
                      {item.variant.image_urls?.[0] ? (
                        <img
                          src={item.variant.image_urls[0]}
                          alt={item.variant.product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                          No image
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* Details */}
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <Link
                        href={`/products/${item.variant.product.slug}`}
                        className="font-semibold hover:text-primary"
                      >
                        {item.variant.product.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {item.variant.name}
                      </p>
                      {item.variant.product.brand && (
                        <p className="text-sm text-muted-foreground">
                          {item.variant.product.brand}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8"
                          onClick={() =>
                            updateQuantity(item.variant_id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8"
                          onClick={() =>
                            updateQuantity(item.variant_id, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.variant.stock_quantity}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>

                      <span className="font-semibold">
                        {formatPrice(item.variant.price * item.quantity)}
                      </span>

                      <Button
                        size="icon"
                        variant="ghost"
                        className="ml-auto h-8 w-8"
                        onClick={() => removeItem(item.variant_id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {item.variant.stock_quantity < 5 && (
                      <p className="text-sm text-destructive">
                        Only {item.variant.stock_quantity} left in stock!
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardContent className="p-6">
              <h2 className="mb-4 text-xl font-bold">Order Summary</h2>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatPrice(total)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">
                    {shipping === 0 ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      formatPrice(shipping)
                    )}
                  </span>
                </div>

                {shipping > 0 && (
                  <p className="text-sm text-muted-foreground">
                    Add {formatPrice(50 - total)} more for free shipping!
                  </p>
                )}

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatPrice(finalTotal)}</span>
                </div>
              </div>

              <Button
                className="mt-6 w-full"
                size="lg"
                onClick={() => router.push("/checkout")}
              >
                Proceed to Checkout
              </Button>

              <Button variant="outline" className="mt-2 w-full" asChild>
                <Link href="/shop">Continue Shopping</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
