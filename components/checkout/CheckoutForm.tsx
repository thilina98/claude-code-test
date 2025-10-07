"use client";

import { useState } from "react";
import {
  PaymentElement,
  AddressElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface CheckoutFormProps {
  cartItems: Array<{
    variant_id: string;
    quantity: number;
  }>;
  totalAmount: number;
  paymentIntentId: string;
  onSuccess: (orderId: string) => void;
}

export function CheckoutForm({
  cartItems,
  totalAmount,
  paymentIntentId,
  onSuccess,
}: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setLoading(true);

    try {
      // Get address data
      const addressElement = elements.getElement("address");
      const { complete, value: addressValue } = await addressElement!.getValue();

      if (!complete) {
        toast.error("Please complete the shipping address");
        setLoading(false);
        return;
      }

      // Create order in database with shipping address
      const orderResponse = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartItems,
          shippingAddress: addressValue,
          totalAmount,
        }),
      });

      if (!orderResponse.ok) {
        toast.error("Failed to create order. Please try again.");
        setLoading(false);
        return;
      }

      const orderData = await orderResponse.json();
      const orderId = orderData.order.id;

      // Link order with payment intent
      await fetch("/api/orders/link-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          paymentIntentId,
        }),
      });

      // Confirm payment
      const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
      });

      if (confirmError) {
        toast.error(confirmError.message || "Payment failed");
        setLoading(false);
        return;
      }

      if (paymentIntent?.status === "succeeded") {
        // Payment succeeded - webhook will update order status to confirmed
        toast.success("Order placed successfully!");
        onSuccess(orderId);
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast.error("An error occurred during checkout");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Shipping Address */}
      <div>
        <h3 className="mb-4 text-lg font-semibold">Shipping Address</h3>
        <AddressElement
          options={{
            mode: "shipping",
            allowedCountries: ["US"],
          }}
        />
      </div>

      {/* Payment Details */}
      <div>
        <h3 className="mb-4 text-lg font-semibold">Payment Details</h3>
        <PaymentElement />
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={!stripe || !elements || loading}
      >
        {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
        {loading ? "Processing..." : "Place Order"}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        By placing your order, you agree to our terms and conditions. Your payment
        information is securely processed by Stripe.
      </p>
    </form>
  );
}
