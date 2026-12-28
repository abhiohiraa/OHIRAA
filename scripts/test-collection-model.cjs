const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const root = path.resolve(__dirname, "../src");
const cache = new Map();
function load(file) {
  const absolute = path.resolve(file);
  if (cache.has(absolute)) return cache.get(absolute).exports;
  const record = { exports: {} };
  cache.set(absolute, record);
  const source = fs.readFileSync(absolute, "utf8");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  function localRequire(request) {
    if (!request.startsWith(".") && !request.startsWith("@/")) return require(request);
    const base = request.startsWith("@/") ? path.join(root, request.slice(2)) : path.resolve(path.dirname(absolute), request);
    const found = [base + ".ts", path.join(base, "index.ts")].find(p => fs.existsSync(p));
    if (!found) throw new Error("Source not found " + request);
    return load(found);
  }
  new Function("module", "exports", "require", code)(record, record.exports, localRequire);
  return record.exports;
}
const model = load(path.join(root, "lib/admin/collections/model.ts"));
const { productReader } = load(path.join(root, "lib/admin/services/products.ts"));
test("manual selection references existing products without duplicates", async () => {
  const products = await productReader.list();
  const draft = { ...model.emptyCollection("test"), title: "Test", slug: "test", productIds: [products[0].id, products[0].id] };
  assert.equal(model.collectionProducts(draft, products).length, 1);
  assert.ok(model.validateCollection(draft, [], products).length);
  assert.deepEqual(model.validateCollection({ ...draft, productIds: [products[0].id] }, [], products), []);
});
test("automatic rules combine AND, OR and numeric conditions", async () => {
  const products = await productReader.list();
  const p = products[0];
  const rules = [{ field: "category", operator: "equals", value: p.category }, { field: "price", operator: "lt", value: String(Number(p.price) + 1) }];
  const draft = { ...model.emptyCollection("test"), type: "automatic", rules };
  assert.ok(model.collectionProducts(draft, products).some(item => item.id === p.id));
  const impossible = { field: "title", operator: "equals", value: "" };
  assert.equal(model.collectionProducts({ ...draft, rules: [...rules, impossible] }, products).length, 0);
  assert.ok(model.collectionProducts({ ...draft, rules: [...rules, impossible], match: "any" }, products).length);
});
test("slug collisions, invalid rules and missing products are rejected", async () => {
  const products = await productReader.list();
  const existing = model.existingCollections(products);
  const draft = { ...model.emptyCollection("test"), title: "Test", slug: existing[0].slug, type: "automatic",
    rules: [{ field: "price", operator: "contains", value: "x" }] };
  assert.ok(model.validateCollection(draft, existing, products).length >= 2);
  assert.equal(model.matchesRule(products[0], draft.rules[0]), false);
  assert.ok(model.validateCollection({ ...draft, slug: "test", type: "manual", productIds: ["missing"] }, existing, products).length);
});
test("existing route references preserve catalog membership", async () => {
  const products = await productReader.list();
  const collections = model.existingCollections(products);
  assert.equal(collections.length, 5);
  for (const c of collections) {
    assert.equal(c.sourcePath, "/" + c.slug);
    assert.equal(new Set(c.productIds).size, c.productIds.length);
    assert.ok(c.productIds.every(id => products.some(p => p.id === id)));
  }
});
