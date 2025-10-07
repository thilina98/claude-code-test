"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, ShoppingCart, Truck, Shield, ChevronLeft } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/lib/stores/cartStore";
import { useAuth } from "@/lib/hooks/useAuth";
import { toast } from "sonner";

interface VariantOption {
  id: string;
  name: string;
  values: Array<{ id: string; value: string }>;
}

interface Variant {
  id: string;
  name: string;
  price: number;
  stock_quantity: number;
  image_urls: string[];
  variant_values: Array<{
    option_value: {
      id: string;
      value: string;
      option: { id: string; name: string };
    };
  }>;
}

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { user } = useAuth();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [mainImage, setMainImage] = useState<string>("");

  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    fetchProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      // Set initial selected variant
      const firstVariant = product.variants[0];
      setSelectedVariant(firstVariant);

      // Set initial selected options from first variant
      const initialOptions: Record<string, string> = {};
      firstVariant.variant_values?.forEach((vv: any) => {
        initialOptions[vv.option_value.option.id] = vv.option_value.id;
      });
      setSelectedOptions(initialOptions);

      // Set initial image
      if (firstVariant.image_urls && firstVariant.image_urls.length > 0) {
        setMainImage(firstVariant.image_urls[0]);
      }
    }
  }, [product]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/products/${slug}`);
      const data = await response.json();

      if (response.ok) {
        setProduct(data);
      }
    } catch (error) {
      console.error("Failed to fetch product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleOptionChange = (optionId: string, valueId: string) => {
    const newOptions = { ...selectedOptions, [optionId]: valueId };
    setSelectedOptions(newOptions);

    // Find matching variant
    const matchingVariant = product.variants.find((v: Variant) => {
      const variantOptions = v.variant_values?.map(
        (vv) => vv.option_value.id
      );
      const selectedValues = Object.values(newOptions);
      return selectedValues.every((val) => variantOptions?.includes(val));
    });

    if (matchingVariant) {
      setSelectedVariant(matchingVariant);
      if (matchingVariant.image_urls?.[0]) {
        setMainImage(matchingVariant.image_urls[0]);
      }
    }
  };

  const handleAddToCart = async () => {
    if (!selectedVariant) return;

    try {
      if (user) {
        // Logged-in user: save to database
        const response = await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variant_id: selectedVariant.id, quantity: 1 }),
        });

        if (!response.ok) {
          throw new Error("Failed to add to cart");
        }

        toast.success("Added to cart!");
      } else {
        // Guest user: save to localStorage
        addItem(selectedVariant.id);
        toast.success("Added to cart!");
      }
    } catch (error) {
      console.error("Failed to add to cart:", error);
      toast.error("Failed to add to cart");
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 md:grid-cols-2">
          <Skeleton className="aspect-square w-full" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-1/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <Button asChild className="mt-4">
          <Link href="/shop">Back to Shop</Link>
        </Button>
      </div>
    );
  }

  const saleTag = product.tags?.find(
    (tag: any) =>
      tag.tag_type === "on_sale" &&
      (!tag.valid_until || new Date(tag.valid_until) > new Date())
  );

  const displayPrice = saleTag?.sale_price || selectedVariant?.price || product.base_price;
  const originalPrice = saleTag ? selectedVariant?.price || product.base_price : null;
  const isOutOfStock = !selectedVariant || selectedVariant.stock_quantity === 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-foreground">
          Shop
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="hover:text-foreground"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
            {mainImage ? (
              <img
                src={mainImage}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No image available
              </div>
            )}

            {/* Badges */}
            <div className="absolute left-4 top-4 flex flex-col gap-2">
              {product.tags?.some((t: any) => t.tag_type === "new_arrival") && (
                <Badge>New</Badge>
              )}
              {saleTag && (
                <Badge variant="destructive">
                  Sale {saleTag.discount_percentage ? `${Math.round(saleTag.discount_percentage)}% OFF` : ''}
                </Badge>
              )}
              {product.tags?.some((t: any) => t.tag_type === "free_shipping") && (
                <Badge variant="secondary">Free Shipping</Badge>
              )}
            </div>
          </div>

          {/* Thumbnail images */}
          {selectedVariant?.image_urls && selectedVariant.image_urls.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {selectedVariant.image_urls.map((url: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setMainImage(url)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                    mainImage === url ? "border-primary" : "border-transparent"
                  }`}
                >
                  <img src={url} alt={`${product.name} ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold">{product.name}</h1>
            {product.brand && (
              <p className="mt-1 text-muted-foreground">{product.brand}</p>
            )}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">
                {product.rating ? product.rating.toFixed(1) : 'N/A'}
              </span>
            </div>
            {product.review_count > 0 && (
              <span className="text-sm text-muted-foreground">
                ({product.review_count} reviews)
              </span>
            )}
          </div>

          {/* Price */}
          <div>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold">{formatPrice(displayPrice)}</span>
              {originalPrice && (
                <span className="text-xl text-muted-foreground line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>
            {!isOutOfStock && selectedVariant && (
              <p className="mt-1 text-sm text-muted-foreground">
                {selectedVariant.stock_quantity} in stock
              </p>
            )}
          </div>

          <Separator />

          {/* Description */}
          {product.description && (
            <div>
              <p className="text-muted-foreground">{product.description}</p>
            </div>
          )}

          {/* Variant Options */}
          {product.variant_options && product.variant_options.length > 0 && (
            <div className="space-y-4">
              {product.variant_options.map((optionGroup: any) => (
                <div key={optionGroup.option.id}>
                  <h3 className="mb-2 font-semibold">{optionGroup.option.name}</h3>
                  <div className="flex flex-wrap gap-2">
                    {optionGroup.option.values.map((value: any) => {
                      const isSelected =
                        selectedOptions[optionGroup.option.id] === value.id;
                      return (
                        <Button
                          key={value.id}
                          variant={isSelected ? "default" : "outline"}
                          size="sm"
                          onClick={() =>
                            handleOptionChange(optionGroup.option.id, value.id)
                          }
                        >
                          {value.value}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add to Cart */}
          <Button
            size="lg"
            className="w-full"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
          >
            <ShoppingCart className="mr-2 h-5 w-5" />
            {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </Button>

          {/* Features */}
          <div className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <Truck className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">Free shipping on orders over $50</span>
            </div>
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">30-day return policy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      {product.ratings && product.ratings.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-6 text-2xl font-bold">Customer Reviews</h2>
          <div className="space-y-4">
            {product.ratings.map((rating: any) => (
              <div key={rating.id} className="rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">
                      {rating.user?.first_name} {rating.user?.last_name?.[0]}.
                    </span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm font-medium">{rating.rating}/10</span>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {new Date(rating.created_at).toLocaleDateString()}
                  </span>
                </div>
                {rating.review_text && (
                  <p className="mt-2 text-muted-foreground">{rating.review_text}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
