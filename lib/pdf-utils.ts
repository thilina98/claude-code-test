import jsPDF from "jspdf";
import { formatPrice } from "./utils";
import { format } from "date-fns";

export function generateOrderPDF(order: any) {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.text("Order Receipt", 105, 20, { align: "center" });

  // Store Info
  doc.setFontSize(10);
  doc.text("ModernStore", 105, 30, { align: "center" });
  doc.text("Thank you for your purchase!", 105, 36, { align: "center" });

  // Line separator
  doc.setLineWidth(0.5);
  doc.line(20, 42, 190, 42);

  // Order Information
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Order Information", 20, 52);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  let yPos = 60;

  doc.text(`Order Number: ${order.order_number}`, 20, yPos);
  yPos += 6;
  doc.text(`Tracking Number: ${order.tracking_number}`, 20, yPos);
  yPos += 6;
  doc.text(
    `Order Date: ${format(new Date(order.created_at), "MMM dd, yyyy 'at' h:mm a")}`,
    20,
    yPos
  );
  yPos += 6;
  doc.text(
    `Status: ${order.status.charAt(0).toUpperCase() + order.status.slice(1)}`,
    20,
    yPos
  );
  yPos += 10;

  // Shipping Address
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Shipping Address", 20, yPos);
  yPos += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  const customerName =
    order.shipping_address?.name ||
    `${order.user?.first_name} ${order.user?.last_name}`;
  doc.text(customerName, 20, yPos);
  yPos += 6;

  if (order.shipping_address?.address?.line1) {
    doc.text(order.shipping_address.address.line1, 20, yPos);
    yPos += 6;
  }

  if (order.shipping_address?.address?.line2) {
    doc.text(order.shipping_address.address.line2, 20, yPos);
    yPos += 6;
  }

  if (order.shipping_address?.address?.city) {
    const cityLine = `${order.shipping_address.address.city}, ${order.shipping_address.address.state} ${order.shipping_address.address.postal_code}`;
    doc.text(cityLine, 20, yPos);
    yPos += 6;
  }

  if (order.shipping_address?.address?.country) {
    doc.text(order.shipping_address.address.country, 20, yPos);
    yPos += 6;
  }

  yPos += 6;

  // Line separator
  doc.line(20, yPos, 190, yPos);
  yPos += 10;

  // Order Items
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Order Items", 20, yPos);
  yPos += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);

  // Table header
  doc.setFont("helvetica", "bold");
  doc.text("Product", 20, yPos);
  doc.text("Qty", 130, yPos);
  doc.text("Price", 150, yPos);
  doc.text("Total", 170, yPos);
  yPos += 2;
  doc.line(20, yPos, 190, yPos);
  yPos += 6;

  doc.setFont("helvetica", "normal");

  // Items
  let subtotal = 0;
  for (const item of order.items) {
    const productName =
      item.product_snapshot?.product_name || "Product";
    const variantName = item.product_snapshot?.variant_name || "";
    const itemTotal = item.price_at_purchase * item.quantity;
    subtotal += itemTotal;

    // Product name (truncate if too long)
    const fullName = variantName
      ? `${productName} - ${variantName}`
      : productName;
    const truncatedName =
      fullName.length > 50 ? fullName.substring(0, 47) + "..." : fullName;

    doc.text(truncatedName, 20, yPos);
    doc.text(item.quantity.toString(), 130, yPos);
    doc.text(formatPrice(item.price_at_purchase), 150, yPos);
    doc.text(formatPrice(itemTotal), 170, yPos);
    yPos += 6;

    // Check if we need a new page
    if (yPos > 270) {
      doc.addPage();
      yPos = 20;
    }
  }

  yPos += 4;
  doc.line(20, yPos, 190, yPos);
  yPos += 8;

  // Totals
  const shipping = subtotal > 50 ? 0 : 5.99;

  doc.text("Subtotal:", 130, yPos);
  doc.text(formatPrice(subtotal), 170, yPos);
  yPos += 6;

  doc.text("Shipping:", 130, yPos);
  doc.text(shipping === 0 ? "Free" : formatPrice(shipping), 170, yPos);
  yPos += 2;
  doc.line(130, yPos, 190, yPos);
  yPos += 6;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Total:", 130, yPos);
  doc.text(formatPrice(order.total_amount), 170, yPos);

  // Footer
  yPos = 280;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text(
    "Thank you for shopping with ModernStore!",
    105,
    yPos,
    { align: "center" }
  );
  doc.text(
    "For questions, please contact support@modernstore.com",
    105,
    yPos + 4,
    { align: "center" }
  );

  // Save PDF
  doc.save(`order-${order.order_number}.pdf`);
}
