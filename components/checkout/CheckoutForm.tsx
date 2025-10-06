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
  onSuccess: (orderId: string) => void;
}

export function CheckoutForm({
  cartItems,
  totalAmount,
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
        // Create order in database
        const orderResponse = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cartItems,
            shippingAddress: addressValue,
            totalAmount,
            paymentIntentId: paymentIntent.id,
          }),
        });

        const orderData = await orderResponse.json();

        if (orderResponse.ok) {
          toast.success("Order placed successfully!");
          onSuccess(orderData.order.id);
        } else {
          toast.error("Payment succeeded but order creation failed. Please contact support.");
        }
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
