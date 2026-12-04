
#!/usr/bin/env bash

set -e

# Always run from the repository root.
cd "$(dirname "$0")"

echo ""
echo "=================================="
echo "       AI Relay - Setup"
echo "=================================="
echo ""

# --------------------------------------------------
# 1. Check dependencies
# --------------------------------------------------

if ! command -v curl >/dev/null 2>&1; then
    echo "ERROR: curl is required but was not found."
    exit 1
fi

if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
    echo "Node.js or npm not found. Installing NVM and Node.js LTS..."

    export NVM_DIR="$HOME/.nvm"

    if [ ! -s "$NVM_DIR/nvm.sh" ]; then
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
    fi

    # Load NVM into this script.
    [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"

    nvm install --lts
    nvm use --lts
else
    echo "Node.js: $(node --version)"
    echo "npm:     $(npm --version)"
fi

# --------------------------------------------------
# 2. Install project dependencies
# --------------------------------------------------

echo ""
echo "Installing project dependencies..."

if [ -f package-lock.json ]; then
    npm ci
else
    npm install
fi

# --------------------------------------------------
# 3. Build extension
# --------------------------------------------------

echo ""
echo "Building AI Relay..."

npm run build

# --------------------------------------------------
# 4. Finish
# --------------------------------------------------

echo ""
echo "=================================="
echo "       Build successful!"
echo "=================================="
echo ""
echo "Your extension is located in:"
echo "  $(pwd)/dist"
echo ""
echo "Next steps:"
echo "  1. Open chrome://extensions"
echo "  2. Enable Developer mode"
echo "  3. Click 'Load unpacked'"
echo "  4. Select the dist folder"
echo ""

# Try to open Chrome's extensions page automatically.
if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "chrome://extensions" >/dev/null 2>&1 || true
elif command -v open >/dev/null 2>&1; then
    open "chrome://extensions" >/dev/null 2>&1 || true
fi

echo "AI Relay is ready to showcase!"
