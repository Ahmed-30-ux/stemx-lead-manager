# STEMX Global - Lead Management System
## Complete Setup & Demo Guide

---

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                    CUSTOMER                          │
│              (WhatsApp Message)                      │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│              WHATSAPP BUSINESS API                   │
│         (Meta Cloud API - Official)                  │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│                   OPENCLAW                           │
│          (AI Agent Platform)                         │
│   - Receives WhatsApp messages                       │
│   - Extracts customer info                           │
│   - Calls STEMX webhook                              │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│            STEMX LEAD MANAGER                        │
│         (Your Web Application)                       │
│                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────┐    │
│  │ Dashboard │ │ All Leads│ │ Lead Detail       │    │
│  │ Stats     │ │ Search   │ │ Notes/Courses     │    │
│  │ Follow-ups│ │ Filter   │ │ Follow-ups        │    │
│  └──────────┘ └──────────┘ └──────────────────┘    │
│                                                      │
│  Backend: Express.js + SQLite Database               │
│  Frontend: React + Tailwind CSS                      │
│  Auth: JWT Login System                              │
└─────────────────────────────────────────────────────┘
```

---

## Features Summary

### Core Features
| Feature | Description |
|---------|-------------|
| **Auto Lead IDs** | Every person gets Lead #1, #2, #3... automatically |
| **5 Classifications** | High Paying, Budget, Online, In House, Partners |
| **Lead Statuses** | New, Contacted, Interested, Follow-up, Converted, Lost |
| **Notes System** | Add unlimited notes with timestamps |
| **Course Tracking** | Record courses with dates and completion status |
| **Follow-up Scheduler** | Set date/time, mark complete, reopen |
| **Activity Log** | Track all changes to each lead |
| **Search** | By Lead #, name, phone, email, source |
| **Filter** | By classification, status, date |
| **CSV Export** | Export all leads to Excel |
| **Multi-user Login** | Team access with admin/user roles |
| **WhatsApp Auto-Leads** | OpenClaw integration for auto lead creation |
| **REST API** | Full API for integrations |

### Technical Features
- **Backend**: Node.js + Express + SQLite (no external DB needed)
- **Frontend**: React 19 + Tailwind CSS 4 + Vite
- **Auth**: JWT tokens with 7-day expiry
- **Database**: SQLite (file-based, portable, no setup)
- **Webhook**: OpenClaw integration endpoint
- **Branding**: STEMX Global blue theme

---

## Demo Script for Sir Waqas

### Opening (2 minutes)
> "Sir, this is a Lead Management System I built for STEMX Global. It solves the problem of tracking every person who approaches us - whether through WhatsApp, Instagram, referrals, or walk-ins."

### Demo Walkthrough (10 minutes)

#### 1. Dashboard (2 min)
- Show the overview: total leads, pending follow-ups, courses taken
- "This gives a bird's eye view of everything happening"

#### 2. Adding a Lead (2 min)
- Click "New Lead"
- Fill in: Name, Phone, Email, Source (WhatsApp/Instagram/Referral), Classification
- "Every person who approaches us gets a unique Lead number"

#### 3. Lead Detail (3 min)
- Open the lead we just created
- Show the editable fields (click to edit name, phone, classification)
- Add a note: "Interested in Python course"
- Add a course: "Python Basics" with date
- Schedule a follow-up: "Call on Friday 3pm"
- "Everything about this person in one place - what they said, what courses they took, when to follow up"

#### 4. Search & Filter (2 min)
- Search by Lead # - "Lead #5"
- Filter by "High Paying" - shows all high-paying leads
- Filter by "Online" - shows all online leads
- "You can instantly find anyone by their number, name, or category"

#### 5. WhatsApp Integration (1 min)
- "The best part - this connects with WhatsApp through OpenClaw"
- Show the webhook endpoint
- "When someone messages us on WhatsApp, OpenClaw automatically creates a lead in this system. No manual entry needed."

### Closing
> "This system ensures we never lose a lead. Every person is tracked, every follow-up is scheduled, and we can see our conversion pipeline at a glance."

---

## Quick Start Commands

### Start the Application
```bash
cd stemx-lead-manager

