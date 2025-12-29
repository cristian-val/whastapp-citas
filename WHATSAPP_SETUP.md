# WhatsApp Integration Setup

This application uses `whatsapp-web.js` to connect to WhatsApp and send automatic appointment notifications.

## How It Works

The integration uses WhatsApp Web protocol through `whatsapp-web.js`, which connects to your WhatsApp account by scanning a QR code, similar to WhatsApp Web in your browser.

## Features

- Real QR code generation for WhatsApp Web authentication
- Automatic appointment confirmations and reminders
- Message queue system with retry logic
- Session persistence (survives restarts)
- Easy migration path to WhatsApp Cloud API

## Setup Instructions

### 1. Install Dependencies

The following packages are required and already added to `package.json`:

```json
{
  "whatsapp-web.js": "^1.26.0",
  "qrcode": "^1.5.4"
}
```

### 2. Connect WhatsApp

1. Go to the WhatsApp Integration page in the dashboard
2. Click "Connect WhatsApp"
3. A QR code will appear
4. Open WhatsApp on your phone
5. Go to Settings → Linked Devices → Link a Device
6. Scan the QR code
7. Your WhatsApp is now connected!

### 3. Environment Variables

Set the WhatsApp provider in your environment:

```bash
WHATSAPP_PROVIDER=whatsapp-web  # or 'whatsapp-cloud' for Cloud API
```

### 4. Production Considerations

**Session Storage**: Currently sessions are stored in-memory. For production:
- Use Redis for session storage
- Or use a persistent file system (with Vercel, use `/tmp` with caution)

**Browser Resources**: whatsapp-web.js uses Puppeteer which requires:
- Sufficient memory (at least 512MB per session)
- Chrome/Chromium dependencies
- For Vercel deployment, consider using a separate microservice for WhatsApp

**Rate Limits**: WhatsApp Web has unofficial rate limits:
- Don't send more than 1 message per second
- Avoid bulk messaging (use WhatsApp Cloud API for that)

## Migrating to WhatsApp Cloud API

When ready for production scale, migrate to WhatsApp Cloud API:

1. Sign up for WhatsApp Business API
2. Get your API credentials
3. Update environment variables:
   ```bash
   WHATSAPP_PROVIDER=whatsapp-cloud
   WHATSAPP_CLOUD_API_TOKEN=your_token
   WHATSAPP_CLOUD_PHONE_ID=your_phone_id
   ```
4. No code changes needed! The provider abstraction handles everything.

## Architecture

```
Client (React)
    ↓
API Routes (/api/whatsapp/*)
    ↓
Session Manager (Server-side)
    ↓
whatsapp-web.js (Puppeteer + Chrome)
    ↓
WhatsApp Web Protocol
```

## API Routes

- `POST /api/whatsapp/connect` - Initiate WhatsApp connection
- `GET /api/whatsapp/status` - Get connection status and QR code
- `POST /api/whatsapp/disconnect` - Disconnect WhatsApp
- `POST /api/whatsapp/send` - Send a message

## Troubleshooting

**QR Code doesn't appear**: Wait a few seconds, the browser needs time to launch

**Connection fails**: Try disconnecting and reconnecting

**Messages not sending**: Check that WhatsApp is connected (green badge)

**Memory issues**: Consider using WhatsApp Cloud API for production

## Support

For issues or questions about the WhatsApp integration, check:
- [whatsapp-web.js documentation](https://github.com/pedroslopez/whatsapp-web.js)
- [WhatsApp Business API docs](https://developers.facebook.com/docs/whatsapp)
