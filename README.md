# carQconnect Landing Website & Registration Backend

A production-ready landing page and registration backend for **carQconnect**, built with plain HTML/CSS/JS, Node.js, Express, SQLite (`better-sqlite3`), `qrcode`, and `exceljs`.

## Project Structure

```
├── server.js          # Express server, SQLite setup, API routes, Excel export
├── package.json       # Dependencies and start scripts
├── .env.example       # Environment variable template
├── data/              # SQLite database directory (created automatically)
│   └── carq.db
└── public/            # Static frontend files
    ├── index.html     # Landing page & registration form
    ├── styles.css     # Mobile-first responsive styles
    ├── app.js         # Form validation, QR copy, modal & mobile menu
    ├── admin.html     # Protected admin dashboard
    └── admin.js       # Admin table & search logic
```

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Update the values in `.env`:
   - `PORT`: Port to run the server on (default `3000`).
   - `BASE_URL`: The public URL of your website (e.g. `http://localhost:3000` locally, or `https://your-app.onrender.com` in production). The QR code encodes this URL.
   - `ADMIN_PASSWORD`: A strong password for `/admin` and `/api/admin/export.xlsx`.

3. Start the server:
   ```bash
   npm start
   ```
   Open `http://localhost:3000` in your browser.

## Deploy on Render or Railway

1. Push this repository to GitHub.
2. Create a new **Web Service** on Render or Railway.
3. Set the **Build Command** to `npm install` and **Start Command** to `npm start`.
4. Add the environment variables (`PORT`, `BASE_URL`, `ADMIN_PASSWORD`).
5. **Important — Persistent Disk:** Attach a persistent disk/volume mounted to `/app/data` (or the `data/` folder in your app directory) so `data/carq.db` is not lost when the container restarts or redeploys.

## Admin & Excel Export

1. Open `/admin` in your browser (e.g. `https://your-domain.com/admin`).
2. When prompted for HTTP Basic Auth, enter any username (e.g. `admin`) and your `ADMIN_PASSWORD`.
3. View the total count, search registrations, and click **Download Excel** to download `carqconnect-registrations.xlsx`.
