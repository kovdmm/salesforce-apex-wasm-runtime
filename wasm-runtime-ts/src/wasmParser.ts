import { WasmReader } from "./wasmReader.ts";
import { WasmTrap } from "./wasmTrap.ts";

const FUNC_TYPE = 0x60;
const FUNC_KIND = 0x00;
const TYPE_SECTION_ID = 0x01;
const FUNC_SECTION_ID = 0x03;
const EXPORT_SECTION_ID = 0x07;
const CODE_SECTION_ID = 0x0a;

export class WasmFuncType {
  params: number[];
  results: number[];

  constructor(params: number[], results: number[]) {
    this.params = params;
    this.results = results;
  }
}

export class WasmFunction {
  type: WasmFuncType;
  locals: number[] = [];
  code: number[] = [];

  constructor(type: WasmFuncType) {
    this.type = type;
  }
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
        case TYPE_SECTION_ID:
          const typesCount = this.#reader.readU32();
          for (let i = 0; i < typesCount; i++) {
            const t = this.#reader.readByte();

            if (t != FUNC_TYPE) {
              throw new WasmTrap(`Unrecognized type '0x${t.toString(16).toUpperCase()}'`);
            }

            const type = new WasmFuncType(this.#reader.readVec(), this.#reader.readVec());
            module.types.push(type);
          }
          break;

        case FUNC_SECTION_ID:
          const funcsCount = this.#reader.readU32();
          for (let i = 0; i < funcsCount; i++) {
            const funcTypeIndex = this.#reader.readU32();
            const func = new WasmFunction(module.types[funcTypeIndex]);
            module.functions.push(func);
          }
          break;

        case EXPORT_SECTION_ID:
          const exportsCount = this.#reader.readU32();
          for (let i = 0; i < exportsCount; i++) {
            const name = this.#reader.readName();
            const kind = this.#reader.readU32();
            const index = this.#reader.readU32();

            if (kind > 0x03) {
              throw new WasmTrap("Unrecognized export kind");
            }
            if (kind !== FUNC_KIND) {
              continue; // ignore memory
            }

            module.exports[name] = module.functions[index];
          }
          break;

        case CODE_SECTION_ID:
          const codeBlocksCount = this.#reader.readU32();
          for (let i = 0; i < codeBlocksCount; i++) {
            const codeBlockSize = this.#reader.readU32();
            const beforeLocalsPos = this.#reader.pos;

            const localBlocksCount = this.#reader.readU32();
            for (let j = 0; j < localBlocksCount; j++) {
              const localBlockSize = this.#reader.readU32();
              const type = this.#reader.readByte();
              module.functions[i].locals.push(...new Array(localBlockSize).fill(type));
            }

            const instructionsSize = beforeLocalsPos - this.#reader.pos + codeBlockSize;
            module.functions[i].code = this.#reader.readBytes(instructionsSize);
          }
          break;

        default: // Other sections (e.g. memory)
          this.#reader.skip(sectionSize);
      }

      if (startPos + sectionSize !== this.#reader.pos) {
        throw new WasmTrap("Unexpected end of section");
      }
    }
    return module;
  }
}
