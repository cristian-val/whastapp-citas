# Appointment Manager SaaS

A professional appointment management system for small service businesses (dentists, salons, clinics) with WhatsApp integration for automatic notifications.

## Features

- **Authentication**: Secure Firebase Auth with email/password
- **Client Management**: Complete CRUD operations for your client database
- **Appointment Scheduling**: Calendar-based appointment management with multiple statuses
- **WhatsApp Integration**: Automatic notifications for confirmations, reminders, and follow-ups
- **Message Queue**: Reliable message delivery with retry logic
- **Analytics Dashboard**: Track appointments, messages, and business metrics
- **Future-Proof Architecture**: Provider abstraction layer ready for WhatsApp Cloud API migration

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Backend**: Firebase (Auth, Firestore, Cloud Functions)
- **UI Components**: shadcn/ui
- **WhatsApp**: Provider abstraction (Web → Cloud API ready)

## Architecture Highlights

### Data Models

The application uses strongly-typed TypeScript models for all data:

- **User**: Business owner account
- **Client**: Customer records with contact information
- **Appointment**: Scheduling with status tracking
- **MessageQueue**: Reliable message delivery system
- **WhatsAppConnection**: Connection state management
- **BusinessStats**: Analytics and metrics

### WhatsApp Provider Abstraction

The system uses a factory pattern with a provider interface to support multiple WhatsApp implementations:

```typescript
interface WhatsAppProvider {
  connect, disconnect, getConnectionStatus
  sendMessage, generateQRCode
}
```

**Current**: `WhatsAppWebProvider` (MVP implementation)
**Future**: `WhatsAppCloudProvider` (ready for migration)

Switch providers via environment variable: `WHATSAPP_PROVIDER=whatsapp-cloud`

### Message Service

Business logic layer that handles:
- Message queuing with scheduled delivery
- Automatic appointment notifications (confirmation, 24h reminder, 1h reminder)
- Message template generation
- Retry logic for failed messages
- Status tracking (pending → sent → delivered → read)

## Environment Variables

Create a `.env.local` file with the following:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# WhatsApp Provider (optional, defaults to 'whatsapp-web')
WHATSAPP_PROVIDER=whatsapp-web

# WhatsApp Cloud API (for future use)
# WHATSAPP_CLOUD_API_KEY=your_cloud_api_key
# WHATSAPP_CLOUD_PHONE_NUMBER_ID=your_phone_number_id
```

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Firebase**:
   - Create a Firebase project
   - Enable Authentication (Email/Password)
   - Create Firestore database
   - Add environment variables

3. **Run development server**:
   ```bash
   npm run dev
   ```

4. **Deploy** (optional):
   ```bash
   vercel deploy
   ```

## Firestore Collections

The application uses the following Firestore collections:

- `users` - Business owner accounts
- `clients` - Customer database
- `appointments` - Appointment records
- `message_queue` - Pending and sent messages
- `whatsapp_connections` - WhatsApp session management
- `business_stats` - Daily analytics data

## Future Enhancements

- WhatsApp Cloud API migration
- Payment integration
- Multi-user/team support
- Advanced analytics
- Custom message templates
- Client portal
- Mobile app

## License

MIT
