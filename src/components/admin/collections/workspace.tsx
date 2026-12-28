"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { AdminProduct } from "@/lib/admin/services/products";
import type { ManagedCollection } from "@/lib/admin/collections/model";

type Workspace = {
  products: AdminProduct[]; collections: ManagedCollection[];
  upsert: (value: ManagedCollection) => void; remove: (ids: string[]) => void;
};
const Context = createContext<Workspace | null>(null);
export function CollectionWorkspace({ initial, products, children }: { initial: ManagedCollection[]; products: AdminProduct[]; children: ReactNode }) {
  const [collections, setCollections] = useState(initial);
  function upsert(value: ManagedCollection) {
    setCollections(old => [...old.filter(c => c.id !== value.id), value]);
  }
  function remove(ids: string[]) { setCollections(old => old.filter(c => !ids.includes(c.id))); }
  return <Context.Provider value={{ products, collections, upsert, remove }}>{children}</Context.Provider>;
}
export function useCollectionWorkspace() {
  const value = useContext(Context);
  if (!value) throw new Error("Collection workspace is unavailable.");
  return value;
}
