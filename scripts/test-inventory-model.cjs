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

const model = load(path.join(root, "lib/admin/inventory/model.ts"));
const { inventoryReader } = load(path.join(root, "lib/admin/inventory/reader.ts"));
test("catalog references never imply stock balances", async () => {
  const items = await inventoryReader.list();
  assert.ok(items.length > 0);
  assert.ok(items.every(i => i.available === null && model.stockStatus(i) === "unknown"));
  assert.equal(model.inventorySummary(items).available, null);
  assert.equal(model.inventorySummary(items).trackedItems, null);
});
test("stock statuses use actual balances and thresholds", () => {
  assert.equal(model.stockStatus({ available: 0, threshold: 5 }), "out-of-stock");
  assert.equal(model.stockStatus({ available: 3, threshold: 3 }), "low-stock");
  assert.equal(model.stockStatus({ available: 4, threshold: 3 }), "in-stock");
  assert.equal(model.stockStatus({ available: null, threshold: 3 }), "unknown");
  assert.equal(model.stockStatus({ available: -1, threshold: 3 }), "unknown");
});
test("summaries distinguish missing data from zero", () => {
  const item = { source: "inventory", available: 3, reserved: 2, threshold: 3, unitCost: 10, currency: "USD" };
  assert.deepEqual(model.inventorySummary([item]), { trackedItems: 1, available: 3, lowStock: 1, outOfStock: 0, reserved: 2, value: 30 });
  assert.equal(model.inventorySummary([{ ...item, unitCost: null }]).value, null);
  assert.equal(model.inventorySummary([{ ...item, available: null }]).available, null);
});
