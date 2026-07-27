/**
 * Notification Orchestrator
 *
 * Coordinates Telegram and email notifications for new orders.
 * Telegram is awaited (fast, ~200ms), email is fire-and-forget (slow, ~1-3s).
 *
 * Usage:
 *   import { notifyNewOrder } from './notifications';
 *
 *   await notifyNewOrder({
 *     trackingCode: 'TRACK123',
 *     items: [{ name: 'Chicken Biryani', quantity: 2, price: 150 }],
 *     total: 450,
 *     paymentMethod: 'cod',
 *     address: 'SNM, CIT Kokrajhar',
 *     customerName: 'John',
 *     customerPhone: '1234567890',
 *   });
 */

import { sendTelegramMessage } from './telegram';
import { sendOrderNotificationEmail } from './email';
import type { OrderNotificationInfo } from './email';

function formatTelegramMessage(order: OrderNotificationInfo): string {
  const items = order.items
    .map((i) => `  • ${i.name} ×${i.quantity} — ₹${i.price * i.quantity}`)
    .join('\n');

  return (
    `<b>🆕 New Order!</b>\n` +
    `📦 <b>#${order.trackingCode}</b>\n` +
    (order.customerName ? `👤 ${order.customerName}\n` : '') +
    (order.customerPhone ? `📞 ${order.customerPhone}\n` : '') +
    `💳 ${order.paymentMethod.toUpperCase()}\n` +
    `💰 <b>₹${order.total}</b>\n` +
    `📍 ${order.address}\n\n` +
    `<b>Items:</b>\n${items}`
  );
}

export async function notifyNewOrder(order: OrderNotificationInfo) {
  // Await Telegram — fast (~200ms), reliable on serverless
  await sendTelegramMessage(formatTelegramMessage(order));

  // Fire-and-forget email — slow (~1-3s), don't block the response
  const emailTo = process.env.NOTIFICATION_EMAIL;
  if (emailTo) {
    sendOrderNotificationEmail(emailTo, order).catch(() => {});
  }
}
