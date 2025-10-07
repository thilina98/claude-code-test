"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface FilterOption {
  label: string;
  value: string;
  count?: number;
}

interface FilterSection {
  title: string;
  param: string;
  options: FilterOption[];
}

interface ProductFiltersProps {
  categories?: FilterOption[];
  subcategories?: FilterOption[];
  brands?: FilterOption[];
  tags?: FilterOption[];
}

export function ProductFilters({
  categories = [],
  subcategories = [],
  brands = [],
  tags = [],
}: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [priceRange, setPriceRange] = useState<[number, number]>([
    Number(searchParams.get("priceMin")) || 0,
    Number(searchParams.get("priceMax")) || 1000,
  ]);

  const updateFilters = (param: string, value: string, checked: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    const currentValues = params.get(param)?.split(",").filter(Boolean) || [];

    if (checked) {
      currentValues.push(value);
    } else {
      const index = currentValues.indexOf(value);
      if (index > -1) currentValues.splice(index, 1);
    }

    if (currentValues.length > 0) {
      params.set(param, currentValues.join(","));
    } else {
      params.delete(param);
    }

    router.push(`/shop?${params.toString()}`);
  };

  const updatePriceRange = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("priceMin", priceRange[0].toString());
    params.set("priceMax", priceRange[1].toString());
    router.push(`/shop?${params.toString()}`);
  };

  const clearAllFilters = () => {
    router.push("/shop");
  };

  const clearFilter = (param: string, value?: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      const currentValues = params.get(param)?.split(",").filter(Boolean) || [];
      const filtered = currentValues.filter((v) => v !== value);
      if (filtered.length > 0) {
        params.set(param, filtered.join(","));
      } else {
        params.delete(param);
      }
    } else {
      params.delete(param);
    }
    router.push(`/shop?${params.toString()}`);
  };

  const isChecked = (param: string, value: string) => {
    const values = searchParams.get(param)?.split(",") || [];
    return values.includes(value);
  };

  const activeFilters = Array.from(searchParams.entries()).filter(
    ([key]) => !["page", "limit", "sortBy", "search"].includes(key)
  );

  const filterSections: FilterSection[] = [
    { title: "Categories", param: "category", options: categories },
    { title: "Subcategories", param: "subcategory", options: subcategories },
    { title: "Brands", param: "brand", options: brands },
    { title: "Tags", param: "tag", options: tags },
  ];

  return (
    <div className="space-y-6">
      {/* Active Filters */}
      {activeFilters.length > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Active Filters</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="h-auto p-0 text-xs"
            >
              Clear All
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeFilters.map(([key, value]) => {
              if (key === "priceMin" || key === "priceMax") {
                return (
                  <Badge key={key} variant="secondary">
                    Price: ${searchParams.get("priceMin") || 0} - $
                    {searchParams.get("priceMax") || 1000}
                    <button
                      onClick={() => {
                        clearFilter("priceMin");
                        clearFilter("priceMax");
                      }}
                      className="ml-1"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                );
              }
              return value.split(",").map((v) => (
                <Badge key={`${key}-${v}`} variant="secondary">
                  {v}
                  <button onClick={() => clearFilter(key, v)} className="ml-1">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ));
            })}
          </div>
        </div>
      )}

      <Separator />

      {/* Price Range */}
      <div className="space-y-4">
        <h3 className="font-semibold">Price Range</h3>
        <div className="px-2">
          <Slider
            value={priceRange}
            onValueChange={(value) => setPriceRange(value as [number, number])}
            max={1000}
            step={10}
            className="mb-4"
          />
          <div className="flex items-center justify-between text-sm">
            <span>${priceRange[0]}</span>
            <span>${priceRange[1]}</span>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="mt-2 w-full"
            onClick={updatePriceRange}
          >
            Apply
          </Button>
        </div>
      </div>

      <Separator />

      {/* Availability */}
      <div className="space-y-3">
        <h3 className="font-semibold">Availability</h3>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="inStock"
            checked={searchParams.get("inStock") === "true"}
            onCheckedChange={(checked) => {
              const params = new URLSearchParams(searchParams.toString());
              if (checked) {
                params.set("inStock", "true");
              } else {
                params.delete("inStock");
              }
              router.push(`/shop?${params.toString()}`);
            }}
          />
          <Label htmlFor="inStock" className="cursor-pointer">
            In Stock Only
          </Label>
        </div>
      </div>

      <Separator />

      {/* Dynamic Filter Sections */}
      {filterSections.map((section) =>
        section.options.length > 0 ? (
          <div key={section.param} className="space-y-3">
            <h3 className="font-semibold">{section.title}</h3>
            <div className="space-y-2">
              {section.options.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${section.param}-${option.value}`}
                    checked={isChecked(section.param, option.value)}
                    onCheckedChange={(checked) =>
                      updateFilters(section.param, option.value, checked as boolean)
                    }
                  />
                  <Label
                    htmlFor={`${section.param}-${option.value}`}
                    className="flex-1 cursor-pointer text-sm"
                  >
                    {option.label}
                    {option.count !== undefined && (
                      <span className="ml-1 text-muted-foreground">({option.count})</span>
                    )}
                  </Label>
                </div>
              ))}
            </div>
            <Separator />
          </div>
        ) : null
      )}
    </div>
  );
}
