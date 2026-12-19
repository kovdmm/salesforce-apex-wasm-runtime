#!/bin/bash

set -e

cd wasm-math
cargo test --target x86_64-pc-windows-msvc

if ! cargo tarpaulin --version; then
  echo "[ERROR] cannot show coverage because cargo-tarpaulin is not installed"
  echo "[INFO] use 'cargo install cargo-tarpaulin' to install it"
  exit 0
fi

cargo tarpaulin
