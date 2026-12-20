import fs from "node:fs";
import path from "node:path";
import process from "node:process";

import { WasmModule, WasmParser } from "./wasmParser.ts";

const buffer = fs.readFileSync(path.resolve(process.cwd(), "target/wasm_math.wasm"));
const bytes = [...new Uint8Array(buffer)];
const parser = new WasmParser(bytes);

const module = parser.parse();

const formatModule = (module: WasmModule) => {
  return JSON.stringify(
    module,
    (_, value) => {
      if (Array.isArray(value)) {
        if (Number.isFinite(value[0])) {
          return "[" + value.map((n) => `0x${n.toString(16).padStart(2, "0")}`).join(", ") + "]";
        }
      }
      return value;
    },
    "  ",
  ).replace(/"(\[)|(\])"/g, "$1$2");
};

console.log(formatModule(module));
