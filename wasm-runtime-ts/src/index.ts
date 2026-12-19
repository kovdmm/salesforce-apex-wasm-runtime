import fs from "node:fs";
import path from "node:path";
import process from "node:process";

import { WasmReader } from "./wasmReader.ts";

const buffer = fs.readFileSync(path.resolve(process.cwd(), "target/wasm_math.wasm"));
const bytes = [...new Uint8Array(buffer)];
const reader = new WasmReader(bytes);
reader.readHeader();

console.log(reader.readByte());