# Start backend (API server)
node server/index.cjs

# Start frontend (in new terminal)
npm run dev
```

### Access
- **Frontend**: http://localhost:5173
- **API**: http://localhost:3001/api/health
- **Webhook**: http://localhost:3001/api/webhook/openclaw

### Default Login
- **Email**: admin@stemx.com
- **Password**: admin123

---

## OpenClaw Setup (For WhatsApp Integration)

### Prerequisites
1. Meta Business Account (business.facebook.com)
2. WhatsApp Business API enabled
3. OpenClaw installed (openclaw.ai)

### Steps
1. Create Meta App with WhatsApp product
2. Get Phone Number ID and Access Token
3. Install OpenClaw: `npm install -g openclaw`
4. Configure OpenClaw with WhatsApp channel
5. Add the STEMX webhook plugin
6. Set up webhook URL in Meta Dashboard

### Test the Webhook
```bash
curl -X POST http://localhost:3001/api/webhook/openclaw \
  -H "Content-Type: application/json" \
  -H "x-webhook-secret: stemx-openclaw-webhook-secret" \
  -d '{
    "name": "Test Customer",
    "phone": "+923211234567",
    "message": "Hi, interested in your courses",
    "interest": "Python course",
    "classification": "Online"
  }'
```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login |
| POST | /api/auth/register | Register new user |
| GET | /api/auth/me | Get current user |

### Leads
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/leads | List all leads (with search/filter) |
| POST | /api/leads | Create new lead |
| GET | /api/leads/:id | Get lead details |
| PUT | /api/leads/:id | Update lead |
| DELETE | /api/leads/:id | Delete lead |
| GET | /api/leads/stats | Dashboard statistics |
| GET | /api/leads/export | Export CSV |

### Lead Sub-resources
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/leads/:id/notes | Add note |
| DELETE | /api/leads/:id/notes/:noteId | Delete note |
| POST | /api/leads/:id/courses | Add course |
| DELETE | /api/leads/:id/courses/:courseId | Delete course |
| POST | /api/leads/:id/follow-ups | Add follow-up |
| PUT | /api/leads/:id/follow-ups/:fuId | Update follow-up |
| DELETE | /api/leads/:id/follow-ups/:fuId | Delete follow-up |

### Webhook
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/webhook/openclaw | Auto-create lead from OpenClaw |

---

## File Structure

```
stemx-lead-manager/
├── server/                    # Backend
│   ├── index.cjs             # Express server entry
│   ├── db.cjs                # SQLite database setup
│   ├── middleware/
│   │   └── auth.cjs          # JWT authentication
│   └── routes/
│       ├── auth.cjs          # Login/Register API
│       ├── leads.cjs         # Leads CRUD API
│       └── webhook.cjs       # OpenClaw webhook
├── src/                       # Frontend
│   ├── components/
│   │   ├── Login.jsx         # Login page
│   │   ├── Dashboard.jsx     # Stats overview
│   │   ├── AddLead.jsx       # New lead form
│   │   ├── LeadList.jsx      # All leads table
│   │   ├── LeadDetail.jsx    # Individual lead view
│   │   ├── SearchPage.jsx    # Advanced search
│   │   └── Sidebar.jsx       # Navigation
│   ├── services/
│   │   └── api.js            # API client
│   ├── store/
│   │   └── useLeadStore.js   # Shared constants
│   ├── App.jsx               # Router
│   └── main.jsx              # Entry point
├── openclaw-config/           # OpenClaw setup
│   ├── openclaw.json          # Agent config
│   └── stemx-webhook-plugin.js
├── data/                      # SQLite database
│   └── leads.db
└── .env                       # Environment variables
```
