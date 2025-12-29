# WhatsApp Production Deployment Guide

This application currently runs in **MOCK MODE** for v0 preview and serverless environments. To enable real WhatsApp connectivity using whatsapp-web.js, you need to deploy to a server with persistent processes.

## Why Mock Mode?

The `whatsapp-web.js` library requires:
- Persistent Node.js processes (not serverless functions)
- Chromium browser installed on the server
- File system access for session storage
- WebSocket connections that stay alive

These requirements make it incompatible with serverless environments like Vercel Edge Functions or v0 preview.

## Production Deployment Options

### Option 1: VPS Deployment (Recommended)

Deploy to a VPS (Virtual Private Server) like DigitalOcean, AWS EC2, or Linode.

#### Requirements:
- Ubuntu 20.04+ or similar Linux distribution
- Node.js 18+
- At least 2GB RAM
- Chromium browser

#### Setup Steps:

1. **Install Dependencies:**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Chromium and dependencies
sudo apt install -y chromium-browser \
  gconf-service libasound2 libatk1.0-0 libc6 libcairo2 libcups2 \
  libdbus-1-3 libexpat1 libfontconfig1 libgcc1 libgconf-2-4 \
  libgdk-pixbuf2.0-0 libglib2.0-0 libgtk-3-0 libnspr4 libpango-1.0-0 \
  libpangocairo-1.0-0 libstdc++6 libx11-6 libx11-xcb1 libxcb1 \
  libxcomposite1 libxcursor1 libxdamage1 libxext6 libxfixes3 libxi6 \
  libxrandr2 libxrender1 libxss1 libxtst6 ca-certificates \
  fonts-liberation libappindicator1 libnss3 lsb-release xdg-utils wget
```

2. **Clone and Setup Project:**
```bash
# Clone your repository
git clone <your-repo-url>
cd <your-project>

# Install dependencies
npm install

# Build the application
npm run build
```

3. **Configure Environment:**
```bash
# Create .env.local file
cat > .env.local << EOF
# Firebase Config
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# WhatsApp Config
WHATSAPP_MODE=real
WHATSAPP_PROVIDER=whatsapp-web
EOF
```

4. **Setup PM2 (Process Manager):**
```bash
# Install PM2
sudo npm install -g pm2

# Start application with PM2
pm2 start npm --name "appointment-manager" -- start

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system boot
pm2 startup
```

5. **Configure Nginx (Optional but Recommended):**
```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/appointment-manager

# Add this configuration:
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable the site
sudo ln -s /etc/nginx/sites-available/appointment-manager /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

6. **Setup SSL with Let's Encrypt:**
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 2: Docker Deployment

Deploy using Docker on any platform that supports containers.

#### Create Dockerfile:
```dockerfile
FROM node:18-bullseye

# Install Chromium
RUN apt-get update && apt-get install -y \
    chromium \
    chromium-sandbox \
    fonts-liberation \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libatspi2.0-0 \
    libcups2 \
    libdbus-1-3 \
    libdrm2 \
    libgbm1 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libwayland-client0 \
    libxcomposite1 \
    libxdamage1 \
    libxfixes3 \
    libxkbcommon0 \
    libxrandr2 \
    xdg-utils \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci

# Copy application
COPY . .

# Build application
RUN npm run build

# Set environment
ENV WHATSAPP_MODE=real
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

EXPOSE 3000

CMD ["npm", "start"]
```

#### Docker Compose:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - WHATSAPP_MODE=real
      - WHATSAPP_PROVIDER=whatsapp-web
    volumes:
      - whatsapp_data:/app/.wwebjs_auth
    restart: unless-stopped

volumes:
  whatsapp_data:
```

### Option 3: WhatsApp Cloud API Migration

For a truly serverless solution, migrate to WhatsApp Cloud API (official Meta API).

#### Benefits:
- No server required
- Works on Vercel/serverless
- More reliable
- Official Meta support
- Better scalability

#### Setup:
1. Create a Meta Business account
2. Register your app with WhatsApp Business API
3. Get your API credentials
4. Update environment variables:
```bash
WHATSAPP_MODE=real
WHATSAPP_PROVIDER=whatsapp-cloud
WHATSAPP_CLOUD_API_TOKEN=your_token
WHATSAPP_CLOUD_PHONE_NUMBER_ID=your_phone_number_id
```

The application already has the abstraction layer for WhatsApp Cloud API built-in. You just need to complete the implementation in `lib/services/whatsapp/whatsapp-cloud-provider.ts`.

## Monitoring and Maintenance

### Check Application Status:
```bash
pm2 status
pm2 logs appointment-manager
```

### View WhatsApp Session:
```bash
# Sessions are stored in .wwebjs_auth folder
ls -la .wwebjs_auth
```

### Restart Application:
```bash
pm2 restart appointment-manager
```

### Update Application:
```bash
git pull
npm install
npm run build
pm2 restart appointment-manager
```

## Troubleshooting

### WhatsApp Not Connecting:
- Check if Chromium is installed: `which chromium-browser`
- Check logs: `pm2 logs appointment-manager`
- Ensure port 3000 is accessible
- Check firewall settings

### Session Issues:
- Clear session data: `rm -rf .wwebjs_auth`
- Restart application
- Try connecting again

### Memory Issues:
- WhatsApp Web can use 500MB-1GB RAM
- Monitor with: `pm2 monit`
- Consider upgrading server if needed

## Cost Estimates

- **DigitalOcean Droplet** (2GB RAM): ~$12/month
- **AWS EC2 t3.small**: ~$15/month
- **Linode 2GB**: ~$12/month
- **WhatsApp Cloud API**: Pay per conversation (~$0.005-0.02 per message)

## Support

For issues or questions:
1. Check the logs: `pm2 logs`
2. Review the documentation: `/WHATSAPP_SETUP.md`
3. Create an issue in the repository
