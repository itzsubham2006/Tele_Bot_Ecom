/**
 * Telegram Bot Notification Sender
 *
 * Sends messages to a Telegram chat via the Bot API.
 * No polling or webhook needed — just a single fetch call.
 *
 * Setup:
 *   1. Create a bot via @BotFather and get the token
 *   2. Message your bot, then visit:
 *      https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates
 *   3. Copy your chat_id from the response
 *   4. Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env
 */

export async function sendTelegramMessage(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[DEV TELEGRAM] ${text}`);
    }
    return;
  }

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
      }),
    });
  } catch {
    // Silently fail — never block the calling code
  }
}
