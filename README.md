# FieldSync — Field Activity Tracker & Distance Reimbursement

A web application built for field sales associates to log working days with location tracking, and for branch heads to review team activity and export monthly per-associate road distance data for fuel reimbursement.

- **Deployed Application**: `https://field-sync-six.vercel.app` *(or your Vercel deployment URL)*
- **Repository**: Public GitHub repository with clean commit history.

---

## 1. Test Credentials

| Role | Email | Password | Scope / Permissions |
| :--- | :--- | :--- | :--- |
| **Branch Head** | `priya@fieldsync.test` | `Password123!` | Manages branch associates, views team feed, daily distances, and exports monthly reimbursement CSV. |
| **Sales Associate 1** | `asha@fieldsync.test` | `Password123!` | Field associate (Asha Reddy). Can start day, log meetings, end day, view own history. |
| **Sales Associate 2** | `ravi@fieldsync.test` | `Password123!` | Field associate (Ravi Kumar). Includes pre-seeded low-accuracy GPS fix for edge-case demo. |
| **Sales Associate 3** | `meena@fieldsync.test` | `Password123!` | Field associate (Meena Joshi). Standard associate history. |

---

## 2. Setup & Run Instructions

### Prerequisites
- **Node.js**: v20+
- **Database**: MongoDB instance (local `mongodb://localhost:27017` or MongoDB Atlas cluster URI)

### Local Setup & Execution

1. **Clone & Install Dependencies**:
   ```bash
   git clone <repository-url>
   cd FieldSync
   npm install
   ```

2. **Environment Configuration**:
   Create a `.env.local` file in the project root (see `.env.example`):
   ```env
   MONGODB_URI=mongodb://localhost:27017
   JWT_SECRET=4a2b9f3c7e8d1a5b6c9f3e2d8a7b4c1e9f2a5b8c3d6e1a4b7c0e9f2a5b8c3d6e
   SEED_PASSWORD=Password123!
   ```

3. **Seed Database Data**:
   Populates branch head, 3 associates, 6 Hyderabad client leads, and ~2 weeks of realistic July 2026 historical activity:
   ```bash
   npm run seed
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

5. **Run Automated Test Suite**:
   Executes 32 Vitest unit tests covering Haversine distance, OSRM provider fallback, polyline decoding, timeline ordering, IST date bucketing, and Zod schema boundaries:
   ```bash
   npm run test
   ```

---

## 3. Data Model & Architecture

Built with Next.js 15 (App Router), React 19, TypeScript strict mode, and native `mongodb` driver (typed collections, no ODM overhead for clean interview explicability).

```
   ┌───────────────┐           ┌───────────────┐
   │     User      │           │     Lead      │
   ├───────────────┤           ├───────────────┤
   │ _id           │           │ _id           │
   │ name, email   │           │ name, contact │
   │ role, hash    │           │ location      │
   │ branchHeadId  │           └───────────────┘
   └───────┬───────┘                   ▲
           │ 1                         │
           ▼ N                         │
   ┌───────────────┐           ┌───────┴───────┐
   │  DaySession   │ 1       N │   Activity    │
   ├───────────────┤───────────┼───────────────┤
   │ _id, userId   │           │ _id           │
   │ status        │           │ daySessionId  │
   │ autoClosed    │           │ leadId, notes │
   │ segments[]    │           │ location      │
   │ totalKm       │           │ loggedAt      │
   └───────────────┘           └───────────────┘
