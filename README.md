# iCOUNTER Survey Builder

A **Dynamic Survey Builder & Analytics Dashboard** application built with Angular 16, featuring JWT authentication, reactive forms with custom validators, Signals-based state management, D3.js charting, and a responsive dark UI.

---

## 🚀 Quick Start
```bash

npm run build
npm run start
npm run api
```

### Prerequisites

- Node.js 16+ (v16.20.2 tested)
- npm 8+
- Angular CLI (`npm install -g @angular/cli@16`)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd assignment

# Install dependencies
npm install
```

### Running the Application

```bash
# Terminal 1: Start the mock API server
npm run api

# Terminal 2: Start the Angular dev server
npm start
```

Navigate to `http://localhost:4200`

### Demo Credentials

| Role  | Email               | Password  | Access                                    |
|-------|---------------------|-----------|-------------------------------------------|
| Admin | admin@example.com   | admin123  | Full CRUD, Dashboard, Analytics           |
| User  | user@example.com    | user123   | View surveys, Submit responses            |

### Build for Production

```bash
npm run build
```

### Run Tests

```bash
npm test
```

---

## 📐 Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Angular Application                    │
├─────────────────────────────────────────────────────────┤
│  App Shell (ResponsiveNav + RouterOutlet)                │
├──────────┬──────────────────┬───────────────────────────┤
│  Auth    │  Survey Builder  │  Dashboard                │
│  Module  │  Module          │  Module                   │
│  (Lazy)  │  (Lazy)          │  (Lazy)                   │
├──────────┴──────────────────┴───────────────────────────┤
│  Core Layer                                              │
│  ├── Signal Stores (AuthStore, SurveyStore)             │
│  ├── Services (AuthService, SurveyService, Logging)     │
│  ├── Guards (authGuard, roleGuard)                      │
│  └── Interceptors (authInterceptor)                     │
├─────────────────────────────────────────────────────────┤
│  Shared Layer                                            │
│  ├── Components (Spinner, Error, ConfirmDialog, Nav)    │
│  ├── Validators (textField, minOptions, duplicates)     │
│  ├── Pipes (truncate)                                   │
│  └── Models (Survey, User, ApiResponse interfaces)      │
├─────────────────────────────────────────────────────────┤
│  JSON Server (Mock REST API on port 3000)               │
└─────────────────────────────────────────────────────────┘
```

### Project Structure

```
src/app/
├── core/                    # Singleton services, guards, stores
│   ├── guards/             # Route guards (auth, role)
│   ├── interceptors/       # HTTP interceptor (JWT, retry)
│   ├── services/           # AuthService, SurveyService, LoggingService
│   └── store/              # Signal-based stores (AuthStore, SurveyStore)
├── shared/                  # Reusable components, validators, pipes
│   ├── components/         # LoadingSpinner, ErrorMessage, ConfirmDialog, ResponsiveNav
│   ├── models/             # TypeScript interfaces (Survey, User, ApiResponse)
│   ├── pipes/              # TruncatePipe
│   └── validators/         # Custom form validators
├── features/                # Feature modules (lazy-loaded)
│   ├── auth/               # Login, Unauthorized pages
│   ├── survey-builder/     # Survey CRUD (list, form, detail)
│   └── dashboard/          # Analytics with D3.js charts
└── environments/            # Environment configs
```

### Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Standalone components | Aligns with Angular's modern API, no NgModule overhead |
| Signals-based stores | Lightweight, predictable state without NgRx complexity |
| Functional guards/interceptors | Angular's recommended approach for v16+ |
| D3.js for charts | Full control over chart rendering, responsive resize |
| JSON Server mock API | Zero-config REST API for rapid prototyping |
| OnPush change detection | Performance optimization for presentational components |
| takeUntilDestroyed | Automatic subscription cleanup, prevents memory leaks |

---

## 🔐 Authentication Flow

1. User submits credentials → GET `/login?email=...` against JSON Server
2. Token stored in `sessionStorage` (never localStorage)
3. `APP_INITIALIZER` hydrates auth state on app reload
4. HTTP Interceptor attaches Bearer token to API requests
5. On 401/403 → clears auth state, redirects to login
6. Route guards protect admin-only routes

---

## 🧪 Testing

### Unit Tests
- Custom form validators (17 test cases)
- HTTP Interceptor (14 test cases)
- Login Component (12 test cases)
- Signal Store (35 test cases)

### Test Frameworks
- Jasmine + Karma (Angular CLI default)
- fast-check (property-based testing library included)

---

## 📋 Features Checklist

- [x] Modular architecture with lazy-loaded modules
- [x] JWT-based authentication (mock)
- [x] Route guards with role-based access (Admin/User)
- [x] Global HTTP interceptor (retry logic, error handling)
- [x] Reactive forms with FormArray
- [x] Custom cross-field validators
- [x] Component communication (@Input, @Output, Signals)
- [x] Angular Signals for state management
- [x] D3.js charts (bar + pie) with tooltips
- [x] Lazy loading with proper route configuration
- [x] Mock API integration (JSON Server)
- [x] Strong TypeScript typing (strict mode)
- [x] Unit tests for validators, interceptor, components
- [x] Responsive UI (mobile-friendly, 44px touch targets)
- [x] Signals-based store with action traceability

---

## ⚙️ Technical Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| Angular | 16.2 | Frontend framework |
| TypeScript | 5.1 | Type-safe development |
| D3.js | 7.x | Data visualization |
| RxJS | 7.8 | Reactive programming |
| JSON Server | 0.17.4 | Mock REST API |
| Jasmine/Karma | - | Unit testing |
| SCSS | - | Styling |

---

## 🎨 UI Theme

The application uses a custom dark theme inspired by iCOUNTER's cybersecurity brand:
- Primary background: `#0a0a1a`
- Card backgrounds: `#1a1a2e`
- Accent color: `#0ea5e9` (electric cyan)
- Typography: Inter (Google Fonts)

---

## 📝 Assumptions

See [docs/ASSUMPTIONS.md](./docs/ASSUMPTIONS.md) for detailed assumptions.
