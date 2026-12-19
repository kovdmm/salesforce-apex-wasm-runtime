import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const wasmBuffer = fs.readFileSync(path.resolve(process.cwd(), "target/wasm_math.wasm"));
const wasmModule = await WebAssembly.compile(wasmBuffer);
const wasmInstance = await WebAssembly.instantiate(wasmModule);
const { exports } = wasmInstance;

console.log(exports);