```

- **`users`**: User records with bcrypt hashed passwords, role (`associate` | `branch_head`), and branch hierarchy references.
- **`leads`**: Client sites with name, contact number, and latitude/longitude coordinates.
- **`daySessions`**: Event-bounded workday tracking. Segments and total road distance are calculated **at write time** as meetings or day endings are recorded.
  - **DB Race Prevention**: Contains a **partial unique index** on `{ userId: 1 }` where `status: 'open'`, guaranteeing at the database level that an associate can never hold two concurrent open days under double-click or network race conditions.
- **`activities`**: Meeting logs attached to a `daySession` with notes and captured location.

---

## 4. Distance Engine & Road Routing

- **Swappable Provider Architecture**: Implements a clean `DistanceProvider` interface:
  - **OSRM (Primary)**: Queries the public Open Source Routing Machine API (`router.project-osrm.org`) with a 5-second timeout, obtaining real driving distance and encoded polyline route geometries.
  - **Haversine (Fallback)**: Pure mathematical great-circle distance fallback used if OSRM is unreachable or times out.
- **Under-Reporting Disclosure**: Segments computed via Haversine are explicitly tagged with `provider: "haversine"` in MongoDB and badged in the UI/README as straight-line distance, disclosing that road distance is under-reported.
- **GPS Jitter Filter**: Consecutive location points closer than 10 meters short-circuit to 0 km to prevent stationary GPS drift from inflating mileage.
- **Full Precision Storage**: High-precision floating point numbers are stored in the database; distance values are rounded to 2 decimal places (`X.XX km`) only at the presentation layer (UI displays & CSV export).

---

## 5. Authentication & Security (RBAC)

- **JWT Cookie Auth**: Signed HS256 tokens (`jose` library) carrying `{ sub: userId, role }`, set in `httpOnly`, `SameSite=Lax`, `Secure` cookies with 7-day expiration.
- **API-Level Enforcement**: Every API route handler explicitly checks role authorization (`requireRole('associate')` or `requireRole('branch_head')`). Middleware handles client-side UX redirects only.
- **Data Isolation**:
  - Associates cannot view foreign associate data (`userId` is derived strictly from the verified JWT payload, ignoring request parameters).
  - Branch heads are strictly scoped to associates reporting to their `branchHeadId`.

---

## 6. Edge Cases Handled

| Edge Case | Handling & Architecture |
| :--- | :--- |
| **Location Permission Denied / No Fix** | Displays a clear, blocking UI banner with browser settings instructions. Prevents logging actions without valid coordinates. |
| **Double Tapping "Start Day"** | Defeated via MongoDB partial unique index on `{ userId: 1, status: 'open' }`, returning HTTP `409 OPEN_DAY_EXISTS`. |
| **Ending Day Never Started / Activity After End** | Checked at service layer, returning HTTP `409 NO_OPEN_DAY`. |
| **Unended / Forgotten Day** | Days open $> 16\text{ h}$ are flagged as stale. The associate is prompted to auto-close the previous day at its last recorded location before opening a new day. |
| **Poor Location Accuracy** | Location fixes with accuracy $> 100\text{ m}$ trigger a warning prompt asking the user to retry or proceed. Accuracy radius is stored and displayed (`±X m`). |
| **Days Spanning Midnight or Timezones** | Workday sessions are event-bounded (Start to End), keeping overnight shifts intact. Monthly reimbursement aggregation buckets sessions by IST (`Asia/Kolkata`) calendar date. |

---

## 7. Business Assumptions

1. **Timezone**: All monthly aggregation and day filtering use Indian Standard Time (IST, `Asia/Kolkata`, UTC+05:30).
2. **Pre-Seeded Leads**: Field associates visit leads already existing in the system.
3. **Auto-Closed Days**: Close at the last recorded activity point; missing final travel leg is disclosed.
4. **Days Worked Calculation**: Monthly reimbursement export counts **distinct IST calendar days worked** per associate (closing and reopening a day on the same date counts as 1 day worked).

---

## 8. Discussion: Continuous Route Tracking in Web Browsers

### Limitations of Browser-Based Continuous Tracking
1. **Background Tab Throttling & OS Suspension**: Mobile operating systems (iOS Safari & Android Chrome) aggressively throttle JavaScript timers and suspend background browser tabs when screen turns off or the user switches apps to conserve battery.
2. **`navigator.geolocation.watchPosition` Limits**: Watch streams are terminated or paused by the OS as soon as the browser loses active foreground focus.
3. **Service Worker Restrictions**: Web Service Workers cannot hold high-accuracy continuous GPS locks or run persistent background loops on mobile OSs.

### Production Solution Architecture
1. **Native/Hybrid Container**: Wrap the frontend in a native shell (Capacitor or React Native) with background location permissions (`ACCESS_BACKGROUND_LOCATION` on Android, `Always Allow` on iOS).
2. **Local Store-and-Forward Queue**: Collect periodic GPS fixes into an offline SQLite/IndexedDB queue while traveling through low-connectivity zones.
3. **Server-Side Map Matching**: Periodically sync raw GPS traces to the server and pass them through a Map Matching service (e.g., OSRM Match API or Valhalla) to snap noisy points to actual road geometry and calculate precise driving distance.

---

## 9. What I Would Improve With More Time

1. **PWA & Offline Draft Queue**: Implement a Service Worker with background sync so field sales associates can log meetings completely offline, queuing activities until internet connectivity is restored.
2. **Session Revocation & Refresh Tokens**: Implement short-lived access tokens paired with rotating refresh tokens stored in Redis for instant session revocation.
3. **Integration & E2E Testing**: Add `mongodb-memory-server` integration tests for API handlers and Playwright end-to-end tests for associate/branch-head workflows.
4. **Admin Lead & User Management UI**: Build management screens for branch heads to add new leads, assign sales associates, and edit client coordinates.
5. **Map Matching Engine**: Replace point-to-point routing with full OSRM Map Matching for continuous trace processing.
