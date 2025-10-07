"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import { Package, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [labelDialogOpen, setLabelDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [creatingLabel, setCreatingLabel] = useState(false);
  const [parcelData, setParcelData] = useState({
    weight: "1",
    length: "10",
    width: "8",
    height: "6",
  });
  const supabase = createClient();

  useEffect(() => {
    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchOrders = async () => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          user:user_profiles(email, first_name, last_name),
          items:order_items(
            id,
            quantity,
            price_at_purchase,
            product_snapshot
          )
        `)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Order fetch error:", error);
        throw error;
      }

      // Debug: Check if we can fetch order_items separately
      const { data: itemsTest, error: itemsError } = await supabase
        .from("order_items")
        .select("*")
        .limit(5);

      console.log("Direct order_items query:", itemsTest, itemsError);

      setOrders(data || []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "default";
      case "shipped":
        return "default";
      case "processing":
        return "secondary";
      case "cancelled":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const handleCreateLabel = (order: any) => {
    setSelectedOrder(order);
    setLabelDialogOpen(true);
  };

  const handleSubmitLabel = async () => {
    if (!selectedOrder) return;

    try {
      setCreatingLabel(true);
      const response = await fetch(
        `/api/admin/orders/${selectedOrder.id}/create-label`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            weight: parseFloat(parcelData.weight),
            length: parseFloat(parcelData.length),
            width: parseFloat(parcelData.width),
            height: parseFloat(parcelData.height),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create label");
      }

      // Update the order in state immediately
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order.id === selectedOrder.id
            ? {
                ...order,
                tracking_number: data.tracking_number,
                label_url: data.label_url,
                carrier: data.carrier,
                shippo_transaction_id: selectedOrder.id, // Mark as having transaction
                status: "processing",
              }
            : order
        )
      );

      toast.success("Shipping label created successfully!");
      setLabelDialogOpen(false);
      setSelectedOrder(null);
    } catch (error: any) {
      console.error("Label creation error:", error);
      toast.error(error.message || "Failed to create shipping label");
    } finally {
      setCreatingLabel(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">Order Management</h1>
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

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Order Management</h1>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No orders found
            </CardContent>
          </Card>
        ) : (
          orders.map((order) => (
            <Card key={order.id}>
              <CardHeader>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-col gap-2">
                    <Badge variant={getStatusColor(order.status) as any} className="w-fit">
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                    <CardTitle className="text-lg">
                      Order {order.order_number}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {order.user?.first_name} {order.user?.last_name} • {order.user?.email}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(order.created_at), "MMM dd, yyyy 'at' h:mm a")}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {order.items?.length || 0} {order.items?.length === 1 ? "item" : "items"}
                    </p>
                    <p className="text-lg font-semibold">
                      {formatPrice(order.total_amount)}
                    </p>
                    {order.tracking_number && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Tracking: {order.tracking_number}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {!order.shippo_transaction_id ? (
                      <Button
                        variant="default"
                        onClick={() => handleCreateLabel(order)}
                      >
                        <Package className="mr-2 h-4 w-4" />
                        Create Shipping Label
                      </Button>
                    ) : order.label_url ? (
                      <Button variant="default" asChild>
                        <a href={order.label_url} target="_blank" rel="noopener noreferrer">
                          <Package className="mr-2 h-4 w-4" />
                          View Label PDF
                        </a>
                      </Button>
                    ) : null}
                    <Button variant="outline" asChild>
                      <Link href={`/orders/${order.id}`}>View Details</Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Create Label Dialog */}
      <Dialog open={labelDialogOpen} onOpenChange={setLabelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Shipping Label</DialogTitle>
            <DialogDescription>
              Enter parcel dimensions to generate a shipping label for order{" "}
              {selectedOrder?.order_number}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="weight" className="text-right">
                Weight (lb)
              </Label>
              <Input
                id="weight"
                type="number"
                step="0.1"
                value={parcelData.weight}
                onChange={(e) =>
                  setParcelData({ ...parcelData, weight: e.target.value })
                }
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="length" className="text-right">
                Length (in)
              </Label>
              <Input
                id="length"
                type="number"
                step="0.1"
                value={parcelData.length}
                onChange={(e) =>
                  setParcelData({ ...parcelData, length: e.target.value })
                }
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="width" className="text-right">
                Width (in)
              </Label>
              <Input
                id="width"
                type="number"
                step="0.1"
                value={parcelData.width}
                onChange={(e) =>
                  setParcelData({ ...parcelData, width: e.target.value })
                }
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="height" className="text-right">
                Height (in)
              </Label>
              <Input
                id="height"
                type="number"
                step="0.1"
                value={parcelData.height}
                onChange={(e) =>
                  setParcelData({ ...parcelData, height: e.target.value })
                }
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setLabelDialogOpen(false)}
              disabled={creatingLabel}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmitLabel} disabled={creatingLabel}>
              {creatingLabel ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Label"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
