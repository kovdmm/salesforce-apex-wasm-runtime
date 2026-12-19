import { WasmReader } from "./wasmReader.ts";
import { WasmTrap } from "./wasmTrap.ts";

const FUNCTYPE = 0x60;

export class WasmFuncType {
  params: number[] = [];
  results: number[] = [];
}

export class WasmFunction {
  type: WasmFuncType = new WasmFuncType();
  code: number[] = [];
}

export class WasmModule {
  types: WasmFuncType[] = [];
  functions: WasmFunction[] = [];
  exports: Record<string, WasmFunction> = {};
}

export class WasmParser {
  #reader: WasmReader;

  constructor(bytes: number[] | Uint8Array) {
    this.#reader = new WasmReader([...bytes]);
  }

  // Spec: https://webassembly.github.io/spec/core/binary/modules.html#sections
  // See also: https://rsms.me/wasm-intro#anatomy-of-a-webassembly-program
  // Run also: yarn wasm:dump (ultimatively helpful)
  parse(): WasmModule {
    const module = new WasmModule();
    this.#reader.readHeader();

    while (!this.#reader.eof()) {
      const sectionId = this.#reader.readByte();
      const sectionSize = this.#reader.readU32();
      const startPos = this.#reader.pos;

      switch (sectionId) {
        // Type
        case 1:
          const typesCount = this.#reader.readU32();
          for (let i = 0; i < typesCount; i++) {
            const t = this.#reader.readByte();

            if (t != FUNCTYPE) {
              throw new WasmTrap(`Unrecognized type '0x${t.toString(16).toUpperCase()}'`);
            }

            const type = new WasmFuncType();
            type.params.push(...this.#reader.readVec());
            type.results.push(...this.#reader.readVec());
            module.types.push(type);
          }
          break;

        // Function
        case 3:
          const funcsCount = this.#reader.readU32();
          for (let i = 0; i < funcsCount; i++) {
            const funcTypeIndex = this.#reader.readU32();
            const func = new WasmFunction();
            func.type = module.types[funcTypeIndex];
            module.functions.push(func);
          }
          break;

        // Export
        case 7:
          // TODO: parse exports (ignore memory)
          this.#reader.skip(sectionSize);
          break;

        // Code
        case 10:
          // TODO: parse function bodies (or just save them to )
          this.#reader.skip(sectionSize);
          break;

        // Other (memory)
        default:
          this.#reader.skip(sectionSize);
      }

      if (startPos + sectionSize !== this.#reader.pos) {
        throw new WasmTrap("Unexpected end of section");
      }
    }
    return module;
  }
}
