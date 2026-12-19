#!/bin/bash

set -e

cd wasm-math/
cargo build --release --target wasm32-unknown-unknown
cd ..

# create static resource with the generated WASM file
mkdir -p wasm-runtime/force-app/main/default/staticresources/wasm-math
cp wasm-math/target/wasm32-unknown-unknown/release/wasm_math.wasm \
    wasm-runtime/force-app/main/default/staticresources/wasm-math/wasm_math.wasm
cat > wasm-runtime/force-app/main/default/staticresources/wasm-math/wasm_math.resource-meta.xml << EOF
<?xml version="1.0" encoding="UTF-8"?>
<StaticResource xmlns="http://soap.sforce.com/2006/04/metadata">
    <cacheControl>Public</cacheControl>
    <contentType>application/wasm</contentType>
</StaticResource>
EOF

# show WAT representation of the WASM file
if ! wasm-tools --version; then
    echo "[ERROR] cannot show WAT because wasm-tools is not installed"
    echo "[INFO] use 'cargo install wasm-tools' to install it"
    exit 0
fi

mkdir -p target
cp wasm-math/target/wasm32-unknown-unknown/release/wasm_math.wasm target/wasm_math.wasm
wasm-tools print target/wasm_math.wasm -o target/wasm_math.wat
code target/wasm_math.wat