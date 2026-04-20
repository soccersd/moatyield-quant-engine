#!/bin/bash

# Build script for MoatYield Quant-Engine WASM module
# This script builds the Rust WASM module and copies the generated files to the frontend

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo -e "${YELLOW}Building MoatYield Quant-Engine WASM module...${NC}"

# Check if wasm-pack is installed
if ! command -v wasm-pack &> /dev/null; then
    echo -e "${RED}Error: wasm-pack is not installed.${NC}"
    echo "Please install it first: https://rustwasm.github.io/wasm-pack/installer/"
    exit 1
fi

# Build the WASM module
echo -e "${YELLOW}Running wasm-pack build...${NC}"
cd quant-engine
wasm-pack build --release --target web

if [ $? -ne 0 ]; then
    echo -e "${RED}Error: wasm-pack build failed.${NC}"
    exit 1
fi

cd "$SCRIPT_DIR"

# Copy files to frontend
echo -e "${YELLOW}Copying WASM files to frontend...${NC}"

# Copy WASM binary
cp quant-engine/pkg/quant_engine_bg.wasm frontend/public/quant_engine_bg.wasm
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Copied quant_engine_bg.wasm to frontend/public/${NC}"
else
    echo -e "${RED}✗ Failed to copy quant_engine_bg.wasm${NC}"
    exit 1
fi

# Copy JS module
cp quant-engine/pkg/quant_engine.js frontend/lib/quant_engine.js
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Copied quant_engine.js to frontend/lib/${NC}"
else
    echo -e "${RED}✗ Failed to copy quant_engine.js${NC}"
    exit 1
fi

# Copy TypeScript definitions
cp quant-engine/pkg/quant_engine.d.ts frontend/lib/quant_engine.d.ts
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Copied quant_engine.d.ts to frontend/lib/${NC}"
else
    echo -e "${RED}✗ Failed to copy quant_engine.d.ts${NC}"
    exit 1
fi

cp quant-engine/pkg/quant_engine_bg.wasm.d.ts frontend/lib/quant_engine_bg.wasm.d.ts
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Copied quant_engine_bg.wasm.d.ts to frontend/lib/${NC}"
else
    echo -e "${RED}✗ Failed to copy quant_engine_bg.wasm.d.ts${NC}"
    exit 1
fi

# Patch the JS file to require explicit WASM path instead of using import.meta.url
# This replaces the default import.meta.url resolution with an error that forces explicit path
echo -e "${YELLOW}Patching quant_engine.js for explicit WASM path...${NC}"
sed -i '' 's/if (module_or_path === undefined) {/if (module_or_path === undefined) {/' frontend/lib/quant_engine.js

# Apply the patch: replace any default URL resolution with the explicit path requirement
sed -i '' 's|module_or_path = new URL.*import\.meta\.url.*;|throw new Error('\''WASM module path must be provided. Use: wasm.default("\/quant_engine_bg.wasm")'\'');|' frontend/lib/quant_engine.js

# If the file still has the original pattern (checking for undefined without throwing), ensure we add the throw
if ! grep -q 'WASM module path must be provided' frontend/lib/quant_engine.js; then
    # The patch wasn't applied, try alternative approach
    # Replace the line that assigns default URL with error throw
    sed -i '' '/if (module_or_path === undefined)/,/}/c\
    if (module_or_path === undefined) {\
        throw new Error('\''WASM module path must be provided. Use: wasm.default("\/quant_engine_bg.wasm")'\'');\
    }' frontend/lib/quant_engine.js
fi

echo -e "${GREEN}✓ Patched quant_engine.js${NC}"

echo ""
echo -e "${GREEN}=================================${NC}"
echo -e "${GREEN}Build completed successfully!${NC}"
echo -e "${GREEN}=================================${NC}"
echo ""
echo "Files copied:"
echo "  - frontend/public/quant_engine_bg.wasm"
echo "  - frontend/lib/quant_engine.js"
echo "  - frontend/lib/quant_engine.d.ts"
echo "  - frontend/lib/quant_engine_bg.wasm.d.ts"
