import fs from "node:fs";
import path, { parse } from "node:path";
import process from "node:process";

import { WasmReader } from "./wasmReader.ts";
import { WasmParser } from "./wasmParser.ts";

const buffer = fs.readFileSync(path.resolve(process.cwd(), "target/wasm_math.wasm"));
const bytes = [...new Uint8Array(buffer)];
const parser = new WasmParser(bytes);

const module = parser.parse();

console.log(module);
