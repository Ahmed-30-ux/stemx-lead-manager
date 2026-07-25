# STEMX Lead Manager - Free Deployment Guide

## Architecture

```
┌─────────────────────────────────────┐
│           Vercel (Free)             │
│     Frontend (React + Vite)         │
│     https://stemx.vercel.app        │
└──────────────┬──────────────────────┘
               │ API calls
┌──────────────▼──────────────────────┐
│          Render (Free)              │
│     Backend (Express + SQLite)      │
│     https://stemx-lead-api.onrender.com │
└──────────────┬──────────────────────┘
               │ Webhook
┌──────────────▼──────────────────────┐
│     Your VPS (Contabo)              │
│     openclaw-whatsapp               │
│     Port: 8555                      │
└─────────────────────────────────────┘
```

## Step 1: Deploy Backend to Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) and sign up
3. Click "New +" → "Web Service"
4. Connect your GitHub repo
5. Configure:
   - **Name**: `stemx-lead-api`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server/index.cjs`
   - **Port**: 3001
6. Add Environment Variables:
   - `NODE_ENV` = `production`
   - `JWT_SECRET` = (generate a random string)
   - `OPENCLAW_WEBHOOK_SECRET` = `stemx-openclaw-webhook-secret`
7. Click "Create Web Service"
8. Wait for deployment (~2 min)
9. Note your URL: `https://stemx-lead-api.onrender.com`

## Step 2: Deploy Frontend to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up with GitHub
2. Click "Add New..." → "Project"
3. Import your GitHub repo
4. Configure:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add Environment Variable:
   - `VITE_API_URL` = `https://stemx-lead-api.onrender.com/api`
6. Click "Deploy"
7. Wait for deployment (~1 min)
8. Note your URL: `https://stemx-lead-api.vercel.app`

## Step 3: Setup WhatsApp on Your VPS

SSH into your Contabo VPS and run:

```bash
# Install openclaw-whatsapp
curl -fsSL https://raw.githubusercontent.com/0xs4m1337/openclaw-whatsapp/main/install.sh | bash

# Create config
mkdir -p ~/.openclaw-whatsapp
cat > ~/.openclaw-whatsapp/config.yaml << 'EOF'
port: 8555
data_dir: ~/.openclaw-whatsapp
webhook_url: https://stemx-lead-api.onrender.com/api/webhook/openclaw
webhook_secret: stemx-openclaw-webhook-secret
webhook_filters:
  dm_only: true
auto_reconnect: true
reconnect_interval: 30s
log_level: info

agent:
  enabled: false
EOF

# Start the bridge
openclaw-whatsapp start -c ~/.openclaw-whatsapp/config.yaml

# Scan QR code
# Open http://YOUR_VPS_IP:8555/qr in browser
# Scan with WhatsApp on your phone
```

## Step 4: Test Everything

1. Open your Vercel URL
2. Login with admin@stemx.com / admin123
3. Add a test lead
4. From another phone, send a WhatsApp message to your linked number
5. Check the dashboard — lead should appear automatically

## Free Tier Limits

| Service | Limit | Your Usage |
|---------|-------|------------|
| Vercel | 100GB bandwidth/mo | ~1GB |
| Render | 750 hours/mo | ~720h (always on) |
| SQLite | Unlimited | ~10MB |

## Troubleshooting

**Backend won't start on Render:**
- Check logs in Render dashboard
- Make sure all env vars are set

**Frontend can't connect to API:**
- Check `VITE_API_URL` env var in Vercel
- Make sure Render service is not sleeping (free tier sleeps after 15min inactivity)

**WhatsApp not connecting:**
- Check openclaw-whatsapp logs
- Make sure port 8555 is open on your VPS
- Re-scan QR code if session expired
