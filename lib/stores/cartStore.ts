import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem, ProductVariant } from "@/lib/types";

interface CartState {
  items: Array<{
    variant_id: string;
    quantity: number;
    variant?: ProductVariant;
  }>;
  addItem: (variantId: string, quantity?: number) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  clearCart: () => void;
  setItems: (items: Array<{ variant_id: string; quantity: number }>) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (variantId, quantity = 1) =>
        set((state) => {
          const existingItem = state.items.find(
            (item) => item.variant_id === variantId
          );

          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.variant_id === variantId
                  ? { ...item, quantity: item.quantity + quantity }
                  : item
              ),
            };
          }

          return {
            items: [...state.items, { variant_id: variantId, quantity }],
          };
        }),

      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((item) => item.variant_id !== variantId),
        })),

      updateQuantity: (variantId, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.variant_id === variantId ? { ...item, quantity } : item
          ),
        })),

      clearCart: () => set({ items: [] }),

      setItems: (items) => set({ items }),
    }),
    {
      name: "guest-cart-storage",
      partialize: (state) => ({ items: state.items }),
    }
  )
);
