"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Package, Download } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import { generateOrderPDF } from "@/lib/pdf-utils";

interface OrderItem {
  id: string;
  quantity: number;
  price_at_purchase: number;
  product_snapshot: any;
  variant?: {
    id: string;
    name: string;
    image_urls: string[];
    product: {
      id: string;
      name: string;
      slug: string;
      brand?: string;
    };
  };
}

interface Order {
  id: string;
  order_number: string;
  tracking_number: string | null;
  total_amount: number;
  status: string;
  created_at: string;
  shipping_address: any;
  items: OrderItem[];
  user: {
    first_name: string;
    last_name: string;
    email: string;
  };
  label_url?: string | null;
  carrier?: string | null;
  estimated_delivery?: string | null;
}

export default function OrderDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderId = params.id as string;
  const success = searchParams.get("success") === "true";

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      const response = await fetch(`/api/orders/${orderId}`);
      const data = await response.json();
      setOrder(data.order);
    } catch (error) {
      console.error("Failed to fetch order:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (order) {
      generateOrderPDF(order);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="mb-8 h-10 w-64" />
        <div className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-40 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Order not found</h1>
        <Button asChild className="mt-4">
          <Link href="/orders">Back to Orders</Link>
        </Button>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "secondary";
      case "processing":
        return "default";
      case "shipped":
        return "default";
      case "delivered":
        return "default";
      case "cancelled":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Success Alert */}
      {success && (
        <Alert className="mb-6 border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <strong>Order placed successfully!</strong> Your order has been confirmed
            and will be processed shortly.
          </AlertDescription>
        </Alert>
      )}

      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Order Details</h1>
          <p className="text-muted-foreground">Order #{order.order_number}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant={getStatusColor(order.status) as any} className="h-fit">
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </Badge>
          <Button variant="outline" onClick={handleDownloadReceipt}>
            <Download className="mr-2 h-4 w-4" />
            Download Receipt
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Order Items */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.items.map((item) => (
                  <div key={item.id}>
                    <div className="flex gap-4">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
                        {item.product_snapshot?.image_url ? (
                          <img
                            src={item.product_snapshot.image_url}
                            alt={item.product_snapshot.product_name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                            No image
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">
                          {item.product_snapshot?.product_name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {item.product_snapshot?.variant_name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          SKU: {item.product_snapshot?.sku}
                        </p>
                        <div className="mt-1 flex items-center gap-4">
                          <span className="text-sm">Qty: {item.quantity}</span>
                          <span className="font-medium">
                            {formatPrice(item.price_at_purchase * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Separator className="mt-4" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card>
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm">
                <p className="font-medium">
                  {order.shipping_address?.name ||
                    `${order.user?.first_name} ${order.user?.last_name}`}
                </p>
                {order.shipping_address?.address?.line1 && (
                  <p>{order.shipping_address.address.line1}</p>
                )}
                {order.shipping_address?.address?.line2 && (
                  <p>{order.shipping_address.address.line2}</p>
                )}
                {order.shipping_address?.address?.city && (
                  <p>
                    {order.shipping_address.address.city},{" "}
                    {order.shipping_address.address.state}{" "}
                    {order.shipping_address.address.postal_code}
                  </p>
                )}
                {order.shipping_address?.address?.country && (
                  <p className="mt-1">{order.shipping_address.address.country}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Summary */}
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground">Order Date</p>
                  <p className="font-medium">
                    {format(new Date(order.created_at), "MMM dd, yyyy 'at' h:mm a")}
                  </p>
                </div>

                <Separator />

                <div>
                  <p className="text-sm text-muted-foreground">Order Number</p>
                  <p className="font-medium">{order.order_number}</p>
                </div>

                <Separator />

                {order.tracking_number && (
                  <>
                    <div>
                      <p className="text-sm text-muted-foreground">Tracking Number</p>
                      <p className="font-medium">{order.tracking_number}</p>
                    </div>
                    <Separator />
                  </>
                )}

                {order.carrier && (
                  <>
                    <div>
                      <p className="text-sm text-muted-foreground">Carrier</p>
                      <p className="font-medium">{order.carrier.toUpperCase()}</p>
                    </div>
                    <Separator />
                  </>
                )}

                {order.estimated_delivery && (
                  <>
                    <div>
                      <p className="text-sm text-muted-foreground">Estimated Delivery</p>
                      <p className="font-medium">
                        {format(new Date(order.estimated_delivery), "MMM dd, yyyy")}
                      </p>
                    </div>
                    <Separator />
                  </>
                )}

                {order.label_url && (
                  <>
                    <div>
                      <p className="text-sm text-muted-foreground">Shipping Label</p>
                      <Button variant="link" className="h-auto p-0" asChild>
                        <a href={order.label_url} target="_blank" rel="noopener noreferrer">
                          View Shipping Label (PDF)
                        </a>
                      </Button>
                    </div>
                    <Separator />
                  </>
                )}

                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatPrice(order.total_amount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {order.status !== "cancelled" && order.status !== "delivered" && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Track Your Order
                </CardTitle>
              </CardHeader>
              <CardContent>
                {order.tracking_number ? (
                  <p className="text-sm text-muted-foreground">
                    Your order is currently being {order.status}. You can track your
                    package using the tracking number provided above.
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Your order is being prepared. A tracking number will be provided
                    once the shipping label is created.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
