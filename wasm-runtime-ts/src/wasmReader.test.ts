import { describe, test, expect } from "vitest";

import { WasmReader } from "./wasmReader";
import { expectFailure } from "node:test";

let textEncoder = new TextEncoder();

describe("WasmReader", () => {
  test("readByte", () => {
    const reader = new WasmReader([0x00, 0x01]);

    expect(reader.readByte()).toBe(0);
    expect(reader.readByte()).toBe(1);
  });

  test("readU32", () => {
    const reader = new WasmReader(
      [
        [0x00], // 0
        [0x10], // 16
        [0x7f], // 127
        [0x80, 0x01], // 128
        [0xff, 0x01], // 255
        [0xff, 0x7f], // 16383
        [0x80, 0x80, 0x01], // 16384,
        [0xff, 0xff, 0xff, 0xff, 0x0f], // 4294967295
      ].flat(),
    );

    expect(reader.readU32()).toBe(0);
    expect(reader.readU32()).toBe(16);
    expect(reader.readU32()).toBe(127);
    expect(reader.readU32()).toBe(128);
    expect(reader.readU32()).toBe(255);
    expect(reader.readU32()).toBe(16383);
    expect(reader.readU32()).toBe(16384);
    expect(reader.readU32()).toBe(4294967295);
  });

  test("readS32", () => {
    const reader = new WasmReader(
      [
        [0x00], // 0b00000000 -> 0
        [0x01], // 0b00000001 -> 1
        [0x3f], // 0b00111111 -> 63
        [0x7f], // 0b01111111 -> 127 - 128 = -1
        [0x40], // 0b01000000 -> 64 - 128 = -64
        [0x80, 0x01], // 0b10000000 0b00000001 -> 0b10000000 -> 128
        [0xff, 0x7f], // 0b11111111 0b01111111 -> 16383 - 128 * 128 = 16383 - 16384 = -1
        [0x80, 0x7f], // 0b10000000 0b01111111 -> 0 + 127 * 128 = 16256; 16256 - 16384 = -128
      ].flat(),
    );

    expect(reader.readS32()).toBe(0);
    expect(reader.readS32()).toBe(1);
    expect(reader.readS32()).toBe(63);
    expect(reader.readS32()).toBe(-1);
    expect(reader.readS32()).toBe(-64);
    expect(reader.readS32()).toBe(128);
    expect(reader.readS32()).toBe(-1);
    expect(reader.readS32()).toBe(-128);
  });

  test("readName", () => {
    let helloBuffer = textEncoder.encode("Hello World!");

    const reader = new WasmReader(
      [
        [0x03, 0x61, 0x62, 0x63], // 2 "abc"
        [0x02, 0x4a, 0x53], // 2 "JS"
        [helloBuffer.length, ...helloBuffer], // 12 "Hello World!",
        [5, ...helloBuffer], // 5 "Hello" + corrupted data " World!"
      ].flat(),
    );

    expect(reader.readName()).toBe("abc");
    expect(reader.readName()).toBe("JS");
    expect(reader.readName()).toBe("Hello World!");
    expect(reader.readName()).toBe("Hello");

    expectFailure("corrupted data should fail", () => {
      reader.readName();
    });
  });
});
