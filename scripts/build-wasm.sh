#!/bin/bash
set -e

cd wasm-math/
cargo build --release --target wasm32-unknown-unknown

if ! wasm-tools --version; then
    echo "[ERROR] cannot show WAT because wasm-tools is not installed"
    echo "[INFO] use 'cargo install wasm-tools' to install it"
    exit 0
fi

cd ..
mkdir -p target
cp wasm-math/target/wasm32-unknown-unknown/release/wasm_math.wasm target/wasm_math.wasm
wasm-tools print target/wasm_math.wasm -o target/wasm_math.wat
code target/wasm_math.wat