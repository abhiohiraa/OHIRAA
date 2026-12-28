import { getProductPrimaryHierarchy, type CollectionProduct } from "./collection-catalogs";

export const eternalSolisMetadata = {
  title: "Eternal Solis Ring | OHIRAA",
  description: "A radiant diamond ring in a warm gold setting, crafted to mark a moment that lasts.",
};
export function productPageMetadata(product: CollectionProduct) {
  if (product.slug === "eternal-solis-ring") return eternalSolisMetadata;
  const { subcategoryLabel, categoryLabel } = getProductPrimaryHierarchy(product);
  const contextLabel = subcategoryLabel ?? categoryLabel ?? "fine jewellery";
  return {
    title: `${product.name} | OHIRAA`,
    description: `Discover the ${product.name} from OHIRAA's ${contextLabel.toLowerCase()} collection — crafted in fine gold and conflict-free diamonds.`,
  };
}
