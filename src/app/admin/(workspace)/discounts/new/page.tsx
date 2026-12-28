import { DiscountStudio } from "@/components/admin/studio/discount-studio";
import { productReader } from "@/lib/admin/services/products";
export default async function Page() { return <DiscountStudio products={await productReader.list()} />; }
