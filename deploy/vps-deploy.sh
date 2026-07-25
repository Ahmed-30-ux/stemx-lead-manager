#!/bin/bash
set -e

echo "=== Creating .env ==="
JWT=$(openssl rand -hex 32)
cat > /opt/stemx-lead-manager/.env << EOF
PORT=3001
JWT_SECRET=${JWT}
OPENCLAW_WEBHOOK_SECRET=stemx-openclaw-webhook-secret
NODE_ENV=production
EOF
cat /opt/stemx-lead-manager/.env

echo ""
echo "=== Building frontend ==="
cd /opt/stemx-lead-manager
npm run build

echo ""
echo "=== Installing openclaw-whatsapp ==="
ARCH=$(uname -m)
if [ "$ARCH" = "x86_64" ]; then ARCH_NAME="amd64"; else ARCH_NAME="arm64"; fi
WHATSAPP_BIN="/usr/local/bin/openclaw-whatsapp"
if [ ! -f "$WHATSAPP_BIN" ]; then
  curl -L -o /tmp/openclaw-whatsapp "https://github.com/0xs4m1337/openclaw-whatsapp/releases/download/v0.3.0/openclaw-whatsapp-linux-${ARCH_NAME}"
  chmod +x /tmp/openclaw-whatsapp
  mv /tmp/openclaw-whatsapp "$WHATSAPP_BIN"
  echo "Installed openclaw-whatsapp"
else
  echo "openclaw-whatsapp already installed"
fi

echo ""
echo "=== Creating openclaw-whatsapp config ==="
mkdir -p /root/.openclaw-whatsapp
cat > /root/.openclaw-whatsapp/config.yaml << EOF
port: 8555
data_dir: /root/.openclaw-whatsapp
webhook_url: http://localhost:3001/api/webhook/openclaw
webhook_secret: stemx-openclaw-webhook-secret
webhook_filters:
  dm_only: true
  ignore_groups: []
auto_reconnect: true
reconnect_interval: 30s
log_level: info

agent:
  enabled: false
EOF
cat /root/.openclaw-whatsapp/config.yaml

echo ""
echo "=== Creating systemd services ==="
cat > /etc/systemd/system/stemx-backend.service << EOF
[Unit]
Description=STEMX Lead Manager Backend
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/stemx-lead-manager
ExecStart=/usr/bin/node server/index.cjs
Restart=always
RestartSec=5
EnvironmentFile=/opt/stemx-lead-manager/.env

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
ExecStart=/usr/local/bin/openclaw-whatsapp start -c /root/.openclaw-whatsapp/config.yaml
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl stop stemx-backend 2>/dev/null || true
systemctl stop stemx-whatsapp 2>/dev/null || true
systemctl enable stemx-backend
systemctl enable stemx-whatsapp
systemctl start stemx-backend
sleep 2
systemctl start stemx-whatsapp

echo ""
echo "=== DONE ==="
echo "Backend status:"
systemctl is-active stemx-backend
echo "WhatsApp status:"
systemctl is-active stemx-whatsapp
