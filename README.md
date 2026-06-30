# Smart Real Estate CRM & Property Management Platform

A production-ready MERN stack platform for real estate CRM, property management, lead tracking, and buyer/agent/admin dashboards.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19 + Vite, Tailwind CSS 4, Redux Toolkit |
| Backend | Node.js + Express 5 |
| Database | MongoDB + Mongoose |
| Auth | JWT + Refresh Token (httpOnly cookies + Bearer) |
| Images | Cloudinary |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Deployment | Vercel (Frontend) + Render (Backend) |

## Folder Structure

```
smart-real-estate/
├── backend/
│   ├── config/           # DB, Cloudinary config
│   ├── controllers/      # Route handlers
│   ├── middleware/       # Auth, upload, error handling
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express routes
│   ├── scripts/          # Seed script
│   ├── utils/            # Tokens, email, notifications
│   ├── server.js         # Entry point
│   ├── render.yaml       # Render deployment config
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/          # Axios instance + API modules
│   │   ├── components/   # Layout, common, property UI
│   │   ├── pages/        # Public, auth, buyer, agent, admin
│   │   ├── store/        # Redux slices
│   │   └── utils/        # Constants, formatters
│   ├── vercel.json
│   └── .env.example
└── README.md
```

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MongoDB URI and secrets
npm install
npm run seed    # Optional: seed demo data
npm run dev     # http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173
```

### Demo Accounts (after seeding)

| Role  | Email                         | Password  |
|-------|-------------------------------|-----------|
| Admin | admin@smartrealestate.com     | admin123  |
| Agent | agent@smartrealestate.com     | agent123  |
| Buyer | buyer@smartrealestate.com     | buyer123  |

---

## Database Schema Design

### Users Collection
Unified user model with role-based fields (admin, agent, buyer).

| Field | Type | Description |
|-------|------|-------------|
| name, email, password | String | Core auth fields |
| role | enum | admin \| agent \| buyer |
| isBlocked | Boolean | Admin can block users |
| refreshToken | String | JWT refresh token |
| licenseNumber, agency, bio | String | Agent fields |
| preferences | Object | Buyer property preferences |

### Properties Collection
| Field | Type | Description |
|-------|------|-------------|
| title, description | String | Listing details |
| propertyType | enum | apartment, house, villa, etc. |
| price, area, bedrooms, bathrooms | Number | Specs |
| images | Array | Cloudinary URLs + publicIds |
| address | Object | city, location, state |
| coordinates | Object | lat, lng for maps |
| agent | ObjectId → User | Listing agent |
| status | enum | pending, approved, rejected, sold |
| isFeatured, views | Boolean/Number | Moderation & analytics |

### Leads Collection
| Field | Type | Description |
|-------|------|-------------|
| name, email, phone, message | String | Contact info |
| property, buyer, agent | ObjectId | References |
| status | enum | new → contacted → interested → site_visit → negotiation → closed |
| notes | Array | Timeline notes |
| followUps | Array | Scheduled follow-ups |
| closedValue | Number | Deal value |

### Other Collections
- **Visits** — Buyer visit requests with approval workflow
- **Reviews** — Property/agent ratings from buyers
- **Wishlists** — Buyer saved properties
- **Notifications** — In-app notifications

---

## ER Diagram

```mermaid
erDiagram
    User ||--o{ Property : "lists (agent)"
    User ||--o{ Lead : "receives (agent)"
    User ||--o{ Lead : "creates (buyer)"
    User ||--o| Wishlist : "has"
    User ||--o{ Visit : "requests (buyer)"
    User ||--o{ Visit : "manages (agent)"
    User ||--o{ Review : "writes (buyer)"
    User ||--o{ Notification : "receives"
    Property ||--o{ Lead : "generates"
    Property ||--o{ Visit : "scheduled for"
    Property ||--o{ Review : "reviewed"
    Property }o--o{ Wishlist : "saved in"
    User {
        string name
        string email
        string role
        boolean isBlocked
    }
    Property {
        string title
        number price
        string status
        boolean isFeatured
    }
    Lead {
        string status
        string source
        number closedValue
    }
    Visit {
        date scheduledDate
        string status
    }
```

---

## REST API Design

Base URL: `/api`

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /auth/register | Public | Register buyer/agent |
| POST | /auth/login | Public | Login |
| POST | /auth/refresh | Public | Refresh access token |
| POST | /auth/logout | Private | Logout |
| GET | /auth/me | Private | Get profile |
| PUT | /auth/profile | Private | Update profile |

### Properties
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /properties | Public | List with filters & pagination |
| GET | /properties/featured | Public | Featured listings |
| GET | /properties/compare?ids= | Public | Compare properties |
| GET | /properties/:id | Public | Property details |
| POST | /properties | Agent | Create property |
| PUT | /properties/:id | Agent | Update property |
| DELETE | /properties/:id | Agent | Delete property |
| PATCH | /properties/:id/moderate | Admin | Approve/reject/feature |

### Leads, Visits, Reviews, Wishlist, Notifications
See route files in `backend/routes/` for full endpoint list.

### Admin & Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /admin/dashboard | Platform stats |
| GET | /admin/agent-dashboard | Agent metrics |
| GET | /admin/users | User management |
| GET | /analytics/* | Charts data |

---

## Authentication Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant DB as MongoDB

    C->>S: POST /auth/login (email, password)
    S->>DB: Find user + verify password
    S->>S: Generate access + refresh tokens
    S->>DB: Store refresh token
    S->>C: Set httpOnly cookies + return accessToken
    C->>S: API request (Bearer accessToken)
    S->>S: Verify JWT
    S->>C: Protected resource
    Note over C,S: On 401 - refresh flow
    C->>S: POST /auth/refresh (refresh cookie)
    S->>C: New accessToken
```

## Authorization Flow

```mermaid
flowchart TD
    A[Request] --> B{Has Token?}
    B -->|No| C[401 Unauthorized]
    B -->|Yes| D{Valid JWT?}
    D -->|No| C
    D -->|Yes| E{User Blocked?}
    E -->|Yes| F[403 Forbidden]
    E -->|No| G{Role Authorized?}
    G -->|No| F
    G -->|Yes| H[Allow Access]
```

Role permissions:
- **Public** — Browse approved properties, submit inquiries
- **Buyer** — Wishlist, visits, reviews, inquiry history
- **Agent** — CRUD own properties, manage leads & visits
- **Admin** — User management, property moderation, analytics

---

## UI/UX Plan

| Area | Design |
|------|--------|
| Public Site | Hero search, featured grid, category cards, testimonials, CTA |
| Listings | Sidebar filters, sort, pagination, property cards |
| Details | Image gallery, map embed, agent card, inquiry & visit forms |
| Buyer Dashboard | Stats cards, wishlist, inquiries, visits, compare |
| Agent Dashboard | Pipeline chart, property CRUD, lead CRM with notes |
| Admin Dashboard | Platform metrics, user/property moderation, analytics charts |
| Responsive | Mobile-first Tailwind; collapsible nav & sidebar |

---

## Deployment Guide

### Backend (Render)

1. Push code to GitHub
2. Create Web Service on [Render](https://render.com)
3. Set build: `npm install`, start: `npm start`
4. Add environment variables from `.env.example`
5. Use MongoDB Atlas for production database
6. Set `CLIENT_URL` to your Vercel frontend URL

### Frontend (Vercel)

1. Import repo on [Vercel](https://vercel.com)
2. Set root directory to `frontend`
3. Add env: `VITE_API_URL=https://your-api.onrender.com/api`
4. Deploy

### Production Checklist
- [ ] Strong JWT secrets
- [ ] MongoDB Atlas with IP whitelist
- [ ] Cloudinary account configured
- [ ] SMTP credentials for email notifications
- [ ] CORS `CLIENT_URL` matches frontend domain
- [ ] HTTPS enabled on both services

---

## Production Best Practices Implemented

- Helmet security headers
- Rate limiting (200 req/15min)
- Password hashing (bcrypt, cost 12)
- JWT access (15m) + refresh (7d) token rotation
- Input validation (Zod frontend, Mongoose backend)
- Error handling middleware
- Image upload validation (type + size)
- Role-based access control
- Indexed MongoDB queries
- Environment-based cookie settings

---

## License

ISC
