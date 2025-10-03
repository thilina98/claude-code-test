import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, ShoppingCart } from "lucide-react";
import { Product, ProductTag } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

interface ProductCardProps {
  product: Product & {
    variants?: Array<{ id: string; price: number; stock_quantity: number }>;
    tags?: ProductTag[];
    rating?: number;
    inCart?: boolean;
  };
  onAddToCart?: (variantId: string) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const firstVariant = product.variants?.[0];
  const isOutOfStock = !firstVariant || firstVariant.stock_quantity === 0;

  const saleTag = product.tags?.find(
    (tag) =>
      tag.tag_type === "on_sale" &&
      (!tag.valid_until || new Date(tag.valid_until) > new Date())
  );

  const hasFreeShipping = product.tags?.some((tag) => tag.tag_type === "free_shipping");
  const isNewArrival = product.tags?.some((tag) => tag.tag_type === "new_arrival");

  const displayPrice = saleTag?.sale_price || firstVariant?.price || product.base_price;
  const originalPrice = saleTag ? firstVariant?.price || product.base_price : null;

  return (
    <Card className="group relative overflow-hidden transition-all hover:shadow-lg">
      <Link href={`/products/${product.slug}`}>
        <div className="aspect-square overflow-hidden bg-muted">
          {firstVariant?.image_urls?.[0] ? (
            <img
              src={firstVariant.image_urls[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}
        </div>
      </Link>

      {/* Badges */}
      <div className="absolute left-2 top-2 flex flex-col gap-1">
        {isNewArrival && (
          <Badge variant="default">New</Badge>
        )}
        {saleTag && (
          <Badge variant="destructive">
            Sale {saleTag.discount_percentage ? `${Math.round(saleTag.discount_percentage)}% OFF` : ''}
          </Badge>
        )}
        {hasFreeShipping && (
          <Badge variant="secondary">Free Shipping</Badge>
        )}
      </div>

      {isOutOfStock && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <Badge variant="secondary" className="text-lg">Out of Stock</Badge>
        </div>
      )}

      {product.inCart && !isOutOfStock && (
        <div className="absolute right-2 top-2">
          <Badge variant="outline" className="bg-background/80">In Cart</Badge>
        </div>
      )}

      <CardContent className="p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="mb-1 font-semibold line-clamp-2 group-hover:text-primary">
            {product.name}
          </h3>
        </Link>

        {product.brand && (
          <p className="mb-2 text-sm text-muted-foreground">{product.brand}</p>
        )}

        <div className="flex items-center gap-1 mb-2">
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          <span className="text-sm font-medium">
            {product.rating ? product.rating.toFixed(1) : 'N/A'}
          </span>
          {product.review_count && (
            <span className="text-sm text-muted-foreground">
              ({product.review_count})
            </span>
          )}
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold">{formatPrice(displayPrice)}</span>
          {originalPrice && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(originalPrice)}
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full"
          disabled={isOutOfStock || !firstVariant}
          onClick={() => firstVariant && onAddToCart?.(firstVariant.id)}
          size="sm"
        >
          <ShoppingCart className="mr-2 h-4 w-4" />
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
      </CardFooter>
    </Card>
  );
}
