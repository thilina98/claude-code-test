"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/hooks/useAuth";
import { useCartStore } from "@/lib/stores/cartStore";
import { formatPrice } from "@/lib/utils";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { Loader2 } from "lucide-react";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

interface CartItemWithVariant {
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

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const cartStore = useCartStore();

  const [cartItems, setCartItems] = useState<CartItemWithVariant[]>([]);
  const [clientSecret, setClientSecret] = useState<string>("");
  const [paymentIntentId, setPaymentIntentId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push("/login?redirect=/checkout");
      return;
    }

    loadCheckout();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const loadCheckout = async () => {
    setLoading(true);
    try {
      // Load cart
      const response = await fetch("/api/cart");
      const data = await response.json();
      const items = data.cart?.items || [];

      if (items.length === 0) {
        router.push("/cart");
        return;
      }

      setCartItems(items);

      // Calculate total
      const subtotal = items.reduce(
        (sum: number, item: CartItemWithVariant) =>
          sum + item.variant.price * item.quantity,
        0
      );
      const shipping = subtotal > 50 ? 0 : 5.99;
      const total = subtotal + shipping;

      // Create payment intent
      const paymentResponse = await fetch("/api/stripe/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: total,
          cartItems: items.map((item: CartItemWithVariant) => ({
            variant_id: item.variant_id,
            quantity: item.quantity,
          })),
        }),
      });

      const paymentData = await paymentResponse.json();
      setClientSecret(paymentData.clientSecret);
      setPaymentIntentId(paymentData.paymentIntentId);
    } catch (error) {
      console.error("Checkout loading error:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotal = () => {
    const subtotal = cartItems.reduce(
      (sum, item) => sum + item.variant.price * item.quantity,
      0
    );
    const shipping = subtotal > 50 ? 0 : 5.99;
    return { subtotal, shipping, total: subtotal + shipping };
  };

  if (loading || !clientSecret) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-8">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <p className="mt-4 text-muted-foreground">Loading checkout...</p>
        </div>
      </div>
    );
  }

  const { subtotal, shipping, total } = calculateTotal();

  const appearance = {
    theme: "stripe" as const,
  };

  const options = {
    clientSecret,
    appearance,
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Cart Items */}
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.variant_id} className="flex gap-3">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted">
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
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {item.variant.product.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.variant.name}
                        </p>
                        <p className="text-sm">
                          Qty: {item.quantity} × {formatPrice(item.variant.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : (
                        formatPrice(shipping)
                      )}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Payment Information</CardTitle>
            </CardHeader>
            <CardContent>
              <Elements options={options} stripe={stripePromise}>
                <CheckoutForm
                  cartItems={cartItems}
                  totalAmount={total}
                  paymentIntentId={paymentIntentId}
                  onSuccess={(orderId) => {
                    cartStore.clearCart();
                    router.push(`/orders/${orderId}?success=true`);
                  }}
                />
              </Elements>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
