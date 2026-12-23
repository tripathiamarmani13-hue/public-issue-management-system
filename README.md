# Public Issue Management System (CivicSense)

A clean, modern, beginner-friendly civic-tech web application built as an **MCA academic project**. Citizens can report public issues (roads, garbage, water supply, electricity, drainage, street lights, public safety) with photograph evidence and GPS location, while administrators verify complaints, update a 6-stage tracking timeline, and configure Authority & MLA constituency routing rules.

> **Academic Demo Notice:** This project runs 100% locally with **no external database**, **no paid APIs**, and **no unofficial government integrations**. Aadhaar OTP verification is strictly simulated in demo mode, and Authority / MLA Office notifications are saved as simulated local audit records in `data/notifications.json`.

---

## 1. Technology Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | HTML5, CSS3 (custom design system, animations, responsive grids), Vanilla JavaScript |
| **Backend** | Node.js, Express.js |
| **Authentication** | `express-session` (HttpOnly cookies) + Node.js built-in `crypto.scrypt` password hashing |
| **File Storage** | Local JSON files (`/data/*.json`) via `utils/fileStore.js` |
| **Photo Uploads** | `multer` storing JPG/PNG/WebP images in `/uploads/complaints/` & `/uploads/resolutions/` |

---

## 2. Design System

- **Background:** Warm off-white (`#F7F8F5`)
- **Primary Color:** Dark forest green (`#234C3D`)
- **Secondary Color:** Soft sage green (`#84A594` / `#DCE8E0`)
- **Typography:** `Inter` (with clean system font fallback)
- **Visual Polish:** Rounded 14–18px cards, soft layered shadows, subtle 3D hover lift, smooth micro-transitions, fully responsive layout for mobile, tablet, and desktop.

---

## 3. Folder Structure

```text
public-issue-management/
├── public/                     # Static frontend pages & assets
│   ├── index.html              # Civic-tech landing page with live stats & preview
│   ├── login.html              # Citizen DEMO Aadhaar OTP login page
│   ├── admin-login.html        # Administrator login page
│   ├── dashboard.html          # Citizen dashboard, My Complaints & Profile
│   ├── submit-complaint.html   # 5-step multi-step complaint submission wizard
│   ├── public-complaints.html  # Privacy-safe Public Complaints directory
│   ├── complaint-details.html  # Full 6-stage timeline, evidence & routing view
│   ├── admin-dashboard.html    # Admin console (CRUD, routing, logs, users, stats)
│   ├── css/
│   │   ├── style.css           # Core theme, hero, navbar, cards, forms, auth
│   │   └── dashboard.css       # Sidebar, KPI cards, stepper, timeline, tables, modals
│   ├── js/
│   │   ├── common.js           # API helper, toasts, escaping, icons, auth guards
│   │   └── *.js                # Page-specific vanilla JavaScript modules
│   └── assets/
│       └── favicon.svg
│
├── routes/
│   ├── auth.js                 # Demo OTP login, admin login, profile, logout
│   ├── public.js               # Anonymized landing page stats & preview
│   ├── complaints.js           # Submit, my complaints, public directory, details
│   └── admin.js                # Complaint mgmt, authority CRUD, logs, users, charts
│
├── middleware/
│   ├── auth.js                 # Security headers & role-based access control
│   └── upload.js               # Safe multer config (JPG/PNG/WebP only, 5 MB max)
│
├── utils/
│   ├── fileStore.js            # Safe atomic-style JSON file read/write helper
│   ├── security.js             # scrypt hashing, Aadhaar masking, OTP & ID helpers
│   ├── routing.js              # Authority + MLA matching & notification record writer
│   └── seed.js                 # Auto-seeds realistic demo data & sample graphics
│
├── data/                       # Created & seeded automatically on first start
│   ├── admins.json
│   ├── authorities.json
│   ├── complaints.json
│   ├── notifications.json
│   └── users.json
│
├── uploads/
│   ├── complaints/             # Citizen-uploaded complaint photos
│   └── resolutions/            # Admin-uploaded resolution proof photos
│
├── server.js                   # Express app entry point
├── package.json
└── README.md
```

---

## 4. Installation & Running Locally

1. **Install Node.js** (v18+ recommended; tested on Node v24).
2. **Install dependencies:**
   ```bash
   npm install
   ```
   *(On Windows PowerShell if script execution policy blocks `npm.ps1`, run `npm.cmd install`.)*
3. **Start the server:**
   ```bash
   npm start
   ```
   Or for auto-reload during development:
   ```bash
   npm run dev
   ```
