import test from "node:test";
import assert from "node:assert/strict";
import { resolveVariantMediaGallery } from "./product-media-resolver.ts";

const media = [
  { url: "/yellow-front.jpg", alt: "Yellow front", kind: "image", variantOptionKey: "metal_color", variantOptionValue: "Yellow Gold" },
  { url: "/yellow-detail.jpg", alt: "Yellow detail", kind: "image", variantOptionKey: "metal_color", variantOptionValue: "Yellow Gold" },
  { url: "/white-front.jpg", alt: "White front", kind: "image", variantOptionKey: "metal_color", variantOptionValue: "White Gold" },
  { url: "/white-detail.jpg", alt: "White detail", kind: "image", variantOptionKey: "metal_color", variantOptionValue: "White Gold" },
  { url: "/shared-certification.jpg", alt: "Certification", kind: "image" },
];

test("uses only the gallery assigned to the selected metal colour", () => {
  const result = resolveVariantMediaGallery(media, {
    selectedOptions: { metal_color: "White Gold", metal_purity: "18K" },
  });

  assert.deepEqual(result.items.map((item) => item.url), ["/white-front.jpg", "/white-detail.jpg"]);
  assert.equal(result.source, "color");
});

test("uses exact variant media before the colour gallery", () => {
  const combo = JSON.stringify([["metal_color", "white gold"], ["metal_purity", "18k"]]);
  const result = resolveVariantMediaGallery(
    [...media, { url: "/white-18k.jpg", alt: "White 18K", kind: "image", variantOptionKey: "variant_key", variantOptionValue: combo }],
    {
      selectedOptions: { metal_color: "White Gold", metal_purity: "18K" },
      variantComboKey: combo,
    },
  );

  assert.deepEqual(result.items.map((item) => item.url), ["/white-18k.jpg"]);
  assert.equal(result.source, "variant");
});

test("falls back to common media only when the selected colour has no gallery", () => {
  const result = resolveVariantMediaGallery(media, {
    selectedOptions: { metal_color: "Rose Gold", metal_purity: "14K" },
  });

  assert.deepEqual(result.items.map((item) => item.url), ["/shared-certification.jpg"]);
  assert.equal(result.source, "product");
});

test("does not fall back to media assigned to another colour", () => {
  const assignedOnly = media.filter((item) => item.variantOptionKey);
  const result = resolveVariantMediaGallery(assignedOnly, {
    selectedOptions: { metal_color: "Rose Gold", metal_purity: "14K" },
  });

  assert.deepEqual(result.items, []);
});
