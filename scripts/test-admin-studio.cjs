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


const { studioRecords } = load(path.join(root, "lib/admin/studio/source.ts"));
const { productReader } = load(path.join(root, "lib/admin/services/products.ts"));
const discounts = load(path.join(root, "lib/admin/studio/discount-model.ts"));
test("studio references actual catalog and existing metadata", async () => {
  const products = await productReader.list();
  const records = studioRecords(products);
  assert.equal(records.filter(r => r.kind === "product").length, products.length);
  assert.ok(records.find(r => r.id === "eternal-solis-ring").metaDescription);
  assert.equal(new Set(records.map(r => r.kind + ":" + r.id)).size, records.length);
  assert.ok(records.filter(r => r.kind === "subcategory").every(r => r.seoTitle));
});
test("discount draft validation and bounded illustrative reduction", () => {
  const draft = { name: "Test", code: "TEST", kind: "percent", value: "20", minimum: "50", start: "", end: "", scope: "all", category: "" };
  assert.deepEqual(discounts.validateDiscount(draft), []);
  assert.equal(discounts.previewDiscount(draft, 100), 20);
  assert.equal(discounts.previewDiscount(draft, 40), null);
  assert.ok(discounts.validateDiscount({ ...draft, value: "101" }).length);
  assert.equal(discounts.previewDiscount({ ...draft, kind: "fixed", value: "200" }, 100), 100);
});
const business = load(path.join(root, "lib/admin/studio/business-model.ts"));
test("business record filters combine search, status and dates", () => {
  const rows = [{ name:"A", status:"open", createdAt:"2026-01-01" }, { name:"B", status:"closed", createdAt:"2026-02-01" }];
  assert.deepEqual(business.filterBusinessRecords(rows, r => r.name, r => r.status, "b", "closed", "2026-02-01", "", true), [rows[1]]);
  assert.equal(business.filterBusinessRecords(rows, r => r.name, r => r.status, "a", "closed", "", "", true).length, 0);
});
