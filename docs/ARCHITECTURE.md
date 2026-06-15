# Architecture Documentation

## Overview

This application follows a clean, layered architecture with clear separation of concerns:

### Layer 1: Core (Singleton Services)
- **AuthStore** — Manages authentication state (token, user, role) via Angular Signals
- **SurveyStore** — Manages survey CRUD state with computed derived values
- **AuthService** — Handles login/logout, token lifecycle, session hydration
- **SurveyService** — HTTP client for survey CRUD and response fetching
- **LoggingService** — Centralized error logging with bounded signal-based log
- **HTTP Interceptor** — Token attachment, error handling, retry logic

### Layer 2: Shared (Reusable Components)
- **LoadingSpinnerComponent** — Accessible spinner with custom message
- **ErrorMessageComponent** — Error display with optional retry action
- **ConfirmDialogComponent** — Modal dialog with focus trap
- **ResponsiveNavComponent** — Collapsible navigation with role-based items
- **TruncatePipe** — Text truncation utility
- **Custom Validators** — Cross-field form validation logic

### Layer 3: Features (Lazy-Loaded)
- **Auth** — Login page, Unauthorized page
- **Survey Builder** — Survey list, create/edit form, detail/response page
- **Dashboard** — Analytics with D3.js bar/pie charts, response table

## State Management

```
AuthStore (Signal-based)
├── token: string | null
├── user: User | null
├── isAuthenticated: boolean (computed)
├── userRole: UserRole | null (computed)
└── loginError: string | null

SurveyStore (Signal-based)
├── surveys: Survey[]
├── currentSurvey: Survey | null
├── loading: boolean
├── error: ApiError | null
├── totalQuestions: number (computed)
├── validQuestions: number (computed)
└── actionLog: StateLogEntry[] (bounded at 50)
```

## Routing

| Path | Component | Guard | Lazy |
|------|-----------|-------|------|
| `/login` | LoginComponent | None | Yes |
| `/unauthorized` | UnauthorizedComponent | None | Yes |
| `/surveys` | SurveyListComponent | authGuard | Yes |
| `/surveys/new` | SurveyFormComponent | authGuard + roleGuard(admin) | Yes |
| `/surveys/:id` | SurveyDetailComponent | authGuard | Yes |
| `/surveys/:id/edit` | SurveyFormComponent | authGuard + roleGuard(admin) | Yes |
| `/dashboard` | DashboardComponent | authGuard + roleGuard(admin) | Yes |

## HTTP Interceptor Logic

```
Request → Attach Bearer Token (if URL matches API base)
         ↓
Response → Success → Pass through
         ↓
Error → 401/403 → Clear auth → Redirect to /login (NO retry)
      → 500/Network → Retry once after 1000ms → If fails → Propagate error
      → Other 4xx → Propagate error
      → All errors → Log to LoggingService
```

## Component Communication Patterns

| Pattern | Example | Mechanism |
|----------------------------------------------
| Parent → Child | Dashboard → BarChart | @Input() data binding |
| Child → Parent | QuestionField → SurveyForm | @Output() EventEmitter |
| Cross-Component | Nav ↔ AuthStore | Injected Signal store |
| Service-based | Any component → SurveyStore | Shared injectable signals |
