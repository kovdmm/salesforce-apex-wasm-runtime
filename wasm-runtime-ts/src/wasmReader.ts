import { WasmTrap } from "./wasmTrap.ts";

export class WasmReader {
  #bytes: number[] = [];
  #pos: number = 0;

  get pos(): number {
    return this.#pos;
  }

  constructor(bytes: number[]) {
    this.#bytes = bytes;
  }

  readByte(): number {
    if (this.#pos >= this.#bytes.length) {
      throw new WasmTrap("Unexpected end of buffer");
    }
    return this.#bytes[this.#pos++];
  }

  readBytes(n: number): number[] {
    let res: number[] = [];
    for (let i = 0; i < n; i++) {
      res.push(this.readByte());
    }
    return res;
  }

  eof(): boolean {
    return this.#pos >= this.#bytes.length;
  }

  readHeader() {
    const header = this.readBytes(4);
    if (!this.#equals(header, [0x00, 0x61, 0x73, 0x6d])) {
      throw new WasmTrap("Not a WASM module");
    }

    const version = this.readBytes(4);
    if (!this.#equals(version, [0x01, 0x00, 0x00, 0x00])) {
      throw new WasmTrap("Unexpected WASM version");
    }
  }

  #equals(a: number[], b: number[]): boolean {
    if (a.length !== b.length) {
      return false;
    }
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        return false;
      }
    }
    return true;
  }

  readU32(): number {
    let current = this.readByte();
    let result = current & 0x7f;
    let bytesRead = 1;
    let mul = 128;

    while (current & 0x80) {
      current = this.readByte();
      result += (current & 0x7f) * mul;
      mul *= 128;
      bytesRead++;

      if (bytesRead === 5) {
        break;
      }
    }

    return result;
  }

  readS32(): number {
    let current = this.readByte();
    let result = current & 0x7f;
    let bytesRead = 1;
    let mul = 128;

    while (current & 0x80) {
      current = this.readByte();
      result += (current & 0x7f) * mul;
      mul *= 128;
      bytesRead++;

      if (bytesRead === 5) {
        break;
      }
    }

    if (current & 0x40) {
      result -= mul;
    }
    return result;
  }

  readName(): string {
    let bytesCount = this.readU32();
    let bytes = this.readBytes(bytesCount);
    return String.fromCharCode(...bytes);
  }

  readVec(): number[] {
    let vec: number[] = [];
    let n = this.readU32();
    for (let i = 0; i < n; i++) {
      vec.push(this.readByte());
    }
    return vec;
  }

  skip(n: number) {
    if (n < 0) {
      throw new WasmTrap("Cannot skip negative number of bytes");
    }
    if (this.#pos + n > this.#bytes.length) {
      throw new WasmTrap("New index out of bounds");
    }
    this.#pos += n;
  }

  reset() {
    this.#pos = 0;
  }
}
