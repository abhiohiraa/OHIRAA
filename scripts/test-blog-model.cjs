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


const model = load(path.join(root, "lib/admin/blog/model.ts"));
const { legacyBlogDocuments } = load(path.join(root, "lib/admin/blog/legacy.ts"));
test("existing journal articles convert without modifying sources", () => {
  const docs = legacyBlogDocuments();
  assert.equal(docs.length, 3);
  for (const doc of docs) {
    assert.ok(doc.title && doc.slug && doc.hero.src);
    assert.equal(new Set(doc.blocks.map(b => b.id)).size, doc.blocks.length);
    assert.ok(doc.blocks.some(b => b.type === "faq"));
    assert.ok(model.headingAnchors(doc.blocks).length);
  }
});
test("heading anchors remain stable when headings are reordered", () => {
  const a = { ...model.newBlock("heading","a"), heading:"Same" };
  const b = { ...model.newBlock("heading","b"), heading:"Same" };
  assert.equal(model.headingAnchors([a,b])[0].id, model.headingAnchors([b,a])[1].id);
});
test("draft validation catches duplicate slugs and missing product references", () => {
  const doc = { ...model.emptyBlog("a"), title:"Test", slug:"test", blocks:[{ ...model.newBlock("products","p"), productIds:["missing"] }] };
  assert.ok(model.validateBlog(doc,[{ ...doc,id:"b" }],[]).length >= 2);
});
