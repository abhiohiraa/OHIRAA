import { productReader } from "../services/products";
import { catalogInventoryItem, type InventoryReader } from "./model";
/** Local product references only. No stock balances are available in the catalog. */
export const inventoryReader: InventoryReader = {
  async list() { return (await productReader.list()).map(catalogInventoryItem); },
};
