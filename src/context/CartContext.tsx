"use client";

import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { aplicarPreciosDelPos, type CartPriceChange } from "@/modules/checkout/domain/cart-prices";
import { useSession } from "next-auth/react";
import { StaticImageData } from "next/image";
import { parsePosLineId } from "@/modules/posIntegration/domain/pos-mapper";

export interface CartItem {
  id: string;
  variantId: string;
  productId: string;
  sku: string;
  name: string;
  price: number;
  image: StaticImageData | string;
  color: string;
  size: string;
  quantity: number;
}

/** Shape accepted by addToCart / setBuyNow (product page cart builders). */
export interface CartProductInput {
  id?: string;
  name: string;
  price: number;
  variantId?: string;
  sku?: string;
  gallery?: (StaticImageData | string)[];
  image?: StaticImageData | string;
}

export interface CartColorInput {
  id?: string;
  name: string;
  variantId?: string;
  sku?: string;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: CartProductInput, quantity: number, color: CartColorInput, size?: string) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, delta: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  buyNowItem: CartItem | null;
  /** Vuelve a consultar al POS el precio de cada ítem; devuelve lo que cambió. */
  refreshPrices: () => Promise<CartPriceChange[]>;
  /** Productos cuyo precio cambió al consultar al POS (el carrito tenía el precio viejo). */
  cambiosPrecio: CartPriceChange[];
  limpiarCambiosPrecio: () => void;
  setBuyNow: (product: CartProductInput, quantity: number, color: CartColorInput, size?: string) => void;
  clearBuyNow: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

/**
 * Prendas del POS: su identidad es el SKU del POS (`pos-<slug>-<colorId>-<sizeId>`), no el id de la
 * copia en Neon. Convierte también los carritos guardados con el id viejo. `productId` se mantiene
 * (las reseñas aún lo usan).
 */
function withPosLineId(item: CartItem): CartItem {
  return parsePosLineId(item.sku) && item.variantId !== item.sku ? { ...item, variantId: item.sku } : item;
}

const CART_KEY     = "cv_cart";
const BUY_NOW_KEY  = "cv_buy_now";

