import * as Speech from 'expo-speech';
import type { Order } from '../types/models';

export function buildOrderSpeechText(order: Order): string {
  const shopName = order.address.shopName || 'a retailer shop';
  const shopType = order.retailerShopType ? `, ${order.retailerShopType}` : '';
  const village = order.retailerVillage || order.address.addressLine || 'your area';
  const itemsText = order.items
    .map((item) => {
      const qtyWord = item.quantity === 1 ? 'case' : 'cases';
      return `${item.quantity} ${qtyWord} of ${item.name} ${item.pack}`;
    })
    .join(', ');
  const giftPart = order.freeGiftLabel ? ` With complimentary ${order.freeGiftLabel}.` : '';
  const totalPart = order.total > 0 ? ` Total is ${order.total} rupees.` : '';

  return `Hello! Order from ${shopName}${shopType}, ${village}. Items needed: ${itemsText}.${giftPart}${totalPart} Please accept and deliver my order.`;
}

export function stopOrderSpeech(): void {
  Speech.stop();
}

export function speakSingleOrder(order: Order, onDone?: () => void): void {
  Speech.stop();
  Speech.speak(buildOrderSpeechText(order), {
    language: 'en-IN',
    rate: 0.94,
    pitch: 1.0,
    onDone,
    onStopped: onDone,
    onError: onDone,
  });
}

export function speakPendingOrdersQueue(orders: Order[], onDone?: () => void): void {
  Speech.stop();
  if (orders.length === 0) {
    Speech.speak('No pending orders right now.', {
      language: 'en-IN',
      rate: 0.95,
      onDone,
      onStopped: onDone,
      onError: onDone,
    });
    return;
  }

  const intro = `You have ${orders.length} pending ${orders.length === 1 ? 'order' : 'orders'}. `;
  const body = orders
    .map((o, idx) => {
      const itemsText = o.items
        .map((i) => `${i.quantity} ${i.quantity === 1 ? 'case' : 'cases'} ${i.name} ${i.pack}`)
        .join(', ');
      return `Order ${idx + 1}: ${o.address.shopName}, ${o.retailerVillage || o.address.addressLine}. Needs ${itemsText}. Total ${o.total} rupees.`;
    })
    .join(' ');

  Speech.speak(intro + body, {
    language: 'en-IN',
    rate: 0.95,
    onDone,
    onStopped: onDone,
    onError: onDone,
  });
}
