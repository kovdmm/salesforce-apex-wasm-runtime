#!/bin/bash

set -e

npx prettier --write .
cd wasm-math && cargo fmt
