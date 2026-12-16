# Deploy on Dokploy

Create one Docker Compose service from this repository, branch main, Compose path `./compose.dokploy.yaml`.

This configuration builds frontend, backend and the PostgreSQL initialization image, runs PostgREST and initializes the administrator. It publishes no host ports. Database initialization files are included in the database image so deployment does not depend on source bind mounts. Local development continues to use `compose.yaml`.

In Dokploy Environment set:

```dotenv
POSTGRES_PASSWORD=YOUR_RANDOM_PASSWORD
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
ADMIN_PASSWORD=YOUR_STRONG_ADMIN_PASSWORD
ALLOWED_ORIGINS=https://YOUR_DOMAIN
GHN_TOKEN=YOUR_GHN_TOKEN
GHN_SHOP_ID=YOUR_GHN_SHOP_ID
GHN_ENV=production
```

Use URL-safe random database passwords (for example hexadecimal): the password is also included in internal PostgreSQL connection URLs. Never commit actual secrets. The public origin must exactly match the domain, with https and without a trailing slash. Multiple origins can be comma separated.

Add the domain in Dokploy: service `frontend`, container port `80`, HTTPS enabled. Deploy/redeploy after domain changes. No separate public backend domain or frontend API environment variable is needed; Nginx proxies same-origin API/upload requests internally.

Keep named volumes `database_data` and `upload_data`. Configure backups of both; never enable volume deletion on redeploy. A new deployment starts with a new database and sample products, not local customer/order data. Init SQL runs only when the database volume is empty; subsequent schema changes require reviewed migrations. Bootstrap creates admin only if absent and does not reset an existing password.

After deployment check backend/database health, sign-in, registration, menu, upload, order placement and GHN quotes. Transfer confirmation remains manual; GHN preview does not book a shipment.

Current validation is local Docker Compose syntax and existing build/backend tests; this configuration has not yet been run on your Dokploy server.

### API connection refused / 502

The frontend connects to the backend using the private network alias `leaxie-cafe-api`, rather than the generic name `backend` that may collide with another application on Dokploy's shared network. Nginx refreshes this alias through Docker DNS every 10 seconds, and Compose waits for backend health before starting the frontend. Keep the default Compose network for both services. After pulling this change, redeploy the Compose stack so the backend receives its alias and the frontend image receives the new Nginx configuration. A reload alone cannot install this change.

To diagnose from the frontend terminal, run `wget -S -O - http://leaxie-cafe-api:5000/api/v1/products`. In the backend terminal, `hostname -i` shows its IPs and `node -e "fetch('http://127.0.0.1:5000/api/v1/products').then(r=>console.log(r.status)).catch(e=>console.error(e.message))"` tests the local API.

References: https://docs.dokploy.com/docs/core/docker-compose and https://docs.dokploy.com/docs/core/docker-compose/domains
