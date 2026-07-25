#!/bin/bash
# STEMX Lead Manager - Contabo VPS Deployment Script
# Run this script on your VPS to set up everything

set -e

echo "=========================================="
echo "  STEMX Lead Manager - VPS Setup"
echo "=========================================="

APP_DIR="/opt/stemx-lead-manager"
WHATSAPP_DIR="/opt/openclaw-whatsapp"
WEBHOOK_SECRET="stemx-openclaw-webhook-secret"
PORT=3001

echo ""
echo "[1/6] Installing dependencies..."
apt update && apt upgrade -y
apt install -y curl git nginx sqlite3

echo ""
echo "[2/6] Installing Node.js 22..."
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs

echo ""
echo "[3/6] Installing openclaw-whatsapp..."
mkdir -p $WHATSAPP_DIR
cd $WHATSAPP_DIR
curl -fsSL https://raw.githubusercontent.com/0xs4m1337/openclaw-whatsapp/main/install.sh | bash || {
    echo "Install script failed, downloading binary manually..."
    ARCH=$(uname -m)
    if [ "$ARCH" = "x86_64" ]; then
        ARCH_NAME="amd64"
    elif [ "$ARCH" = "aarch64" ]; then
        ARCH_NAME="arm64"
    else
        ARCH_NAME="amd64"
    fi
    curl -L -o openclaw-whatsapp "https://github.com/0xs4m1337/openclaw-whatsapp/releases/download/v0.3.0/openclaw-whatsapp-linux-${ARCH_NAME}"
    chmod +x openclaw-whatsapp
    mv openclaw-whatsapp /usr/local/bin/
}
cd -

echo ""
echo "[4/6] Setting up STEMX Lead Manager..."
mkdir -p $APP_DIR
cd $APP_DIR

if [ ! -f "package.json" ]; then
    echo "Cloning repository..."
    cd /opt
    git clone https://github.com/YOUR_USERNAME/stemx-lead-manager.git
    cd stemx-lead-manager
else
    echo "Repository exists, pulling latest..."
    git pull
fi

npm install
npm run build

echo ""
echo "[5/6] Creating .env file..."
cat > .env << EOF
PORT=$PORT
JWT_SECRET=$(openssl rand -hex 32)
OPENCLAW_WEBHOOK_SECRET=$WEBHOOK_SECRET
NODE_ENV=production
EOF

echo ""
echo "[6/6] Creating systemd services..."

# STEMX Lead Manager service
cat > /etc/systemd/system/stemx-lead-manager.service << EOF
[Unit]
Description=STEMX Lead Manager API
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/node server/index.cjs
Restart=always
RestartSec=10
Environment=NODE_ENV=production
EnvironmentFile=$APP_DIR/.env

[Install]
WantedBy=multi-user.target
EOF

# OpenClaw WhatsApp service
cat > /etc/systemd/system/openclaw-whatsapp.service << EOF
[Unit]
Description=OpenClaw WhatsApp Bridge
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$WHATSAPP_DIR
ExecStart=/usr/local/bin/openclaw-whatsapp start -c $WHATSAPP_DIR/config.yaml
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

echo ""
echo "=========================================="
echo "  Setup Complete!"
echo "=========================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Configure Nginx reverse proxy:"
echo "   sudo nano /etc/nginx/sites-available/stemx"
echo ""
echo "2. Start services:"
echo "   systemctl daemon-reload"
echo "   systemctl enable --now stemx-lead-manager"
echo "   systemctl enable --now openclaw-whatsapp"
echo ""
echo "3. Scan WhatsApp QR code:"
echo "   Open http://YOUR_SERVER_IP:8555/qr"
echo ""
echo "4. Test webhook:"
echo "   curl -X POST http://localhost:$PORT/api/webhook/openclaw \\"
echo "     -H 'Content-Type: application/json' \\"
echo "     -H 'x-webhook-secret: $WEBHOOK_SECRET' \\"
echo "     -d '{\"from\":\"923318501088@s.whatsapp.net\",\"name\":\"Test\",\"message\":\"Hello\"}'"
echo ""
