# REST API Design

Base URL: `http://localhost:5000/api`

All responses follow:
```json
{ "success": true, "message": "...", "data": { ... } }
```

## Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | Public | Register buyer/agent |
| POST | `/auth/login` | Public | Login, returns access token |
| POST | `/auth/refresh` | Cookie | Refresh access token |
| POST | `/auth/logout` | Required | Logout, clear tokens |
| GET | `/auth/me` | Required | Get current user profile |
| PUT | `/auth/profile` | Required | Update profile |
| PUT | `/auth/change-password` | Required | Change password |

## Properties

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/properties/featured` | Public | Featured properties |
| GET | `/properties` | Public/Agent | List with filters & pagination |
| GET | `/properties/:id` | Public | Property details + similar |
| POST | `/properties` | Agent/Admin | Create property (multipart) |
| PUT | `/properties/:id` | Agent/Admin | Update property |
| DELETE | `/properties/:id` | Agent/Admin | Delete property |
| PATCH | `/properties/:id/moderate` | Admin | Approve/reject/feature |

### Query Parameters (GET /properties)
`page`, `limit`, `sort`, `search`, `city`, `location`, `propertyType`, `bedrooms`, `bathrooms`, `minPrice`, `maxPrice`, `minArea`, `maxArea`, `furnished`, `readyToMove`, `listingType`, `status`

## Leads (CRM)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/leads` | Public | Submit inquiry |
| GET | `/leads` | Agent/Admin/Buyer | List leads (role-filtered) |
| GET | `/leads/:id` | Agent/Admin | Lead details |
| PATCH | `/leads/:id/status` | Agent/Admin | Update pipeline status |
| POST | `/leads/:id/notes` | Agent/Admin | Add note to timeline |
| POST | `/leads/:id/follow-ups` | Agent/Admin | Schedule follow-up |
| PATCH | `/leads/:id/assign` | Admin | Assign lead to agent |

## Visits

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/visits` | Buyer | Request site visit |
| GET | `/visits` | Buyer/Agent | List visits |
| PATCH | `/visits/:id/status` | Agent/Admin | Approve/reject visit |

## Reviews

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/reviews/property/:id` | Public | Property reviews |
| GET | `/reviews/agent/:id` | Public | Agent reviews |
| POST | `/reviews` | Buyer | Submit review |

## Wishlist

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/wishlist` | Buyer | Get wishlist |
| POST | `/wishlist/toggle` | Buyer | Add/remove property |

## Notifications

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/notifications` | Required | List notifications |
| PATCH | `/notifications/:id/read` | Required | Mark as read |
| PATCH | `/notifications/read-all` | Required | Mark all read |

## Admin

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/dashboard` | Admin | Platform stats |
| GET | `/admin/agent-dashboard` | Agent | Agent stats |
| GET | `/admin/analytics` | Admin | Lead analytics |
| GET | `/admin/users` | Admin | List users |
| PATCH | `/admin/users/:id/toggle-block` | Admin | Block/unblock user |
| POST | `/admin/agents` | Admin | Create agent account |

## Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | API health status |
