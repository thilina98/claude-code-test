# Shippo Integration Guide

## Overview
Your e-commerce application now integrates with Shippo for real shipping label generation and order tracking. The custom tracking number generator has been removed and replaced with Shippo's carrier-based tracking system.

## What Changed

### Removed
- `generateTrackingNumber()` function - Custom fake tracking numbers
- Automatic tracking number generation on order creation

### Added
- **Shippo SDK** integration for real carrier labels
- **Admin shipping label creation** workflow
- **Real tracking numbers** from USPS, UPS, FedEx, etc.
- **Shipping label PDFs** with barcodes
- **Webhook support** for tracking status updates

## Setup Instructions

### 1. Get Shippo API Key
1. Sign up at https://apps.goshippo.com/join
2. Log in to https://portal.goshippo.com/api-config/api
3. Generate a **Test API Key** (starts with `shippo_test_`)
4. Add to your `.env.local`:
   ```
   SHIPPO_API_KEY=shippo_test_your_key_here
   ```

### 2. Run Database Migration
Apply the Shippo fields migration:
```bash
# If using Supabase CLI
supabase db push

# Or apply manually in Supabase dashboard
# Run: supabase/migrations/011_add_shippo_fields.sql
```

This adds:
- `shippo_transaction_id` - Shippo transaction reference
- `label_url` - PDF shipping label URL
- `carrier` - Carrier name (USPS, UPS, etc.)
- `estimated_delivery` - Estimated delivery date
- Makes `tracking_number` nullable (populated after label creation)

### 3. Configure Webhook (Optional but Recommended)
Set up Shippo webhook for automatic tracking updates:

1. Go to https://portal.goshippo.com/settings/api
2. Add webhook URL: `https://your-domain.com/api/shippo/webhook`
3. Select events: `track_updated`, `transaction_created`, `transaction_updated`
4. Webhook will auto-update order status based on tracking

## How It Works

### Order Flow

#### 1. Customer Places Order
- Order created with `tracking_number: null`
- Status: `pending`
- No shipping label yet

#### 2. Payment Completes (Stripe webhook)
- Order status → `confirmed`
- Payment status → `completed`
- Admin can now create shipping label

#### 3. Admin Creates Shipping Label
1. Admin visits `/admin/orders`
2. Clicks "Create Label" on paid order
3. Enters parcel dimensions:
   - Weight (lb)
   - Length, Width, Height (inches)
4. System calls Shippo API:
   - Creates shipment with warehouse → customer addresses
   - Gets rates from multiple carriers
   - Selects cheapest rate
   - Purchases label
5. Order updated with:
   - Real tracking number from carrier
   - PDF label URL
   - Carrier name
   - Estimated delivery date
   - Status → `processing`

#### 4. Tracking Updates (via webhook)
- Shippo sends tracking status updates
- Order status automatically updated:
  - `IN_TRANSIT` → `shipped`
  - `DELIVERED` → `delivered`
  - `FAILURE` → `cancelled`

## Test Addresses

### From Address (Warehouse)
Already configured in `lib/shippo.ts`:
```
Shawn Ippotle
Shippo
215 Clayton St.
San Francisco, CA 94117
```

### To Address (Test Orders)
Use this address when placing test orders:
```
Name: Mr Hippo
Address: 965 Mission St., Ste 201
City: San Francisco
State: CA
ZIP: 94103
Country: US
```

## API Endpoints

### Admin - Create Shipping Label
```
POST /api/admin/orders/[id]/create-label
Body: {
  weight: 1.5,
  length: 10,
  width: 8,
  height: 6
}
```

### Webhook - Tracking Updates
```
POST /api/shippo/webhook
Body: Shippo webhook event payload
```

## Testing

### 1. Create Test Order
1. Add items to cart
2. Checkout with test address (Mr Hippo address above)
3. Pay with Stripe test card: `4242 4242 4242 4242`
4. Order created with status `pending`

### 2. Confirm Payment
- Stripe webhook will update to `confirmed`
- Check `/admin/orders` - "Create Label" button appears

### 3. Create Shipping Label
1. Click "Create Label"
2. Enter parcel dimensions (defaults: 1 lb, 10x8x6 inches)
3. Click "Create Label"
4. Shippo generates real label with tracking

### 4. Verify Label Creation
- Order now has tracking number
- "View Label" button appears → opens PDF
- Order details show carrier & estimated delivery
- Status changed to `processing`

### 5. Test Tracking Updates (Optional)
- In test mode, Shippo provides test tracking numbers
- Check tracking status in Shippo dashboard
- Webhook updates order status automatically

## File Structure

```
lib/
  shippo.ts                 # Shippo client & warehouse address
  types/index.ts           # Updated Order interface

app/api/
  orders/route.ts          # Updated: no tracking generation
  admin/orders/[id]/
    create-label/route.ts  # New: label creation endpoint
  shippo/
    webhook/route.ts       # New: tracking webhooks

app/admin/
  orders/page.tsx          # Updated: label creation UI

app/orders/[id]/
  page.tsx                 # Updated: show Shippo tracking info

supabase/migrations/
  011_add_shippo_fields.sql # Database migration
```

## Key Features

### ✅ Real Carrier Integration
- USPS, UPS, FedEx, DHL support
- Actual tracking numbers that work
- Real shipping labels with barcodes

### ✅ Rate Shopping
- Compares rates across carriers
- Automatically selects cheapest option
- Shows estimated delivery times

### ✅ Professional Labels
- PDF format with barcode
- Printer-ready
- Includes carrier branding

### ✅ Automatic Tracking
- Webhook updates order status
- Customer sees real tracking info
- No manual updates needed

## Common Issues

### "SHIPPO_API_KEY is not defined"
- Add `SHIPPO_API_KEY=shippo_test_...` to `.env.local`
- Restart Next.js dev server

### "No shipping rates available"
- Check addresses are valid
- Verify parcel dimensions are reasonable
- Ensure using supported carrier regions

### Label Already Created
- Each order can only have one label
- Check `shippo_transaction_id` not null
- Create new order for testing

### Webhook Not Firing
- Check webhook URL is public (not localhost)
- Use ngrok for local testing: `ngrok http 3000`
- Verify webhook URL in Shippo dashboard

## Next Steps

### Recommended Enhancements
1. **Rate Selection at Checkout**
   - Show shipping options to customers
   - Let them choose carrier/speed
   - Calculate real shipping costs

2. **Bulk Label Printing**
   - Print multiple labels at once
   - Export labels for batch processing

3. **Return Labels**
   - Generate return labels
   - Email to customers

4. **Tracking Emails**
   - Send tracking number via email
   - Notify on delivery status changes

5. **International Shipping**
   - Add customs forms support
   - Handle international rates

## Support Resources

- Shippo Docs: https://docs.goshippo.com
- Shippo API Reference: https://docs.goshippo.com/docs/reference
- Test Mode Guide: https://docs.goshippo.com/docs/guides_general/test-mode
- Webhook Guide: https://docs.goshippo.com/docs/guides_general/webhooks

## Summary

You now have a fully functional Shippo integration that:
- ✅ Generates real shipping labels with tracking
- ✅ Removes fake tracking number generation
- ✅ Provides professional carrier-based shipping
- ✅ Updates order status automatically via webhooks
- ✅ Allows admin to manage fulfillment efficiently

The integration follows Shippo's best practices and is ready for production use (just switch to live API keys).
