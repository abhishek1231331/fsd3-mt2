# Campus Lost and Found Portal (`fsd3-mt2`)

A full-stack MERN (MongoDB, Express, React, Node.js) web application for reporting, browsing, searching, and managing lost and found items on campus.

## Live Deployment

- **Frontend (Render Static Site)**: https://fsd3-mt2-frontend-2qjq.onrender.com
- **Backend API (Render Web Service)**: https://fsd3-mt2-8hyc.onrender.com
- **GitHub Repository**: https://github.com/abhishek1231331/fsd3-mt2

## Features

- **Dashboard**: Live summary of `totalReports`, `lostItems`, `foundItems`, `openReports`, and `returnedItems`, plus Lost vs. Found split and return rate indicators.
- **Report Item**: Validated form (client-side and server-side) for submitting Lost or Found reports with student contact info. All new reports are automatically assigned status `Open`.
- **Browse Items**: View all submitted reports, search by item name, and filter by report type (`Lost` | `Found`) and category (`Electronics`, `ID Card`, `Books`, `Bags`, `Accessories`, `Other`).
- **Item Details**: View every field of a report, update status to `Claimed` or `Returned` (or reopen), edit report details, and delete reports with a confirmation dialog.
- **Persistent Footer**: Displays `Abhishek Kumar | 2500320100046` on every page.

## Tech Stack

- **Frontend**: React 18 (Vite), React Router v6, Fetch API, custom responsive CSS
- **Backend**: Node.js, Express 4, CORS, dotenv
- **Database**: MongoDB Atlas with Mongoose 8 (`CampusLostFoundDB`, collection `items`)

## Project Structure

```text
fsd3-mt2/
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ItemForm.jsx
│   │   │   ├── ItemList.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ReportItem.jsx
│   │   │   ├── BrowseItems.jsx
│   │   │   └── ItemDetails.jsx
│   │   ├── services/
│   │   │   ├── item.service.js
│   │   │   └── dashboard.service.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── Item.js
│   ├── controllers/
│   │   ├── item.controller.js
│   │   └── dashboard.controller.js
│   ├── routes/
│   │   ├── item.routes.js
│   │   └── dashboard.routes.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

## Database Schema (`CampusLostFoundDB.items`)

All fields are required and validated with Mongoose (`timestamps: true`):

| Field | Type | Rules |
| --- | --- | --- |
| `itemName` | String | Required, trimmed, max 120 chars |
| `description` | String | Required, trimmed, max 1000 chars |
| `reportType` | String | Required, enum: `Lost`, `Found` |
| `category` | String | Required, enum: `Electronics`, `ID Card`, `Books`, `Bags`, `Accessories`, `Other` |
| `location` | String | Required, trimmed, max 200 chars |
| `reportDate` | Date | Required |
| `studentName` | String | Required, trimmed, max 120 chars |
| `rollNumber` | String | Required, trimmed, max 50 chars |
| `contactEmail` | String | Required, valid email format, lowercased |
| `status` | String | Required, enum: `Open`, `Claimed`, `Returned`, default: `Open` |

## REST API Endpoints

| Method | Endpoint | Description | Status Codes |
| --- | --- | --- | --- |
| `POST` | `/api/items` | Create a new report (status forced to `Open`) | `201`, `400`, `500` |
| `GET` | `/api/items` | List all reports. Query params: `search`, `reportType`, `category` | `200`, `500` |
| `GET` | `/api/items/:id` | Get a single report by ID | `200`, `400`, `404`, `500` |
| `PUT` | `/api/items/:id` | Update report details or status (`runValidators: true`) | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/items/:id` | Delete a report by ID | `200`, `400`, `404`, `500` |
| `GET` | `/api/dashboard` | Get `{ totalReports, lostItems, foundItems, openReports, returnedItems }` | `200`, `500` |
| `GET` | `/api/health` | Health check endpoint | `200` |

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/CampusLostFoundDB?retryWrites=true&w=majority
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000
```

> Note: Never commit `.env` files. Only `.env.example` templates are tracked in Git.

## Running Locally

### 1. Start the Backend

```bash
cd backend
npm install
# Create backend/.env from backend/.env.example and add your MONGODB_URI
npm start
```

Backend runs on `http://localhost:5000`.

### 2. Start the Frontend

```bash
cd frontend
npm install
# Create frontend/.env from frontend/.env.example
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Deployment on Render

### Step 1: Deploy Backend as a Web Service

1. Log in to [Render](https://render.com) and click **New +** -> **Web Service**.
2. Connect your GitHub repository (`fsd3-mt2`).
3. Configure the service:
   - **Name**: `campus-lost-found-api`
   - **Root Directory**: `backend`
   - **Environment / Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add Environment Variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `CLIENT_URL`: Your Render frontend URL (add after Step 2; for now you can put `http://localhost:5173`)
   - `PORT`: Leave unset (Render injects `PORT` automatically) or set to `10000`
5. Ensure MongoDB Atlas **Network Access** allows Render (add `0.0.0.0/0` in Atlas IP Access List for testing/Render free tier).
6. Click **Create Web Service** and copy the deployed URL (e.g. `https://campus-lost-found-api.onrender.com`).

### Step 2: Deploy Frontend as a Static Site

1. On Render, click **New +** -> **Static Site**.
2. Connect the same GitHub repository (`fsd3-mt2`).
3. Configure the site:
   - **Name**: `campus-lost-found-portal`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. Add Environment Variable:
   - `VITE_API_URL`: Your deployed backend URL from Step 1 (e.g. `https://campus-lost-found-api.onrender.com`, no trailing slash)
5. Click **Create Static Site**.

### Step 3: Add SPA Rewrite Rule (Required for Refresh on Nested Routes)

1. Open your Static Site in Render.
2. Go to **Redirects/Rewrites** in the left sidebar.
3. Click **Add Rule**:
   - **Source**: `/*`
   - **Destination**: `/index.html`
   - **Action**: `Rewrite`
4. Save changes. Now refreshing `/browse`, `/report`, or `/items/:id` works without a 404 error.

### Step 4: Update Backend CORS `CLIENT_URL`

1. Copy your deployed frontend URL (e.g. `https://campus-lost-found-portal.onrender.com`).
2. Open your Backend Web Service -> **Environment**.
3. Update `CLIENT_URL` to your exact frontend URL (no trailing slash).
4. Save changes (Render automatically redeploys).
