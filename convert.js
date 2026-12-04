const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const root = path.join(process.cwd(), "src");

function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name);

    if (item.isDirectory()) {
      walk(file);
      continue;
    }

    if (!/\.(js|jsx)$/.test(file)) continue;

    const source = fs.readFileSync(file, "utf8");

    const result = ts.transpileModule(source, {
      fileName: file.replace(/\.(js|jsx)$/, ".tsx"),
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2020,
        module: ts.ModuleKind.ESNext,
        allowJs: true,
      },
    });

    fs.writeFileSync(file, result.outputText);
    console.log("Converted:", path.relative(root, file));
  }
}

walk(root);
console.log("Conversion completed!");
