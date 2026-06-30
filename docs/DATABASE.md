# Database Schema Design

## Entity Relationship Diagram

```mermaid
erDiagram
    User ||--o{ Property : "lists (agent)"
    User ||--o{ Lead : "creates (buyer)"
    User ||--o{ Lead : "manages (agent)"
    User ||--o{ Visit : "requests (buyer)"
    User ||--o{ Visit : "handles (agent)"
    User ||--o{ Review : "writes (buyer)"
    User ||--o{ Review : "receives (agent)"
    User ||--o| Wishlist : "has"
    User ||--o{ Notification : "receives"
    Property ||--o{ Lead : "generates"
    Property ||--o{ Visit : "scheduled for"
    Property ||--o{ Review : "has"
    Property }o--o{ Wishlist : "saved in"

    User {
        ObjectId _id PK
        string name
        string email UK
        string password
        string phone
        string avatar
        enum role "admin|agent|buyer"
        boolean isBlocked
        string refreshToken
        string licenseNumber
        string agency
        string bio
        number rating
        number reviewCount
        object preferences
        timestamps createdAt_updatedAt
    }

    Property {
        ObjectId _id PK
        string title
        string description
        enum propertyType
        enum listingType "sale|rent"
        number price
        number bedrooms
        number bathrooms
        number area
        enum furnished
        boolean readyToMove
        array amenities
        array images
        object address
        object coordinates
        ObjectId agent FK
        enum status "pending|approved|rejected|sold|rented"
        boolean isFeatured
        number views
        timestamps createdAt_updatedAt
    }

    Lead {
        ObjectId _id PK
        string name
        string email
        string phone
        string message
        ObjectId property FK
        ObjectId buyer FK
        ObjectId agent FK
        enum status "new|contacted|interested|site_visit|negotiation|closed|lost"
        enum source
        array notes
        array followUps
        date closedAt
        number closedValue
        timestamps createdAt_updatedAt
    }

    Visit {
        ObjectId _id PK
        ObjectId property FK
        ObjectId buyer FK
        ObjectId agent FK
        date scheduledDate
        string scheduledTime
        string message
        enum status "pending|approved|rejected|completed|cancelled"
        timestamps createdAt_updatedAt
    }

    Review {
        ObjectId _id PK
        ObjectId property FK
        ObjectId buyer FK
        ObjectId agent FK
        number rating
        string comment
        timestamps createdAt_updatedAt
    }

    Wishlist {
        ObjectId _id PK
        ObjectId buyer FK UK
        array properties
        timestamps createdAt_updatedAt
    }

    Notification {
        ObjectId _id PK
        ObjectId user FK
        string title
        string message
        enum type
        string link
        boolean isRead
        timestamps createdAt_updatedAt
    }
```

## Collections Overview

| Collection | Purpose | Key Indexes |
|-----------|---------|-------------|
| **Users** | Unified user model for Admin, Agent, Buyer roles | `email` (unique) |
| **Properties** | Property listings with embedded images | `address.city`, `propertyType`, `price`, text search |
| **Leads** | CRM lead/inquiry management | `agent`, `status`, `buyer` |
| **Visits** | Site visit scheduling | `agent`, `buyer`, `status` |
| **Reviews** | Buyer ratings for agents/properties | `property + buyer` (unique) |
| **Wishlists** | Buyer saved properties | `buyer` (unique) |
| **Notifications** | In-app notifications | `user`, `isRead` |

## Design Decisions

1. **Single User Collection**: Role-based fields instead of separate Agents/Buyers collections reduces joins and simplifies auth.
2. **Embedded Images**: Property images stored as subdocuments with Cloudinary URLs for fast reads.
3. **Lead Notes Timeline**: Embedded array for audit trail without separate collection.
4. **Soft Status Workflow**: Enum-based status fields enable pipeline tracking without state machines.

## Sample Queries

```javascript
// Featured approved properties in a city
Property.find({ status: 'approved', isFeatured: true, 'address.city': 'Mumbai' })

// Agent lead pipeline
Lead.aggregate([
  { $match: { agent: agentId } },
  { $group: { _id: '$status', count: { $sum: 1 } } }
])

// Monthly lead analytics
Lead.aggregate([
  { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, count: { $sum: 1 } } }
])
```