4. **Open in browser:**
   ```text
   http://localhost:3000
   ```

The server automatically creates and seeds the `/data/*.json` files and sample preview cards on the first startup.

---

## 5. Demo Login Credentials

### Citizen Login (DEMO Aadhaar OTP)
Visit `http://localhost:3000/login.html`. Use one of the quick-fill demo pills or enter **any fake 12-digit number** (never enter a real Aadhaar number):

| Demo User | Fake 12-Digit Input | Stored Masked Value |
|-----------|---------------------|---------------------|
| Aarav Sharma | `9999 0000 4567` | `XXXX-XXXX-4567` |
| Priya Verma | `9999 0000 8912` | `XXXX-XXXX-8912` |
| *Any New User* | e.g. `9999 1111 2222` + Full Name | `XXXX-XXXX-2222` |

After clicking **Generate Demo OTP**, the simulated 6-digit OTP appears directly on screen for easy testing and viva demonstration.

### Administrator Login
Visit `http://localhost:3000/admin-login.html`:
- **Email:** `admin@civicsense.local`
- **Password:** `Admin@123`

---

## 6. Key Modules & Viva Explanation Guide

1. **Security & Privacy Design (`utils/security.js`, `middleware/auth.js`)**
   - **Never stores full Aadhaar numbers:** Incoming 12-digit demo inputs are immediately converted to a masked display string (`XXXX-XXXX-1234`) and a one-way HMAC-SHA256 lookup digest (`aadhaarHash`) before reaching disk.
   - **Password Hashing:** Uses Node's built-in `crypto.scryptSync` with a unique 16-byte random salt per password and `crypto.timingSafeEqual` during verification.
   - **Safe Uploads:** Multer restricts user uploads strictly to `image/jpeg`, `image/png`, and `image/webp` up to 5 MB with randomized filenames. (User-uploaded SVGs are blocked to prevent XSS.)
   - **XSS Prevention:** All dynamic content is escaped via `CivicApp.escapeHtml()` before rendering.
   - **Public Privacy Rule:** `/api/complaints/public` strips `userId`, `citizenName`, `maskedAadhaar`, emails, and phone numbers.

2. **5-Step Complaint Submission Wizard (`submit-complaint.html` + `js/submit-complaint.js`)**
   - Step 1: Category card picker, title, priority, description.
   - Step 2: Camera capture (`capture="environment"`), file upload, drag-and-drop, preview, replace/remove.
   - Step 3: Browser Geolocation API with graceful permission-denial fallback, optional OpenStreetMap Nominatim reverse geocoding, and full manual editing.
   - Step 4: Identity confirmation with masked demo Aadhaar & session OTP status.
   - Step 5: Complete preview + live Authority & MLA routing match preview -> generates unique ID `PIS-YYYY-XXXX`.

3. **Authority & MLA Routing (`utils/routing.js`)**
   - Matches complaint locality + category against `data/authorities.json` using a 5-level fallback priority.
   - Writes **two simulated notification records** to `data/notifications.json`: one for the responsible **Authority**, and one copy for the **MLA Constituency Office** (`deliveryStatus: "RECORDED_DEMO"`, `isSimulated: true`).
   - Admins can add, edit, or delete mappings directly from the Admin Dashboard.

4. **6-Stage Tracking Timeline (`complaint-details.html`)**
   - Tracks: `Submitted` → `Verification Pending` → `Verified` → `Forwarded to Authority` → `In Progress` → `Resolved` (plus `Rejected` branch if rejected by admin).
   - Displays admin remarks, resolution description, resolution photograph, coordinates, and simulated routing record IDs.

---

## 7. Future Production Integration Notes

- **Identity Verification:** Replace `/api/auth/request-otp` and `/api/auth/verify-otp` in `routes/auth.js` with an authorized e-KYC / SMS OTP provider.
- **Email / API Dispatch:** Extend `createRoutingNotifications()` in `utils/routing.js` with SMTP (`nodemailer`) or official government grievance API webhooks.
- **Persistent Database:** Swap `utils/fileStore.js` with PostgreSQL/MySQL/SQLite if scaling beyond a single local server.

---

## 8. Deployment Notes

You can deploy this Node.js + Express app to platforms such as **Render**, **Railway**, or **Fly.io** (note: local JSON/file uploads require a persistent disk volume on cloud hosts so data isn't reset on restarts). Set environment variables:
- `PORT` (provided automatically by the host)
- `SESSION_SECRET` (strong random secret string)
- `COOKIE_SECURE=true` (when served over HTTPS)
