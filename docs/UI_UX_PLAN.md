# UI/UX Design Plan

## Design System

### Colors
| Token | Value | Usage |
|-------|-------|-------|
| Primary 600 | `#2563eb` | CTAs, links, active states |
| Primary 700 | `#1d4ed8` | Headers, hero backgrounds |
| Accent 500 | `#f59e0b` | Featured badges, highlights |
| Gray 50 | `#f9fafb` | Page backgrounds |
| Gray 900 | `#111827` | Footer, headings |

### Typography
- **Font**: Inter (Google Fonts)
- **Headings**: Bold, 2xl–4xl
- **Body**: Regular, sm–base
- **Labels**: Medium, sm

### Components
- `.btn-primary` — Primary actions
- `.btn-secondary` — Secondary actions
- `.btn-outline` — Outlined CTAs
- `.input-field` — Form inputs
- `.card` — Content containers

## Page Layouts

### Public Website
```
┌─────────────────────────────────────┐
│  Navbar (sticky)                    │
├─────────────────────────────────────┤
│  Hero / Page Content                │
│  (max-w-7xl centered)               │
├─────────────────────────────────────┤
│  Footer                             │
└─────────────────────────────────────┘
```

### Dashboard Layout
```
┌──────────┬──────────────────────────┐
│ Sidebar  │  Main Content Area       │
│ (264px)  │  (responsive padding)    │
│          │                          │
│ Nav Menu │  Page-specific content   │
│          │                          │
│ Logout   │                          │
└──────────┴──────────────────────────┘
```

## User Flows

### Buyer Journey
1. Land on Home → Browse Properties → Apply Filters
2. View Property Detail → Submit Inquiry / Schedule Visit
3. Register/Login → Add to Wishlist → Compare Properties
4. Track visits & inquiries in Buyer Dashboard

### Agent Journey
1. Login → Agent Dashboard (metrics overview)
2. Add Property → Upload images → Submit for approval
3. Receive leads → Update pipeline status → Add notes
4. Approve/reject visit requests

### Admin Journey
1. Login → Admin Dashboard (platform analytics)
2. Moderate pending properties → Feature listings
3. Manage users → Block/unblock → Create agents
4. Review lead analytics & conversion funnel

## Responsive Breakpoints

| Breakpoint | Width | Layout Changes |
|-----------|-------|----------------|
| Mobile | < 640px | Single column, hamburger menu, stacked cards |
| Tablet | 640–1024px | 2-column grids, collapsible filters |
| Desktop | > 1024px | 3-4 column grids, sidebar visible |

## Accessibility
- Semantic HTML elements
- ARIA labels on icon buttons
- Focus rings on interactive elements
- Sufficient color contrast (WCAG AA)
- Keyboard-navigable forms

## Key UX Patterns
- **Property Cards**: Hover reveals wishlist/compare actions
- **Lead Pipeline**: Color-coded status badges with one-click updates
- **Filters**: Slide-over on mobile, sticky sidebar on desktop
- **Notifications**: Unread indicator with mark-all-read
- **Empty States**: Clear CTAs when no data exists
