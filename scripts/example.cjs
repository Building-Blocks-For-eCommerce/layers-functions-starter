// Check the starter with Node, even before installing the Layers CLI.
const assert = require("node:assert/strict")
const fs = require("node:fs")
const { main } = require("../.layers/example/index.js")
const dir = "extensions/title/fixtures"
const read = name => JSON.parse(fs.readFileSync(dir + "/" + name, "utf8"))
const cases = fs.readdirSync(dir).filter(name => name.endsWith(".input.json"))
assert.ok(cases.length, "Add a pair of input and expected fixtures")
for (const file of cases) {
  const input = read(file)
  const actual = file.endsWith(".batch.input.json") ? input.map(item => main(item)) : main(input)
  assert.deepStrictEqual(actual, read(file.replace(/\.input\.json$/, ".expected.json")), file)
  console.log(file, "→", JSON.stringify(actual))
}