/** sessionStorage: indica que el usuario entró a checkout vía "Comprar ahora". */
export const CHECKOUT_MODE_KEY = "cv_checkout_mode";
export const CHECKOUT_MODE_BUY_NOW = "buynow";

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  const [cambiosPrecio, setCambiosPrecio] = useState<CartPriceChange[]>([]);
  const itemsRef = useRef<CartItem[]>(items);
  const buyNowRef = useRef<CartItem | null>(buyNowItem);
  useEffect(() => {
    itemsRef.current = items;
    buyNowRef.current = buyNowItem;
  }, [items, buyNowItem]);

  // El precio que manda es el del POS (el mismo que se cobra al crear el pedido). El carrito lo guardó al
  // agregar el producto y puede quedar viejo: aquí se actualiza y se deja constancia de lo que cambió.
  const refrescarPrecios = useCallback(async (lista: CartItem[], compra: CartItem | null): Promise<CartPriceChange[]> => {
    const ids = [...new Set([...lista.map((i) => i.variantId), ...(compra ? [compra.variantId] : [])])].filter(Boolean);
    if (ids.length === 0) return [];
    let precios: Record<string, number>;
    try {
      const res = await fetch("/api/cart/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variantIds: ids }),
      });
      if (!res.ok) return [];
      const data = (await res.json()) as { ok?: boolean; prices?: Record<string, number> };
      if (!data.ok || !data.prices) return [];
      precios = data.prices;
    } catch {
      return [];
    }
    const cambios = [
      ...aplicarPreciosDelPos(lista, precios).cambios,
      ...(compra ? aplicarPreciosDelPos([compra], precios).cambios : []),
    ];
    setItems((actual) => aplicarPreciosDelPos(actual, precios).items);
    if (compra) {
      const compraNueva = aplicarPreciosDelPos([compra], precios).items[0];
      if (compraNueva.price !== compra.price) {
        setBuyNowItem((actual) => (actual ? aplicarPreciosDelPos([actual], precios).items[0] : actual));
        try { localStorage.setItem(BUY_NOW_KEY, JSON.stringify(compraNueva)); } catch {}
      }
    }
    setCambiosPrecio(cambios);
    return cambios;
  }, []);

  const refreshPrices = useCallback(
    () => refrescarPrecios(itemsRef.current, buyNowRef.current),
    [refrescarPrecios],
  );
  const limpiarCambiosPrecio = useCallback(() => setCambiosPrecio([]), []);
  const { data: session } = useSession();
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Hidratación desde localStorage (evita mismatch SSR) ─────────────────────
  useEffect(() => {
    queueMicrotask(() => {
      let lista: CartItem[] = [];
      let compra: CartItem | null = null;
      try {
        const storedCart = localStorage.getItem(CART_KEY);
        if (storedCart) lista = (JSON.parse(storedCart) as CartItem[]).map(withPosLineId);

        const storedBuyNow = localStorage.getItem(BUY_NOW_KEY);
        if (storedBuyNow) compra = withPosLineId(JSON.parse(storedBuyNow) as CartItem);
      } catch {}
      if (lista.length > 0) setItems(lista);
      if (compra) setBuyNowItem(compra);
      // Al cargar la página, el carrito se pone al precio actual del POS.
      void refrescarPrecios(lista, compra);
    });
  }, [refrescarPrecios]);

  // ── Sincronizar items → localStorage ────────────────────────────────────────
  useEffect(() => {
    try {
      if (items.length > 0) {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
      } else {
        localStorage.removeItem(CART_KEY);
      }
    } catch {}
  }, [items]);

  // ── Sincronizar carrito → servidor (debounce 2s, solo usuarios logueados) ───
  useEffect(() => {
    if (!session?.user?.id) return;
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      fetch("/api/cart/sync", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          items: items.map((i) => ({
            variantId: i.variantId,
            productId: i.productId,
            sku:       i.sku,
            name:      i.name,
            price:     i.price,
            imageUrl:  typeof i.image === "string" ? i.image : null,
            color:     i.color,
            size:      i.size,
            quantity:  i.quantity,
          })),
        }),
      }).catch(() => {});
    }, 2000);
    return () => { if (syncTimer.current) clearTimeout(syncTimer.current); };
  }, [items, session?.user?.id]);

  // ── Body scroll lock cuando el carrito está abierto ─────────────────────────
  useEffect(() => {
    if (!isCartOpen) return;
    document.body.dataset.scrollLockCart = "1";
    document.body.style.overflow = "hidden";
    return () => {
      delete document.body.dataset.scrollLockCart;
      if (!document.body.dataset.scrollLockModal) {
        document.body.style.overflow = "";
      }
    };
  }, [isCartOpen]);

  // ── Derivados ────────────────────────────────────────────────────────────────
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal  = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // ── Acciones ─────────────────────────────────────────────────────────────────
  const addToCart = useCallback((product: CartProductInput, qty: number, color: CartColorInput, size?: string) => {
    const sizeLabel = size || "Única";
    const itemId = `${product.id ?? product.name}-${color.id ?? color.name}-${sizeLabel}`;

    // Al agregar al carrito, descartar un buy-now anterior para no pisar el carrito en checkout.
    setBuyNowItem(null);
    try { localStorage.removeItem(BUY_NOW_KEY); } catch {}

    setItems((current) => {
      const existing = current.find((item) => item.id === itemId);
      if (existing) {
        return current.map((item) =>
          item.id === itemId ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [
        ...current,
        withPosLineId({
          id: itemId,
          variantId: product.variantId ?? color.variantId ?? "",
          productId: product.id ?? "",
          sku: product.sku ?? color.sku ?? "",
          name: product.name,
          price: product.price,
          image: product.gallery?.[0] || product.image || "",
          color: color.name,
          size: sizeLabel,
          quantity: qty,
        }),
      ];
    });
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string, delta: number) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    try { localStorage.removeItem(CART_KEY); } catch {}
  }, []);

  const openCart  = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const setBuyNow = useCallback((product: CartProductInput, qty: number, color: CartColorInput, size?: string) => {
    const sizeLabel = size || "Única";
    const item: CartItem = withPosLineId({
      id: `buynow-${product.id ?? product.name}-${color.id ?? color.name}-${sizeLabel}`,
      variantId: product.variantId ?? color.variantId ?? "",
      productId: product.id ?? "",
      sku: product.sku ?? color.sku ?? "",
      name: product.name,
      price: product.price,
      image: product.gallery?.[0] || product.image || "",
      color: color.name,
      size: sizeLabel,
      quantity: qty,
    });
    setBuyNowItem(item);
    try { localStorage.setItem(BUY_NOW_KEY, JSON.stringify(item)); } catch {}
  }, []);

  const clearBuyNow = useCallback(() => {
    setBuyNowItem(null);
    try { localStorage.removeItem(BUY_NOW_KEY); } catch {}
  }, []);

  return (
    <CartContext.Provider value={{
      items, addToCart, removeFromCart, updateQuantity, clearCart,
      cartCount, subtotal, isCartOpen, openCart, closeCart,
      buyNowItem, setBuyNow, clearBuyNow,
      refreshPrices, cambiosPrecio, limpiarCambiosPrecio,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de un CartProvider");
  return context;
};
