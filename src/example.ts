/**
 * Example usage of the notification system
 *
 * This file shows how to integrate notifications into your order flow.
 * Adapt the `onOrderCreated` function to your own backend.
 *
 * Run: npx ts-node src/example.ts
 */

import { notifyNewOrder } from './notifications';

/**
 * Call this function after your order is successfully saved to the database.
 * Place it right before returning the success response to the client.
 *
 * @example
 *   // Inside your createOrder() API handler:
 *   const order = await db.orders.create(payload);
 *   await onOrderCreated(order);  // notifications fire here
 */
export async function onOrderCreated(order: {
  tracking_code: string;
  items: Array<{ name: string; quantity: number; price: number }>;
  total: number;
  payment_method: string;
  delivery_address: string;
  customer_name: string | null;
  customer_phone: string | null;
}) {
  await notifyNewOrder({
    trackingCode: order.tracking_code,
    items: order.items,
    total: order.total,
    paymentMethod: order.payment_method,
    address: order.delivery_address,
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
  });
}

// ─── Self-test: run directly with `npx ts-node src/example.ts` ───
// This simulates what happens when an order is placed.
if (require.main === module) {
  (async () => {
    console.log('Sending test notification...\n');

    await notifyNewOrder({
      trackingCode: 'TEST001',
      items: [
        { name: 'Chicken Biryani', quantity: 2, price: 150 },
        { name: 'Fish Fry', quantity: 1, price: 120 },
        { name: 'Gulab Jamun', quantity: 3, price: 30 },
      ],
      total: 480,
      paymentMethod: 'cod',
      address: 'SNM, CIT Kokrajhar',
      customerName: 'Test Customer',
      customerPhone: '9876543210',
    });

    console.log('Done. Check your Telegram and email.');
  })();
}
