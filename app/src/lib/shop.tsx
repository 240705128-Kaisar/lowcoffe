import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api';
import { useAuth } from './auth';

export type MenuItem = {
  id: number;
  name: string;
  category: 'kopi' | 'non-kopi' | 'makanan';
  price: number;
  image_url: string | null;
  is_available: number | boolean;
};
export type CartLine = { item: MenuItem; qty: number };

type ShopCtx = {
  menu: MenuItem[];
  favIds: number[];
  cart: CartLine[];
  total: number;
  count: number;
  reload: () => Promise<void>;
  toggleFav: (id: number) => Promise<void>;
  add: (item: MenuItem) => void;
  dec: (id: number) => void;
  placeOrder: () => Promise<number>;
};

const ShopContext = createContext<ShopCtx>(null as any);
export const useShop = () => useContext(ShopContext);

export function ShopProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [favIds, setFavIds] = useState<number[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);

  const reload = useCallback(async () => {
    try {
      const [m, f] = await Promise.all([api.get('/menu'), api.get('/favorites')]);
      setMenu(m.data);
      setFavIds(f.data.map((x: any) => x.id));
    } catch {}
  }, []);

  useEffect(() => {
    if (user?.role === 'pelanggan') {
      reload();
    } else {
      setMenu([]);
      setFavIds([]);
      setCart([]);
    }
  }, [user, reload]);

  const toggleFav = async (id: number) => {
    const before = favIds;
    const on = before.includes(id);
    setFavIds(on ? before.filter((x) => x !== id) : [...before, id]);
    try {
      if (on) await api.delete(`/favorites/${id}`);
      else await api.post(`/favorites/${id}`);
    } catch {
      setFavIds(before);
    }
  };

  const add = (item: MenuItem) =>
    setCart((c) => {
      const f = c.find((l) => l.item.id === item.id);
      return f
        ? c.map((l) => (l.item.id === item.id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { item, qty: 1 }];
    });

  const dec = (id: number) =>
    setCart((c) =>
      c.map((l) => (l.item.id === id ? { ...l, qty: l.qty - 1 } : l)).filter((l) => l.qty > 0)
    );

  const placeOrder = async () => {
    const r = await api.post('/orders', {
      items: cart.map((l) => ({ menu_id: l.item.id, qty: l.qty })),
    });
    setCart([]);
    return r.data.id as number;
  };

  const total = cart.reduce((s, l) => s + l.item.price * l.qty, 0);
  const count = cart.reduce((s, l) => s + l.qty, 0);

  return (
    <ShopContext.Provider
      value={{ menu, favIds, cart, total, count, reload, toggleFav, add, dec, placeOrder }}
    >
      {children}
    </ShopContext.Provider>
  );
}
