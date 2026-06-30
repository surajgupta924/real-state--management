# Authentication & Authorization Flow

## Authentication Flow (JWT + Refresh Token)

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant DB

    Client->>API: POST /auth/login {email, password}
    API->>DB: Find user, verify password
    DB-->>API: User document
    API->>API: Generate accessToken (15m) + refreshToken (7d)
    API->>DB: Store refreshToken on user
    API-->>Client: { accessToken, user } + HttpOnly cookies

    Note over Client,API: Subsequent Requests
    Client->>API: Request + Bearer accessToken
    API->>API: Verify JWT_ACCESS_SECRET
    API-->>Client: Protected resource

    Note over Client,API: Token Expired
    Client->>API: Request (401)
    Client->>API: POST /auth/refresh (refreshToken cookie)
    API->>DB: Validate refreshToken matches stored
    API-->>Client: New accessToken

    Client->>API: POST /auth/logout
    API->>DB: Clear refreshToken
    API-->>Client: Clear cookies
```

## Token Configuration

| Token | Secret Env | Expiry | Storage |
|-------|-----------|--------|---------|
| Access Token | `JWT_ACCESS_SECRET` | 15 minutes | localStorage + HttpOnly cookie |
| Refresh Token | `JWT_REFRESH_SECRET` | 7 days | HttpOnly cookie + DB |

## Authorization Flow (RBAC)

```mermaid
flowchart TD
    A[Incoming Request] --> B{Has Valid Token?}
    B -->|No| C[401 Unauthorized]
    B -->|Yes| D{User Blocked?}
    D -->|Yes| E[403 Forbidden]
    D -->|No| F{Route Requires Role?}
    F -->|No| G[Allow Access]
    F -->|Yes| H{User Role in Allowed Roles?}
    H -->|No| I[403 Role Not Authorized]
    H -->|Yes| J{Resource Ownership Check}
    J -->|Fail| K[403 Not Authorized]
    J -->|Pass| G
```

## Role Permissions Matrix

| Feature | Admin | Agent | Buyer | Public |
|---------|-------|-------|-------|--------|
| Browse properties | ✓ | ✓ | ✓ | ✓ |
| Submit inquiry | ✓ | ✓ | ✓ | ✓ |
| Wishlist | - | - | ✓ | - |
| Schedule visit | - | - | ✓ | - |
| Manage properties | ✓ | Own | - | - |
| Manage leads | ✓ | Own | Own inquiries | - |
| Approve visits | ✓ | Own | - | - |
| Moderate properties | ✓ | - | - | - |
| User management | ✓ | - | - | - |
| Analytics | ✓ | Own stats | - | - |
| Write reviews | - | - | ✓ | - |

## Security Best Practices Implemented

- Password hashing with bcrypt (12 rounds)
- HttpOnly cookies for refresh tokens
- Rate limiting (100 req/15min per IP)
- Helmet.js security headers
- CORS restricted to client URL
- Input validation via Mongoose schemas
- Role-based middleware (`protect` + `authorize`)
- Blocked user check on every authenticated request
