# Telegram Bot + Email — Free Order Notification System

A lightweight, zero-cost notification system for e-commerce orders. Sends alerts via **Telegram Bot** (instant, free) and **SMTP Email** (via Gmail App Password).

No paid services, no third-party APIs, no monthly fees.

## How it works

```
Customer places order
        │
        ▼
Your backend saves order to DB
        │
        ▼
notifyNewOrder() ──► Telegram Bot API (~200ms) ──► You get instant message
        │
        └──► SMTP Email (fire-and-forget) ──► You get email receipt
```

- Telegram is **awaited** (adds ~200ms to checkout) — reliable on serverless platforms like Vercel
- Email is **fire-and-forget** (1-3s, won't block checkout)

## Files

| File | Purpose |
|------|---------|
| `src/telegram.ts` | Telegram Bot API wrapper — single `fetch()` call |
| `src/email.ts` | Nodemailer SMTP sender — order notification email template |
| `src/notifications.ts` | Orchestrator — coordinates Telegram + email |
| `src/example.ts` | Example integration + self-test script |

## Setup

### 1. Telegram Bot

1. Open Telegram, search for **@BotFather**
2. Send `/newbot`, follow prompts, get your **bot token**
3. Message your bot (say `/start`)
4. Visit in your browser:
   ```
   https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates
   ```
5. Find `"chat":{"id": 123456789}` — that's your **chat ID**

### 2. Gmail App Password (for email)

1. Enable **2-Step Verification** in your Google Account
2. Go to https://myaccount.google.com/apppasswords
3. Generate an App Password (select "Mail" + your device)
4. Copy the 16-character password

### 3. Configure

```bash
cp .env.example .env
```

Fill in `.env`:

```ini
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklmNOPqrstUVwxyz
TELEGRAM_CHAT_ID=123456789

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=your-16-char-app-password
SMTP_FROM=Your Store <your@gmail.com>

NOTIFICATION_EMAIL=you@example.com
```

### 4. Install & Test

```bash
npm install
npx ts-node src/example.ts
```

You should receive a Telegram message and an email.

## Integration into your project

### Next.js (App Router)

```typescript
// src/lib/notifications.ts — copy from this repo
import { notifyNewOrder } from './notifications';

// In your order creation server action:
'use server';
export async function createOrder(params: CreateOrderParams) {
  // ... save order to DB ...

  // Fire notification (non-blocking)
  notifyNewOrder({
    trackingCode: order.tracking_code,
    items: items.map(i => ({ name: i.name, quantity: i.quantity, price: i.price })),
    total: params.total,
    paymentMethod: params.paymentMethod,
    address: params.address,
    customerName: params.customerName,
    customerPhone: params.customerPhone,
  }).catch(() => {});  // Never break the order flow

  return { success: true, data: { orderId: order.id } };
}
```

### Express.js / Fastify

```typescript
import { notifyNewOrder } from './notifications';

app.post('/api/orders', async (req, res) => {
  const order = await db.orders.create(req.body);

  // Don't await — fire and forget
  notifyNewOrder({ ... }).catch(() => {});

  res.json({ success: true, orderId: order.id });
});
```

### Any Node.js backend

Same pattern: call `notifyNewOrder()` after your order is saved. The function handles both Telegram and email in the background.

## Rate Limits

| Service | Limit | Notes |
|---------|-------|-------|
| Telegram | ~30 msg/s per chat | Effectively unlimited for a single store |
| Gmail SMTP | ~500 emails/day | Free tier — sufficient for small operations |

## Security

- **Never commit your `.env` file** — `.env` is gitignored
- Revoke and regenerate your Telegram bot token via @BotFather if it's ever exposed
- Use Gmail App Passwords instead of your real Gmail password

## Cost

**$0.** Both Telegram Bot API and Gmail SMTP (with App Password) are completely free.
