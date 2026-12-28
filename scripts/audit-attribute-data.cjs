// Read-only catalog audit. Transpile local TypeScript in memory without writing files.
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const cache = new Map();
const root = path.resolve(__dirname, "..", "src");

function loadSource(file) {
  const absolute = path.resolve(file);
  if (cache.has(absolute)) return cache.get(absolute).exports;
  const moduleRecord = { exports: {} };
  cache.set(absolute, moduleRecord);
  const source = fs.readFileSync(absolute, "utf8");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  function localRequire(request) {
    if (!request.startsWith(".") && !request.startsWith("@/")) return require(request);
    const base = request.startsWith("@/") ? path.join(root, request.slice(2)) : path.resolve(path.dirname(absolute), request);
    const resolved = [base + ".ts", path.join(base, "index.ts")].find(p => fs.existsSync(p));
    if (!resolved) throw new Error("Local source not found: " + request);
    return loadSource(resolved);
  }
  new Function("module", "exports", "require", code)(moduleRecord, moduleRecord.exports, localRequire);
  return moduleRecord.exports;
}

const { allCollectionProducts, resolveProductJewelleryType } = loadSource(path.join(root, "lib/collection-catalogs.ts"));
const { PRODUCT_ATTRIBUTE_REGISTRY } = loadSource(path.join(root, "lib/product-attributes.ts"));
const { FILTER_ATTRIBUTES } = loadSource(path.join(root, "lib/filter-config.ts"));
const definitions = new Map(PRODUCT_ATTRIBUTE_REGISTRY.map(d => [d.key, d]));
const issues = [];
const seen = new Map();
for (const product of allCollectionProducts) {
  const fingerprint = JSON.stringify(product.specifications ?? {});
  if (seen.has(product.slug) && seen.get(product.slug) !== fingerprint) issues.push({ product: product.slug, issue: "Conflicting specifications for duplicate slug" });
  seen.set(product.slug, fingerprint);
  const type = resolveProductJewelleryType(product);
  for (const [key, value] of Object.entries(product.specifications ?? {})) {
    const definition = definitions.get(key);
    if (!definition) issues.push({ product: product.slug, attribute: key, issue: "Unknown attribute" });
    else if (type && !definition.applicableTypes.includes(type)) issues.push({ product: product.slug, attribute: key, issue: "Attribute does not match jewellery type" });
    else if (typeof value === "number" && !Number.isFinite(value)) issues.push({ product: product.slug, attribute: key, issue: "Non-finite number" });
  }
}
const filterMappings = {};
for (const filter of Object.values(FILTER_ATTRIBUTES)) {
  if (!filter.productSpecKey || filter.productSpecKey === "price") continue;
  (filterMappings[filter.productSpecKey] ??= []).push(filter.key);
}
console.log(JSON.stringify({
  mode: "dry-run", catalogRecords: allCollectionProducts.length, distinctSlugs: seen.size,
  registryAttributes: definitions.size, filterDefinitions: Object.keys(FILTER_ATTRIBUTES).length,
  sharedSpecificationMappings: Object.entries(filterMappings).filter(([, keys]) => keys.length > 1),
  issues,
  note: "Review aliases and values manually before importing. No files or database records were changed."
}, null, 2));

