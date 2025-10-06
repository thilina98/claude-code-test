# E-Commerce Application - Complete Setup Guide

## 🎯 What's Been Built

A production-grade e-commerce application with:
- ✅ Full authentication (Email/Password + Google OAuth)
- ✅ Product catalog with advanced filtering
- ✅ Shopping cart (guest + user with automatic merge)
- ✅ Stripe payment integration
- ✅ Order management with PDF receipts
- ✅ Admin portal
- ✅ Real-time dynamic pricing
- ✅ Responsive design (desktop + mobile)

## 📋 Prerequisites

1. **Node.js 18+** and npm
2. **Supabase account** (free tier is fine)
3. **Stripe account** (test mode is fine for development)

## 🚀 Setup Instructions

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Set Up Supabase

1. **Create a new project** at [supabase.com](https://supabase.com)

2. **Get your credentials**:
   - Go to **Project Settings** > **API**
   - Copy:
     - Project URL
     - `anon public` key
     - `service_role` key (keep secret!)

3. **Create environment file**:
```bash
cp .env.local.example .env.local
```

4. **Edit `.env.local`** with your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### Step 3: Initialize Database

1. Go to Supabase Dashboard > **SQL Editor**

2. **Run the migration**:
   - Copy the entire content of `supabase/migrations/001_initial_schema.sql`
   - Paste into SQL Editor
   - Click **Run**

   This creates:
   - 14 tables with relationships
   - Row Level Security policies
   - Indexes for performance
   - Triggers for timestamps

### Step 4: Create Test Users

1. Go to **Authentication** > **Users** in Supabase Dashboard

2. Click **Add user** > **Create new user** and create three users:

   **Admin User:**
   - Email: `admin@example.com`
   - Password: `Admin123!`
   - Confirm password: Check the box

   **Employee User:**
   - Email: `employee@example.com`
   - Password: `Employee123!`

   **Customer User:**
   - Email: `customer@example.com`
   - Password: `Customer123!`

3. **Note the user IDs** (UUIDs) for each user

### Step 5: Seed the Database

1. Open `supabase/seed.sql`

2. At the top of the file (around line 15), find the commented INSERT statement

3. Replace it with actual user IDs:
```sql
INSERT INTO user_profiles (id, email, first_name, last_name, role) VALUES
('ADMIN_UUID_HERE', 'admin@example.com', 'Admin', 'User', 'admin'),
('EMPLOYEE_UUID_HERE', 'employee@example.com', 'Employee', 'User', 'employee'),
('CUSTOMER_UUID_HERE', 'customer@example.com', 'John', 'Doe', 'customer');
```

4. Go to **SQL Editor** in Supabase

5. Paste the **entire** `supabase/seed.sql` content

6. Click **Run**

This seeds:
- 3 user profiles
- 6 categories + 9 subcategories
- 50+ products with variants
- Variant options (Size, Color, Storage, Material)
- Product tags (on sale, free shipping, new arrivals)

### Step 6: Set Up Stripe

1. **Create a Stripe account** at [stripe.com](https://stripe.com)

2. **Get your API keys**:
   - Go to **Developers** > **API keys**
   - Copy both:
     - Publishable key (starts with `pk_test_`)
     - Secret key (starts with `sk_test_`)

3. **Add to `.env.local`**:
```env
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

4. **For local testing**, the webhook secret can be a dummy value initially

### Step 7: Set Up Google OAuth (Optional)

1. Go to **Authentication** > **Providers** in Supabase Dashboard

2. Enable **Google** provider

3. Follow the [Supabase Google OAuth guide](https://supabase.com/docs/guides/auth/social-login/auth-google)

4. Add authorized redirect URL:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```

### Step 8: Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🧪 Testing the Application

### Test User Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | Admin123! | Admin |
| employee@example.com | Employee123! | Employee |
| customer@example.com | Customer123! | Customer |

### Test Stripe Payments

Use these test card numbers:
- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- Any future expiry date (e.g., 12/34)
- Any 3-digit CVC

## 🎨 Features Overview

### Customer Features

1. **Browse Products** (`/shop`)
   - Filter by category, price, availability, brand, tags
   - Search with real-time results
   - Sort by price, rating, newest
   - Pagination

2. **Product Details** (`/products/[slug]`)
   - View product images
   - Select variants (size, color, etc.)
   - Read ratings and reviews
   - Add to cart

3. **Shopping Cart** (`/cart`)
   - Guest cart (localStorage)
   - User cart (database)
   - Automatic merge on login
   - Real-time pricing
   - Quantity adjustment

4. **Checkout** (`/checkout`)
   - Stripe payment integration
   - Shipping address collection
   - Order confirmation

5. **Orders** (`/orders`)
   - View order history
   - Track orders
   - Download PDF receipts

### Admin Features

1. **Dashboard** (`/admin`)
   - Overview statistics
   - Quick actions

2. **Product Management** (`/admin/products`)
   - View all products
   - (Full CRUD to be completed)

3. **Order Management** (`/admin/orders`)
   - View all orders
   - Update order status
   - (Full management to be completed)

## 📁 Project Structure

```
/
├── app/
│   ├── (auth)/           # Login & Signup pages
│   ├── admin/            # Admin portal
│   ├── api/              # API routes
│   │   ├── products/     # Product APIs
│   │   ├── cart/         # Cart APIs
│   │   ├── orders/       # Order APIs
│   │   └── stripe/       # Stripe integration
│   ├── cart/             # Shopping cart page
│   ├── checkout/         # Checkout page
│   ├── orders/           # Order history & details
│   ├── products/         # Product detail pages
│   ├── profile/          # User profile
│   └── shop/             # Product catalog
├── components/
│   ├── checkout/         # Checkout components
│   ├── layout/           # Header, Footer, Nav
│   ├── product/          # Product cards, filters
│   └── ui/               # shadcn/ui components
├── lib/
│   ├── supabase/         # Supabase clients
│   ├── hooks/            # Custom React hooks
│   ├── stores/           # Zustand stores
│   ├── types/            # TypeScript types
│   ├── stripe.ts         # Stripe configuration
│   ├── pdf-utils.ts      # PDF generation
│   └── utils.ts          # Helper functions
└── supabase/
    ├── migrations/       # Database schema
    └── seed.sql          # Sample data
```

## 🔐 Security Features

- Row Level Security (RLS) on all tables
- Role-based access control (customer/employee/admin)
- Protected API routes
- Secure authentication via Supabase
- PCI-compliant payments via Stripe

## 🐛 Troubleshooting

### Common Issues

**1. "Module not found" errors**
```bash
npm install
```

**2. Database connection errors**
- Check your Supabase credentials in `.env.local`
- Ensure the project URL and keys are correct

**3. Authentication not working**
- Verify Supabase Auth is enabled
- Check if users were created in Supabase Dashboard
- Ensure user profiles were inserted via seed script

**4. Stripe payments failing**
- Confirm Stripe keys are in `.env.local`
- Use test card: 4242 4242 4242 4242
- Check Stripe Dashboard for errors

**5. Products not showing**
- Ensure you ran the seed script
- Check Supabase table browser for data

## 📝 Next Steps

### Features to Complete

1. **Product Rating System**
   - Rating submission form
   - Purchase verification
   - API endpoints

2. **Advanced Admin Features**
   - Full product CRUD interface
   - Image upload
   - Inventory management
   - Order status updates

3. **Production Enhancements**
   - Email notifications
   - Search autocomplete
   - Wishlist functionality
   - Product recommendations

### Deployment

1. **Vercel** (Recommended for Next.js)
   - Connect your Git repository
   - Add environment variables
   - Deploy

2. **Stripe Webhooks** (Production)
   - Set up webhook endpoint
   - Handle payment events
   - Update order status

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Stripe Documentation](https://stripe.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com)

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section
2. Review the database schema in `supabase/migrations/`
3. Inspect browser console and server logs

---

**Built with Next.js 14, TypeScript, Tailwind CSS, Supabase, and Stripe**
