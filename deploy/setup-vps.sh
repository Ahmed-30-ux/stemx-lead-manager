#!/bin/bash
# STEMX Lead Manager - One-Click VPS Deployment
# Installs: Backend (Node.js) + openclaw-whatsapp (WhatsApp bridge)
# Run as root on your Contabo VPS

set -e

APP_DIR="/opt/stemx-lead-manager"
WEBHOOK_SECRET="stemx-openclaw-webhook-secret"
BACKEND_PORT=3001
WHATSAPP_PORT=8555

echo "=========================================="
echo "  STEMX Lead Manager - VPS Setup"
echo "  Backend port: $BACKEND_PORT"
echo "  WhatsApp port: $WHATSAPP_PORT"
echo "=========================================="

echo ""
echo "[1/7] Installing system packages..."
apt update -qq && apt upgrade -y -qq
apt install -y -qq curl git build-essential

echo ""
echo "[2/7] Installing Node.js 22..."
if ! command -v node &> /dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt install -y -qq nodejs
fi
echo "Node: $(node -v) | npm: $(npm -v)"

echo ""
echo "[3/7] Cloning STEMX Lead Manager..."
if [ -d "$APP_DIR" ]; then
  cd "$APP_DIR"
  git pull origin master
else
  git clone https://github.com/Ahmed-30-ux/stemx-lead-manager.git "$APP_DIR"
  cd "$APP_DIR"
fi

echo ""
echo "[4/7] Installing app dependencies & building..."
npm install --production=false
npm run build

echo ""
echo "[5/7] Creating .env file..."
JWT_SECRET=$(openssl rand -hex 32)
cat > "$APP_DIR/.env" << EOF
PORT=$BACKEND_PORT
JWT_SECRET=$JWT_SECRET
OPENCLAW_WEBHOOK_SECRET=$WEBHOOK_SECRET
NODE_ENV=production
EOF

echo ""
echo "[6/7] Installing openclaw-whatsapp..."
ARCH=$(uname -m)
if [ "$ARCH" = "x86_64" ]; then
  ARCH_NAME="amd64"
elif [ "$ARCH" = "aarch64" ]; then
  ARCH_NAME="arm64"
else
  ARCH_NAME="amd64"
fi

WHATSAPP_BIN="/usr/local/bin/openclaw-whatsapp"
if [ ! -f "$WHATSAPP_BIN" ]; then
  echo "Downloading openclaw-whatsapp for linux-${ARCH_NAME}..."
  curl -L -o /tmp/openclaw-whatsapp "https://github.com/0xs4m1337/openclaw-whatsapp/releases/download/v0.3.0/openclaw-whatsapp-linux-${ARCH_NAME}"
  chmod +x /tmp/openclaw-whatsapp
  mv /tmp/openclaw-whatsapp "$WHATSAPP_BIN"
  echo "openclaw-whatsapp installed to $WHATSAPP_BIN"
else
  echo "openclaw-whatsapp already installed"
fi

# Get server IP for webhook URL
SERVER_IP=$(curl -s ifconfig.me || curl -s ipinfo.io/ip)

# Create openclaw-whatsapp config
mkdir -p /root/.openclaw-whatsapp
cat > /root/.openclaw-whatsapp/config.yaml << EOF
port: $WHATSAPP_PORT
data_dir: /root/.openclaw-whatsapp
webhook_url: http://localhost:$BACKEND_PORT/api/webhook/openclaw
webhook_secret: $WEBHOOK_SECRET
webhook_filters:
  dm_only: true
  ignore_groups: []
auto_reconnect: true
reconnect_interval: 30s
log_level: info

agent:
  enabled: false
EOF

echo ""
echo "[7/7] Creating systemd services..."

cat > /etc/systemd/system/stemx-backend.service << EOF
[Unit]
Description=STEMX Lead Manager Backend
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/node server/index.cjs
Restart=always
RestartSec=5
EnvironmentFile=$APP_DIR/.env

[Install]
WantedBy=multi-user.target
EOF

cat > /etc/systemd/system/stemx-whatsapp.service << EOF
[Unit]
Description=STEMX WhatsApp Bridge
After=network.target

[Service]
Type=simple
User=root
ExecStart=$WHATSAPP_BIN start -c /root/.openclaw-whatsapp/config.yaml
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable stemx-backend
systemctl enable stemx-whatsapp

# Stop any existing instances
systemctl stop stemx-backend 2>/dev/null || true
systemctl stop stemx-whatsapp 2>/dev/null || true

# Start services
systemctl start stemx-backend
sleep 2
systemctl start stemx-whatsapp

echo ""
echo "=========================================="
echo "  DEPLOYMENT COMPLETE!"
echo "=========================================="
echo ""
echo "  Backend API:    http://$SERVER_IP:$BACKEND_PORT"
echo "  Health check:   http://$SERVER_IP:$BACKEND_PORT/api/health"
echo "  WhatsApp QR:    http://$SERVER_IP:$WHATSAPP_PORT/qr"
echo "  Webhook:        http://$SERVER_IP:$BACKEND_PORT/api/webhook/openclaw"
echo ""
echo "  Login:          admin@stemx.com / admin123"
echo "  JWT Secret:     $JWT_SECRET"
echo ""
echo "  Services:"
echo "    systemctl status stemx-backend"
echo "    systemctl status stemx-whatsapp"
echo "    systemctl restart stemx-backend"
echo "    systemctl restart stemx-whatsapp"
echo "    journalctl -u stemx-backend -f"
echo "    journalctl -u stemx-whatsapp -f"
echo ""
echo "  NEXT STEPS:"
echo "  1. Open http://$SERVER_IP:$WHATSAPP_PORT/qr in browser"
echo "  2. Scan QR code with WhatsApp on your phone"
echo "  3. Set VITE_API_URL=http://$SERVER_IP:$BACKEND_PORT/api on Vercel"
echo "  4. Open http://$SERVER_IP:$BACKEND_PORT and login"
echo ""
