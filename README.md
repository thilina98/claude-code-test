# E-Commerce Application

A production-grade e-commerce web application built with Next.js 14, TypeScript, Tailwind CSS, Supabase, and Stripe.

## ✨ Features

### Customer Features
- 🛍️ Browse products by category/subcategory
- 🔍 Advanced filtering (price, availability, brand, rating, color, size, tags)
- 🔎 Real-time search functionality
- 🎨 Product variants (color, size, storage, etc.)
- 🛒 Guest and authenticated shopping carts with automatic merge
- 💰 Real-time dynamic pricing
- 💳 Stripe payment integration
- 📦 Order tracking with tracking numbers
- 📄 Downloadable PDF receipts
- ⭐ Purchase-verified product ratings (1-10 stars)
- 🔐 Email/password and Google OAuth authentication

### Admin/Employee Features
- 📊 Admin dashboard with statistics
- 🏷️ Product management interface
- 📋 Order management and status updates
- 👥 Role-based access control (customer/employee/admin)
- 🔒 Protected admin routes

### Technical Features
- 📱 Responsive design (desktop mega-menu, mobile bottom-nav)
- 🔄 Dynamic variant options system (reusable across products)
- 📊 Real-time stock tracking with automatic updates
- 🔒 Row Level Security (RLS) in database
- 🛡️ Production-ready security measures
- ⚡ Optimistic UI updates
- 🎯 Server-side rendering for SEO

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API routes
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth (email/password + Google OAuth)
- **Payments**: Stripe (with test mode support)
- **State Management**: Zustand (cart), React Context
- **Forms**: React Hook Form + Zod validation
- **PDF Generation**: jsPDF
- **Notifications**: Sonner (toast notifications)

## 🚀 Quick Start

**For detailed setup instructions, see [SETUP_GUIDE.md](SETUP_GUIDE.md)**

### Prerequisites

- Node.js 18+ and npm
- Supabase account ([sign up at supabase.com](https://supabase.com))
- Stripe account ([sign up at stripe.com](https://stripe.com))

### 1. Clone and Install

\`\`\`bash
git clone <your-repo>
cd claude-code-project
npm install
\`\`\`

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **Project Settings** > **API** and copy:
   - Project URL
   - `anon public` key
   - `service_role` key (keep this secret!)

### 3. Configure Environment Variables

\`\`\`bash
cp .env.local.example .env.local
\`\`\`

Edit `.env.local` with your Supabase credentials:

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

### 4. Initialize Database

#### Option A: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project
2. Navigate to **SQL Editor**
3. Copy and paste the content from `supabase/migrations/001_initial_schema.sql`
4. Click **Run** to execute the migration

#### Option B: Using Supabase CLI

\`\`\`bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
\`\`\`

### 5. Create Test Users

1. Go to **Authentication** > **Users** in Supabase Dashboard
2. Click **Add user** and create three users:
   - **Admin**: admin@example.com (password: Admin123!)
   - **Employee**: employee@example.com (password: Employee123!)
   - **Customer**: customer@example.com (password: Customer123!)

3. After creating users, note their UUIDs

### 6. Seed Database

1. Open `supabase/seed.sql`
2. At the top of the file, replace the comment with actual INSERT statements:

\`\`\`sql
INSERT INTO user_profiles (id, email, first_name, last_name, role) VALUES
('ADMIN_UUID', 'admin@example.com', 'Admin', 'User', 'admin'),
('EMPLOYEE_UUID', 'employee@example.com', 'Employee', 'User', 'employee'),
('CUSTOMER_UUID', 'customer@example.com', 'John', 'Doe', 'customer');
\`\`\`

3. Go to **SQL Editor** in Supabase Dashboard
4. Paste the entire `supabase/seed.sql` content
5. Click **Run**

### 7. Set Up Google OAuth (Optional)

1. Go to **Authentication** > **Providers** in Supabase Dashboard
2. Enable **Google** provider
3. Follow [Supabase Google OAuth guide](https://supabase.com/docs/guides/auth/social-login/auth-google)
4. Add authorized redirect URL: `https://<your-project-ref>.supabase.co/auth/v1/callback`

### 8. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

\`\`\`
/
├── app/                      # Next.js app directory
│   ├── (auth)/              # Authentication pages (login, signup)
│   ├── (customer)/          # Customer-facing pages
│   ├── (admin)/             # Admin portal
│   ├── api/                 # API routes
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Global styles
├── components/              # React components
│   ├── ui/                  # shadcn/ui components
│   ├── layout/              # Header, footer, nav
│   ├── product/             # Product-related components
│   ├── cart/                # Cart components
│   └── admin/               # Admin components
├── lib/                     # Utilities and helpers
│   ├── supabase/            # Supabase clients
│   ├── types/               # TypeScript types
│   ├── hooks/               # Custom React hooks
│   ├── stores/              # Zustand stores
│   └── utils.ts             # Helper functions
├── supabase/
│   ├── migrations/          # Database migrations
│   └── seed.sql             # Seed data
└── middleware.ts            # Auth middleware
\`\`\`

## Database Schema

### Core Tables
- **user_profiles**: Extended user data (first_name, last_name, role)
- **categories**: Product categories with subcategory support
- **products**: Product catalog
- **product_variants**: SKUs with pricing and stock
- **variant_options**: Reusable options (Size, Color, etc.)
- **variant_option_values**: Option values (XS, Red, etc.)
- **product_tags**: Sales, discounts, badges
- **carts** & **cart_items**: Shopping carts (guest + user)
- **orders** & **order_items**: Order history
- **product_ratings**: Purchase-verified ratings

### Key Design Decisions

1. **Variant Options System**: Reusable options across products for scalability
2. **Dynamic Pricing**: Cart stores only `variant_id`, price always fetched from `product_variants`
3. **Guest Cart Merge**: Guest carts (localStorage) merge with user carts on login
4. **RLS Policies**: Row-level security for data protection

## Test Users

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | Admin123! | Admin |
| employee@example.com | Employee123! | Employee |
| customer@example.com | Customer123! | Customer |

## Common Tasks

### Adding shadcn/ui Components

\`\`\`bash
npx shadcn@latest add button
npx shadcn@latest add card
# etc.
\`\`\`

### Running Database Migrations

\`\`\`bash
# Create new migration
supabase migration new migration_name

# Apply migrations
supabase db push
\`\`\`

### Building for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## Next Steps

1. Complete variant setup for all 50+ products in seed data
2. Implement remaining UI pages (this README will be updated as implementation progresses)
3. Add payment integration with Stripe
4. Implement search autocomplete
5. Add email notifications for orders
6. Set up production deployment

## License

MIT
