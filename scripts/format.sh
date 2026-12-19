#!/bin/bash

set -e

yarn prettier --write .
cd wasm-math && cargo fmt
