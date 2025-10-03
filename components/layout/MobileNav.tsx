"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, ShoppingBag, User, Package } from "lucide-react";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/orders", label: "Orders", icon: Package },
  { href: "/profile", label: "Profile", icon: User },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col space-y-1">
      <div className="mb-4">
        <h2 className="mb-2 px-4 text-lg font-semibold">Menu</h2>
      </div>
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
              pathname === item.href && "bg-accent text-accent-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
            {item.label}
          </Link>
        );
      })}

      <div className="my-4 border-t" />

      <div className="px-4">
        <h3 className="mb-2 text-sm font-semibold">Categories</h3>
        <div className="flex flex-col space-y-1">
          <Link
            href="/shop?category=electronics"
            className="rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
          >
            Electronics
          </Link>
          <Link
            href="/shop?category=clothing"
            className="rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
          >
            Clothing
          </Link>
          <Link
            href="/shop?category=home-garden"
            className="rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
          >
            Home & Garden
          </Link>
          <Link
            href="/shop?category=sports-outdoors"
            className="rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
          >
            Sports & Outdoors
          </Link>
          <Link
            href="/shop?category=books-media"
            className="rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
          >
            Books & Media
          </Link>
          <Link
            href="/shop?category=beauty-health"
            className="rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent"
          >
            Beauty & Health
          </Link>
        </div>
      </div>
    </nav>
  );
}

// Mobile bottom navigation bar
export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background md:hidden">
      <div className="grid h-16 grid-cols-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-xs transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
