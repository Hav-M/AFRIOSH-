# Afriosh production (Yegara cPanel — afriosh.com)

## Layout
- **Frontend (static):** `public_html/` — Vite `Frontend/dist`
- **Backend (Node):** `/home/afriosby/repositories/afriosh/Backend` — cPanel “Setup Node.js App”
- **Git:** `/home/afriosby/repositories/afriosh`

## Frontend build (local)
```bash
cd Frontend
npm ci
npm run build
# Upload dist/* + public assets → public_html
# Copy deploy/public_html.htaccess → public_html/.htaccess
```

## Backend env on server (`Backend/.env`)
```
NODE_ENV=production
PORT=5000
TRUST_PROXY=1
APP_URL=https://afriosh.com
CORS_ORIGINS=https://afriosh.com,https://www.afriosh.com

DB_HOST=localhost
DB_PORT=3306
DB_USER=<cpanel_mysql_user>
DB_PASSWORD=<strong_password>
DB_NAME=<cpanel_mysql_db>
DATABASE_URL=mysql://...

JWT_SECRET=<48+ char random>
GMAIL_USER=info@afriosh.com
GMAIL_APP_PASSWORD=<google app password>
MAIL_FROM_NAME=Afriosh
```

## Server commands (cPanel Terminal)
```bash
cd ~/repositories/afriosh/Backend
npm ci --omit=dev
npx prisma generate
npx prisma migrate deploy
```

Then in **Setup Node.js App**: root `repositories/afriosh/Backend`, startup `src/server.js`, Node 20+.

## Security
- Deploy only from a **clean** machine (post-PolinRider).
- Rotate cPanel password after malware incident.