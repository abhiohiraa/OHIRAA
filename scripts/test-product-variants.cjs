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



const v = load(path.join(root, "lib/admin/services/product-variants.ts"));
const csv = load(path.join(root, "lib/admin/services/product-variant-csv.ts"));
const axes = [
  {key:"ring_size",values:v.sizeRange("5","10","1")},
  {key:"metal_purity",values:["12KT","14KT","18KT"]},
  {key:"metal_color",values:["Yellow Gold","White Gold","Rose Gold"]},
];
test("generates 54 unique combinations and SKUs", () => {
  assert.equal(v.combinationCount(axes),54);
  const plan = v.planVariants([],axes,"RING","{product}-{options}","123.45");
  assert.equal(plan.added.length,54);
  assert.equal(new Set(plan.rows.map(r=>v.combinationKey(r.options))).size,54);
  assert.equal(new Set(plan.rows.map(r=>r.sku)).size,54);
});
test("regeneration retains metadata and disables removed rows", () => {
  const initial = v.planVariants([],axes,"RING","{product}-{options}","123.45").rows;
  initial[0] = {...initial[0],id:"persisted-1",price:"234.56",inventoryQuantity:"7",trackInventory:true,imagePaths:["/ring.jpg"],orderReferences:2};
  const plan = v.planVariants(initial,axes,"RING","{product}-{options}","999.00",[v.combinationKey(initial[1].options)]);
  assert.equal(plan.retained[0].id,"persisted-1");
  assert.equal(plan.retained[0].price,"234.56");
  assert.deepEqual(plan.retained[0].imagePaths,["/ring.jpg"]);
  assert.equal(plan.removed.length,1);
  assert.equal(plan.rows.find(r=>r.id===initial[1].id).enabled,false);
});
test("default variant and invalid options", () => {
  assert.deepEqual(v.generateCombinations([]),[{}]);
  assert.equal(v.planVariants([] ,[],"ONE","{product}-{options}","1").rows[0].sku,"ONE-DEFAULT");
  assert.throws(()=>v.combinationCount([{key:"size",values:["5","5"]}]));
  assert.throws(()=>v.sizeRange("1","4","0"));
  assert.deepEqual(v.sizeRange("5","6","0.5"),["5","5.5","6"]);
});
test("money adjustments use integer minor units", () => {
  assert.equal(v.adjustPrice("10.05","10","percent"),"11.06");
  assert.equal(v.adjustPrice("0.10","0.20","fixed"),"0.30");
  assert.equal(v.adjustPrice("100.00","-12.50","percent"),"87.50");
  assert.throws(()=>v.adjustPrice("1","-2","fixed"));
  assert.equal(v.moneyMinor("1.001"),null);
});
test("CSV round trip handles quoted options and validates inventory", () => {
  const rows = [{id:"draft:1",options:{color:'Gold, "Rose"'},sku:"A",price:"12.34",trackInventory:true,inventoryQuantity:"2",enabled:true,imagePaths:["/a.jpg"]}];
  const result = csv.importVariants(csv.exportVariants(rows));
  assert.deepEqual(result[0].options,rows[0].options);
  assert.equal(result[0].inventoryQuantity,"2");
  assert.throws(()=>csv.importVariants(csv.exportVariants([{...rows[0],inventoryQuantity:"-1"}])));
});
