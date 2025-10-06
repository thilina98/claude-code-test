"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, ChevronRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";

interface Order {
  id: string;
  order_number: string;
  tracking_number: string;
  total_amount: number;
  status: string;
  created_at: string;
  items: Array<{
    quantity: number;
    price_at_purchase: number;
    product_snapshot: any;
  }>;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch("/api/orders");
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">My Orders</h1>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-md text-center">
          <Package className="mx-auto h-20 w-20 text-muted-foreground" />
          <h1 className="mt-6 text-2xl font-bold">No orders yet</h1>
          <p className="mt-2 text-muted-foreground">
            Start shopping to create your first order
          </p>
          <Button asChild className="mt-6">
            <Link href="/shop">Browse Products</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-lg">Order {order.order_number}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Placed on {format(new Date(order.created_at), "MMM dd, yyyy")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getStatusColor(order.status) as any}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Order Items Preview */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {order.items.slice(0, 4).map((item, idx) => (
                    <div
                      key={idx}
                      className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted"
                    >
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
                  ))}
                  {order.items.length > 4 && (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-medium">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>

                {/* Order Summary */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {order.items.length} {order.items.length === 1 ? "item" : "items"}
                    </p>
                    <p className="text-lg font-semibold">
                      {formatPrice(order.total_amount)}
                    </p>
                  </div>
                  <Button variant="outline" asChild>
                    <Link href={`/orders/${order.id}`}>
                      View Details
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>

                {/* Tracking */}
                {order.status !== "cancelled" && (
                  <div className="rounded-lg bg-muted/50 p-3">
                    <p className="text-sm font-medium">
                      Tracking Number: {order.tracking_number}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
