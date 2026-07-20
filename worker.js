// ============================================================
//  ✏️  تنظیمات اصلی — فقط این بخش را ویرایش کنید
// ============================================================
const CONFIG = {
  BOT_TOKEN: "8947597928:AAHyoFiZNxbDV0wPC_dv1YDVBya7QMQNWSM",
  ADMIN_IDS: [6335297785],
  GROUP_ID: -1004473507955,
  BOT_USERNAME: "proshope_bot",
  SUPPORT_USERNAME: "blu_sup",
  CHANNEL_USERNAME: "proshop_com",
  SHOP_NAME: "فروشگاه پرو شاپ🎖️",
};

// ============================================================
//  محصولات
// ============================================================
const PRODUCTS = {
  premium_1m: {
    id: "premium_1m", name: "🌟 پریمیوم ۱ ماهه", category: "premium", price: 85000,
    description: "اکانت پریمیوم تلگرام ۱ ماهه\n✅ آپلود ۴GB\n✅ استیکر و ایموجی اختصاصی\n✅ بدون تبلیغات",
    delivery: "⚡ تحویل فوری",
  },
  premium_3m: {
    id: "premium_3m", name: "💎 پریمیوم ۳ ماهه", category: "premium", price: 230000,
    description: "اکانت پریمیوم تلگرام ۳ ماهه\n✅ تمام امکانات پریمیوم\n✅ صرفه‌جویی ۱۵٪",
    delivery: "⚡ تحویل فوری", badge: "🔥 پرفروش",
  },
  premium_6m: {
    id: "premium_6m", name: "👑 پریمیوم ۶ ماهه", category: "premium", price: 420000,
    description: "اکانت پریمیوم تلگرام ۶ ماهه\n✅ تمام امکانات پریمیوم\n✅ صرفه‌جویی ۱۸٪",
    delivery: "⚡ تحویل فوری", badge: "💰 بهترین قیمت",
  },
  premium_1y: {
    id: "premium_1y", name: "🏆 پریمیوم ۱ ساله", category: "premium", price: 780000,
    description: "اکانت پریمیوم تلگرام ۱ ساله\n✅ تمام امکانات پریمیوم\n✅ صرفه‌جویی ۲۵٪",
    delivery: "⚡ تحویل فوری", badge: "⭐ ویژه",
  },
  stars_100: {
    id: "stars_100", name: "⭐ ۱۰۰ استار", category: "stars", price: 28000,
    description: "۱۰۰ تلگرام استار\n✅ ارسال هدیه به دوستان\n✅ باز کردن محتوای ویژه",
    delivery: "⚡ تحویل فوری",
  },
  stars_250: {
    id: "stars_250", name: "⭐ ۲۵۰ استار", category: "stars", price: 65000,
    description: "۲۵۰ تلگرام استار\n✅ قیمت هر استار کمتر\n✅ تمام مزایای استار",
    delivery: "⚡ تحویل فوری", badge: "🔥 محبوب",
  },
  stars_500: {
    id: "stars_500", name: "⭐ ۵۰۰ استار", category: "stars", price: 120000,
    description: "۵۰۰ تلگرام استار\n✅ بهترین قیمت برای ۵۰۰ تا\n✅ ارسال فوری",
    delivery: "⚡ تحویل فوری", badge: "💰 صرفه‌جو",
  },
  stars_1000: {
    id: "stars_1000", name: "⭐ ۱۰۰۰ استار", category: "stars", price: 220000,
    description: "۱۰۰۰ تلگرام استار\n✅ ارزان‌ترین قیمت بازار\n✅ تحویل فوری",
    delivery: "⚡ تحویل فوری", badge: "👑 ویژه",
  },
};

// ============================================================
//  شماره کارت‌های پرداخت
// ============================================================
const PAYMENT_CARDS = [
  { bank: "ملت", number: "6104-XXXX-XXXX-XXXX", name: "نام صاحب کارت" },
  { bank: "صادرات", number: "6037-XXXX-XXXX-XXXX", name: "نام صاحب کارت" },
];

// ============================================================
//  KV Keys
// ============================================================
const KV_KEYS = { TOPICS: "topic_ids", ORDERS: "orders", COUNTER: "order_counter" };

let TOPIC_IDS = { orders: null, payments: null, support: null, delivered: null, logs: null };

// ============================================================
//  Telegram API
// ============================================================
async function tg(method, body, env) {
  const res = await fetch(`https://api.telegram.org/bot${CONFIG.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

// ============================================================
//  Button helpers
// ============================================================
function btn(text, callback_data, style = null) {
  const b = { text, callback_data };
  if (style === "primary") b.style = "bg_primary";
  if (style === "success") b.style = "bg_success";
  if (style === "danger")  b.style = "bg_danger";
  return b;
}

function urlBtn(text, url, style = null) {
  const b = { text, url };
  if (style === "primary") b.style = "bg_primary";
  if (style === "success") b.style = "bg_success";
  if (style === "danger")  b.style = "bg_danger";
  return b;
}

// ============================================================
//  Message helpers
// ============================================================
async function sendMsg(chatId, text, keyboard, env) {
  const body = { chat_id: chatId, text, parse_mode: "HTML" };
  if (keyboard) body.reply_markup = { inline_keyboard: keyboard };
  return tg("sendMessage", body, env);
}

async function editMsg(chatId, msgId, text, keyboard, env) {
  const body = { chat_id: chatId, message_id: msgId, text, parse_mode: "HTML" };
  if (keyboard) body.reply_markup = { inline_keyboard: keyboard };
  return tg("editMessageText", body, env);
}

// ============================================================
//  Topics
// ============================================================
async function loadTopics(env) {
  if (!env.KV) return;
  try {
    const stored = await env.KV.get(KV_KEYS.TOPICS);
    if (stored) TOPIC_IDS = JSON.parse(stored);
  } catch (_) {}
}

async function createTopics(env) {
  if (!env.KV) return;
  const defs = [
    { key: "orders",    name: "📋 سفارشات جدید" },
    { key: "payments",  name: "💰 پرداخت‌ها"     },
    { key: "support",   name: "🛟 پشتیبانی"      },
    { key: "delivered", name: "✅ تحویل‌شده‌ها"   },
    { key: "logs",      name: "📊 لاگ سیستم"     },
  ];
  for (const d of defs) {
    try {
      const res = await tg("createForumTopic", { chat_id: CONFIG.GROUP_ID, name: d.name }, env);
      if (res.ok) TOPIC_IDS[d.key] = res.result.message_thread_id;
    } catch (_) {}
  }
  await env.KV.put(KV_KEYS.TOPICS, JSON.stringify(TOPIC_IDS));
}

async function sendToTopic(key, text, keyboard, env) {
  const threadId = TOPIC_IDS[key];
  if (!threadId) return;
  const body = { chat_id: CONFIG.GROUP_ID, message_thread_id: threadId, text, parse_mode: "HTML" };
  if (keyboard) body.reply_markup = { inline_keyboard: keyboard };
  return tg("sendMessage", body, env);
}

async function log(text, env) {
  if (!TOPIC_IDS.logs) return;
  await tg("sendMessage", {
    chat_id: CONFIG.GROUP_ID,
    message_thread_id: TOPIC_IDS.logs,
    text: `🕐 ${new Date().toLocaleString("fa-IR")}\n${text}`,
    parse_mode: "HTML",
  }, env);
}

// ============================================================
//  Orders
// ============================================================
async function getOrders(env) {
  if (!env.KV) return {};
  try {
    const raw = await env.KV.get(KV_KEYS.ORDERS);
    return raw ? JSON.parse(raw) : {};
  } catch (_) { return {}; }
}

async function saveOrder(order, env) {
  const orders = await getOrders(env);
  orders[order.id] = order;
  await env.KV.put(KV_KEYS.ORDERS, JSON.stringify(orders));
}

async function getOrder(id, env) {
  const orders = await getOrders(env);
  return orders[id] || null;
}

async function nextId(env) {
  if (!env.KV) return Math.floor(Math.random() * 90000) + 10000;
  const cur = parseInt((await env.KV.get(KV_KEYS.COUNTER)) || "1000");
  await env.KV.put(KV_KEYS.COUNTER, String(cur + 1));
  return cur + 1;
}

function isAdmin(userId) {
  return CONFIG.ADMIN_IDS.includes(Number(userId));
}

function price(p) {
  return p.toLocaleString("fa-IR") + " تومان";
}

// ============================================================
//  Screens
// ============================================================
async function showMain(chatId, from, env) {
  const name = from.first_name || "کاربر";
  const text =
    `🌟 <b>به ${CONFIG.SHOP_NAME} خوش آمدید!</b>\n\n` +
    `سلام <b>${name}</b> عزیز 👋\n\n` +
    `بهترین قیمت برای:\n` +
    `✨ <b>تلگرام پریمیوم</b>\n` +
    `⭐ <b>تلگرام استارز</b>\n\n` +
    `از منوی زیر انتخاب کنید:`;
  const kb = [
    [btn("🌟 خرید پریمیوم", "cat_premium", "primary"), btn("⭐ خرید استارز", "cat_stars", "primary")],
    [btn("📋 سفارشات من", "my_orders", null), btn("🛟 پشتیبانی", "support", null)],
    [btn("📣 کانال ما", "channel", null), btn("ℹ️ درباره ما", "about", null)],
  ];
  return sendMsg(chatId, text, kb, env);
}

async function showCategory(chatId, msgId, cat, env) {
  let text, kb;
  if (cat === "premium") {
    text =
      `🌟 <b>تلگرام پریمیوم</b>\n\n` +
      `📤 آپلود فایل تا ۴ گیگابایت\n🎭 استیکر اختصاصی\n🚫 بدون تبلیغات\n⚡ سرعت بیشتر\n\n` +
      `دوره مورد نظر را انتخاب کنید:`;
    kb = [
      [btn("🌟 ۱ ماهه — " + price(PRODUCTS.premium_1m.price), "buy_premium_1m", "primary")],
      [btn("💎 ۳ ماهه — " + price(PRODUCTS.premium_3m.price) + " 🔥", "buy_premium_3m", "success")],
      [btn("👑 ۶ ماهه — " + price(PRODUCTS.premium_6m.price), "buy_premium_6m", "primary")],
      [btn("🏆 ۱ ساله — " + price(PRODUCTS.premium_1y.price) + " ⭐", "buy_premium_1y", "success")],
      [btn("🔙 بازگشت", "back_main", "danger")],
    ];
  } else {
    text =
      `⭐ <b>تلگرام استارز</b>\n\n` +
      `🎁 ارسال هدیه\n🔓 باز کردن محتوای پولی\n📢 حمایت از کانال‌ها\n\n` +
      `تعداد مورد نظر را انتخاب کنید:`;
    kb = [
      [btn("⭐ ۱۰۰ استار — " + price(PRODUCTS.stars_100.price), "buy_stars_100", "primary"),
       btn("⭐ ۲۵۰ استار — " + price(PRODUCTS.stars_250.price), "buy_stars_250", "primary")],
      [btn("⭐ ۵۰۰ استار — " + price(PRODUCTS.stars_500.price) + " 🔥", "buy_stars_500", "success"),
       btn("⭐ ۱۰۰۰ استار — " + price(PRODUCTS.stars_1000.price) + " 👑", "buy_stars_1000", "success")],
      [btn("🔙 بازگشت", "back_main", "danger")],
    ];
  }
  return msgId ? editMsg(chatId, msgId, text, kb, env) : sendMsg(chatId, text, kb, env);
}

async function showProduct(chatId, msgId, productId, env) {
  const p = PRODUCTS[productId];
  if (!p) return;
  const badge = p.badge ? `\n🏷 <b>${p.badge}</b>` : "";
  const text =
    `${p.name}${badge}\n\n${p.description}\n\n` +
    `💵 <b>قیمت: ${price(p.price)}</b>\n${p.delivery}\n\n` +
    `برای ثبت سفارش دکمه زیر را بزنید:`;
  const kb = [
    [btn(`✅ ثبت سفارش — ${price(p.price)}`, `order_${productId}`, "success")],
    [btn("🔙 بازگشت", `cat_${p.category}`, "danger")],
  ];
  return msgId ? editMsg(chatId, msgId, text, kb, env) : sendMsg(chatId, text, kb, env);
}

async function createOrder(chatId, msgId, userId, username, productId, env) {
  const p = PRODUCTS[productId];
  if (!p) return;
  const orderId = await nextId(env);
  const order = {
    id: orderId, userId, username: username || "بدون یوزرنیم",
    productId, productName: p.name, price: p.price,
    status: "pending_payment",
    createdAt: new Date().toISOString(),
    receipt: null, groupMsgId: null,
  };
  await saveOrder(order, env);

  const cards = PAYMENT_CARDS.map((c, i) =>
    `💳 <b>کارت ${i + 1} — ${c.bank}:</b>\n<code>${c.number}</code>\nنام: ${c.name}`
  ).join("\n\n");

  const userText =
    `✅ <b>سفارش ثبت شد!</b>\n\n` +
    `🆔 شماره سفارش: <code>#${orderId}</code>\n` +
    `📦 محصول: ${p.name}\n` +
    `💵 مبلغ: <b>${price(p.price)}</b>\n\n` +
    `━━━━━━━━━━━━━━━━━\n` +
    `<b>💳 پرداخت:</b>\n\n${cards}\n\n` +
    `━━━━━━━━━━━━━━━━━\n` +
    `📌 <b>مراحل:</b>\n` +
    `۱. واریز به یکی از کارت‌ها\n۲. ارسال رسید (دکمه زیر)\n۳. تحویل تا ۳۰ دقیقه`;

  const userKb = [
    [btn("📤 ارسال رسید پرداخت", `receipt_${orderId}`, "success")],
    [btn("❌ انصراف از سفارش", `cancel_${orderId}`, "danger")],
  ];

  if (msgId) await editMsg(chatId, msgId, userText, userKb, env);
  else await sendMsg(chatId, userText, userKb, env);

  // گروه
  const adminText =
    `🆕 <b>سفارش جدید!</b>\n\n` +
    `🆔 شماره: <code>#${orderId}</code>\n` +
    `👤 کاربر: ${username ? "@" + username : "بدون یوزرنیم"} (<code>${userId}</code>)\n` +
    `📦 محصول: ${p.name}\n💵 مبلغ: ${price(p.price)}\n📊 وضعیت: ⏳ در انتظار پرداخت`;
  const adminKb = [
    [btn("✅ تأیید پرداخت", `ap_${orderId}`, "success"), btn("❌ رد سفارش", `rj_${orderId}`, "danger")],
    [btn("📨 پیام به کاربر", `pm_${orderId}`, "primary"), btn("✔️ تحویل داده شد", `dl_${orderId}`, "success")],
  ];
  const res = await sendToTopic("orders", adminText, adminKb, env);
  if (res && res.ok) { order.groupMsgId = res.result.message_id; await saveOrder(order, env); }
  await log(`📥 سفارش #${orderId} ثبت شد — ${p.name} — کاربر ${userId}`, env);
}

async function receiptStart(chatId, msgId, userId, orderId, env) {
  const order = await getOrder(orderId, env);
  if (!order || order.userId !== userId) { await sendMsg(chatId, "❌ سفارش یافت نشد!", null, env); return; }
  if (order.status !== "pending_payment") { await sendMsg(chatId, "⚠️ این سفارش قبلاً پردازش شده.", null, env); return; }
  if (env.KV) await env.KV.put(`state_${userId}`, JSON.stringify({ action: "receipt", orderId }), { expirationTtl: 3600 });
  const text =
    `📤 <b>ارسال رسید</b>\n\n` +
    `سفارش: <code>#${orderId}</code>\nمبلغ: <b>${price(order.price)}</b>\n\n` +
    `لطفاً عکس رسید را ارسال کنید:`;
  if (msgId) await editMsg(chatId, msgId, text, [[btn("🔙 انصراف", "back_main", "danger")]], env);
  else await sendMsg(chatId, text, [[btn("🔙 انصراف", "back_main", "danger")]], env);
}

async function receiptPhoto(msg, env) {
  const userId = msg.from.id;
  const chatId = msg.chat.id;
  if (!env.KV) return;
  const raw = await env.KV.get(`state_${userId}`);
  if (!raw) return;
  const state = JSON.parse(raw);
  if (state.action !== "receipt") return;
  const order = await getOrder(state.orderId, env);
  if (!order) return;
  const fileId = msg.photo ? msg.photo[msg.photo.length - 1].file_id : msg.document?.file_id;
  if (!fileId) { await sendMsg(chatId, "⚠️ لطفاً یک عکس ارسال کنید.", null, env); return; }
  order.status = "pending_review";
  order.receipt = fileId;
  order.paidAt = new Date().toISOString();
  await saveOrder(order, env);
  await env.KV.delete(`state_${userId}`);
  await sendMsg(chatId, `✅ <b>رسید دریافت شد!</b>\n\n🆔 سفارش: <code>#${order.id}</code>\n⏳ در حال بررسی...\nتا ۳۰ دقیقه تحویل می‌گیرید.`,
    [[btn("🛟 پشتیبانی", "support", "primary"), btn("🏠 منوی اصلی", "back_main", null)]], env);
  const adminKb = [
    [btn("✅ تأیید", `ap_${order.id}`, "success"), btn("❌ رد", `rj_${order.id}`, "danger")],
  ];
  await tg("sendPhoto", {
    chat_id: CONFIG.GROUP_ID, message_thread_id: TOPIC_IDS.payments,
    photo: fileId,
    caption: `💰 <b>رسید پرداخت</b>\n\n🆔 #${order.id}\n👤 ${order.username} (<code>${userId}</code>)\n📦 ${order.productName}\n💵 ${price(order.price)}`,
    parse_mode: "HTML", reply_markup: { inline_keyboard: adminKb },
  }, env);
  await log(`📤 رسید سفارش #${order.id} ارسال شد`, env);
}

async function adminApprove(chatId, msgId, orderId, adminId, env) {
  if (!isAdmin(adminId)) return;
  const order = await getOrder(orderId, env);
  if (!order) return;
  order.status = "approved";
  await saveOrder(order, env);
  await sendMsg(order.userId,
    `✅ <b>پرداخت تأیید شد!</b>\n\n🆔 سفارش: <code>#${orderId}</code>\n📦 ${order.productName}\n\nدر حال آماده‌سازی سفارش شما هستیم...`,
    [[btn("🛟 پشتیبانی", "support", "primary")]], env);
  await editMsg(chatId, msgId,
    `✅ <b>تأیید شد — #${orderId}</b>\n${order.productName}\nادمین: <code>${adminId}</code>`,
    [[btn("✔️ تحویل داده شد", `dl_${orderId}`, "success"), btn("📨 پیام", `pm_${orderId}`, "primary")]], env);
  await log(`✅ پرداخت #${orderId} تأیید شد توسط ادمین ${adminId}`, env);
}

async function adminReject(chatId, msgId, orderId, adminId, env) {
  if (!isAdmin(adminId)) return;
  const order = await getOrder(orderId, env);
  if (!order) return;
  order.status = "rejected";
  await saveOrder(order, env);
  await sendMsg(order.userId,
    `❌ <b>سفارش رد شد!</b>\n\n🆔 سفارش: <code>#${orderId}</code>\n\nبرای اطلاعات بیشتر با پشتیبانی تماس بگیرید.`,
    [[btn("🛟 پشتیبانی", "support", "primary")]], env);
  await editMsg(chatId, msgId,
    `❌ <b>رد شد — #${orderId}</b>\n${order.productName}\nادمین: <code>${adminId}</code>`, null, env);
  await log(`❌ سفارش #${orderId} رد شد توسط ادمین ${adminId}`, env);
}

async function adminDeliver(chatId, msgId, orderId, adminId, env) {
  if (!isAdmin(adminId)) return;
  const order = await getOrder(orderId, env);
  if (!order) return;
  order.status = "delivered";
  order.deliveredAt = new Date().toISOString();
  await saveOrder(order, env);
  await sendMsg(order.userId,
    `🎉 <b>سفارش تحویل داده شد!</b>\n\n🆔 سفارش: <code>#${orderId}</code>\n📦 ${order.productName}\n\nممنون از خرید شما! 🙏`,
    [[btn("⭐ خرید مجدد", "back_main", "success"), btn("🛟 پشتیبانی", "support", null)]], env);
  await sendToTopic("delivered",
    `✅ <b>تحویل داده شد — #${orderId}</b>\n👤 <code>${order.userId}</code>\n📦 ${order.productName}\n💵 ${price(order.price)}`,
    null, env);
  await editMsg(chatId, msgId,
    `✔️ <b>تحویل شد — #${orderId}</b>\n${order.productName}`, null, env);
  await log(`🎉 سفارش #${orderId} تحویل داده شد توسط ادمین ${adminId}`, env);
}

async function showMyOrders(chatId, msgId, userId, env) {
  const all = await getOrders(env);
  const mine = Object.values(all).filter(o => o.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);
  const statusMap = {
    pending_payment: "⏳ در انتظار پرداخت", pending_review: "🔍 در حال بررسی",
    approved: "✅ تأیید شده", delivered: "🎉 تحویل شد", rejected: "❌ رد شده", cancelled: "🚫 لغو شده",
  };
  let text = "📋 <b>سفارشات اخیر شما:</b>\n\n";
  if (mine.length === 0) text = "📋 <b>سفارشات من</b>\n\nهنوز سفارشی ثبت نکرده‌اید.";
  else mine.forEach(o => {
    text += `${statusMap[o.status] || o.status}\n<code>#${o.id}</code> — ${o.productName} — ${price(o.price)}\n\n`;
  });
  const kb = [[btn("🔙 بازگشت", "back_main", "danger")]];
  return msgId ? editMsg(chatId, msgId, text, kb, env) : sendMsg(chatId, text, kb, env);
}

async function showSupport(chatId, msgId, env) {
  const text =
    `🛟 <b>پشتیبانی</b>\n\n` +
    `👤 پشتیبان: @${CONFIG.SUPPORT_USERNAME}\n` +
    `📢 کانال: @${CONFIG.CHANNEL_USERNAME}\n\n` +
    `⏰ ساعت پاسخگویی: ۹ صبح تا ۱۲ شب\n⚡ میانگین پاسخ: ۱۵ دقیقه`;
  const kb = [
    [urlBtn("💬 ارتباط با پشتیبانی", `https://t.me/${CONFIG.SUPPORT_USERNAME}`, "primary")],
    [urlBtn("📢 کانال ما", `https://t.me/${CONFIG.CHANNEL_USERNAME}`, null)],
    [btn("🔙 بازگشت", "back_main", "danger")],
  ];
  return msgId ? editMsg(chatId, msgId, text, kb, env) : sendMsg(chatId, text, kb, env);
}

async function showAdmin(chatId, userId, env) {
  if (!isAdmin(userId)) { await sendMsg(chatId, "❌ دسترسی ندارید!", null, env); return; }
  const all = await getOrders(env);
  const orders = Object.values(all);
  const text =
    `👮 <b>پنل مدیریت</b>\n\n` +
    `📋 کل سفارشات: ${orders.length}\n` +
    `⏳ در انتظار پرداخت: ${orders.filter(o => o.status === "pending_payment").length}\n` +
    `🔍 در حال بررسی: ${orders.filter(o => o.status === "pending_review").length}\n` +
    `🎉 تحویل‌شده: ${orders.filter(o => o.status === "delivered").length}\n` +
    `💵 درآمد کل: ${price(orders.filter(o => o.status === "delivered").reduce((s, o) => s + o.price, 0))}`;
  const kb = [
    [btn("🔍 سفارشات در انتظار", "admin_pending", "primary"), btn("📊 گزارش امروز", "admin_report", null)],
    [btn("⚙️ بازسازی تاپیک‌ها", "admin_topics", "success")],
    [btn("🔙 بازگشت", "back_main", "danger")],
  ];
  return sendMsg(chatId, text, kb, env);
}

// ============================================================
//  Callback Router
// ============================================================
async function onCallback(query, env) {
  const { data, message, from } = query;
  const chatId = message.chat.id;
  const msgId = message.message_id;
  const userId = from.id;

  await tg("answerCallbackQuery", { callback_query_id: query.id }, env);

  if (data === "back_main")     { await showMain(chatId, from, env); return; }
  if (data === "cat_premium")   { await showCategory(chatId, msgId, "premium", env); return; }
  if (data === "cat_stars")     { await showCategory(chatId, msgId, "stars", env); return; }
  if (data === "my_orders")     { await showMyOrders(chatId, msgId, userId, env); return; }
  if (data === "support")       { await showSupport(chatId, msgId, env); return; }
  if (data === "admin_panel")   { await showAdmin(chatId, userId, env); return; }
  if (data === "admin_pending") {
    if (!isAdmin(userId)) return;
    const all = await getOrders(env);
    const pending = Object.values(all).filter(o => o.status === "pending_review").slice(0, 5);
    if (pending.length === 0) { await sendMsg(chatId, "✅ هیچ سفارش در انتظار نیست!", [[btn("🔙 پنل", "admin_panel", "danger")]], env); return; }
    for (const o of pending) {
      await sendMsg(chatId, `🔍 #${o.id}\n👤 <code>${o.userId}</code>\n📦 ${o.productName}\n💵 ${price(o.price)}`,
        [[btn("✅ تأیید", `ap_${o.id}`, "success"), btn("❌ رد", `rj_${o.id}`, "danger")]], env);
    }
    return;
  }
  if (data === "admin_report") {
    if (!isAdmin(userId)) return;
    const all = await getOrders(env);
    const today = new Date().toISOString().split("T")[0];
    const t = Object.values(all).filter(o => o.createdAt?.startsWith(today));
    await sendMsg(chatId,
      `📊 <b>گزارش امروز</b>\n\nثبت‌شده: ${t.length}\nتحویل: ${t.filter(o => o.status === "delivered").length}\nبررسی: ${t.filter(o => o.status === "pending_review").length}\nدرآمد: ${price(t.filter(o => o.status === "delivered").reduce((s, o) => s + o.price, 0))}`,
      [[btn("🔙 پنل", "admin_panel", "danger")]], env);
    return;
  }
  if (data === "admin_topics") {
    if (!isAdmin(userId)) return;
    if (env.KV) await env.KV.delete(KV_KEYS.TOPICS);
    TOPIC_IDS = { orders: null, payments: null, support: null, delivered: null, logs: null };
    await createTopics(env);
    await sendMsg(chatId, "✅ تاپیک‌ها مجدداً ساخته شدند!", [[btn("🔙 پنل", "admin_panel", "danger")]], env);
    return;
  }
  if (data === "about") {
    await editMsg(chatId, msgId,
      `ℹ️ <b>درباره ${CONFIG.SHOP_NAME}</b>\n\n✅ قیمت‌های رقابتی\n✅ تحویل فوری تا ۳۰ دقیقه\n✅ پشتیبانی ۱۵ ساعته\n✅ تضمین بازگشت وجه`,
      [[urlBtn("📢 کانال ما", `https://t.me/${CONFIG.CHANNEL_USERNAME}`, "primary")], [btn("🔙 بازگشت", "back_main", "danger")]], env);
    return;
  }
  if (data === "channel") {
    await editMsg(chatId, msgId,
      `📢 کانال ما را دنبال کنید:\n@${CONFIG.CHANNEL_USERNAME}`,
      [[urlBtn("📢 رفتن به کانال", `https://t.me/${CONFIG.CHANNEL_USERNAME}`, "primary")], [btn("🔙 بازگشت", "back_main", "danger")]], env);
    return;
  }
  if (data.startsWith("buy_"))    { await showProduct(chatId, msgId, data.slice(4), env); return; }
  if (data.startsWith("order_"))  { await createOrder(chatId, msgId, userId, from.username, data.slice(6), env); return; }
  if (data.startsWith("receipt_")){ await receiptStart(chatId, msgId, userId, parseInt(data.slice(8)), env); return; }
  if (data.startsWith("cancel_")) {
    const o = await getOrder(parseInt(data.slice(7)), env);
    if (o && o.userId === userId && o.status === "pending_payment") {
      o.status = "cancelled"; await saveOrder(o, env);
      await editMsg(chatId, msgId, `🚫 سفارش <code>#${o.id}</code> لغو شد.`, [[btn("🏠 منو", "back_main", "primary")]], env);
    }
    return;
  }
  if (data.startsWith("ap_")) { await adminApprove(chatId, msgId, parseInt(data.slice(3)), userId, env); return; }
  if (data.startsWith("rj_")) { await adminReject(chatId, msgId, parseInt(data.slice(3)), userId, env); return; }
  if (data.startsWith("dl_")) { await adminDeliver(chatId, msgId, parseInt(data.slice(3)), userId, env); return; }
  if (data.startsWith("pm_")) {
    if (!isAdmin(userId)) return;
    const orderId = parseInt(data.slice(3));
    const o = await getOrder(orderId, env);
    if (o && env.KV) {
      await env.KV.put(`state_${userId}`, JSON.stringify({ action: "admin_msg", orderId, targetUserId: o.userId }), { expirationTtl: 600 });
      await sendMsg(chatId, `📨 پیام برای کاربر <code>${o.userId}</code> بنویسید:`, [[btn("🔙 انصراف", "admin_panel", "danger")]], env);
    }
    return;
  }
}

// ============================================================
//  Message Router
// ============================================================
async function onMessage(msg, env) {
  const chatId = msg.chat.id;
  const userId = msg.from?.id;
  const text = msg.text || "";

  // بررسی state کاربر
  if (env.KV && userId) {
    const raw = await env.KV.get(`state_${userId}`);
    if (raw) {
      const state = JSON.parse(raw);
      if (state.action === "receipt" && (msg.photo || msg.document)) {
        await receiptPhoto(msg, env); return;
      }
      if (state.action === "admin_msg" && text && isAdmin(userId)) {
        await sendMsg(state.targetUserId,
          `📨 <b>پیام از پشتیبانی</b>\n\n${text}\n\n<i>برای پاسخ: @${CONFIG.SUPPORT_USERNAME}</i>`,
          [[urlBtn("💬 پشتیبانی", `https://t.me/${CONFIG.SUPPORT_USERNAME}`, "primary")]], env);
        await sendMsg(chatId, "✅ پیام ارسال شد!", [[btn("🔙 پنل", "admin_panel", "danger")]], env);
        await env.KV.delete(`state_${userId}`); return;
      }
    }
  }

  if (text === "/start" || text.startsWith("/start ")) { await showMain(chatId, msg.from, env); return; }
  if (text === "/admin" || text === "/panel")           { await showAdmin(chatId, userId, env); return; }
  if (text === "/orders" && isAdmin(userId))            { /* handled via admin panel */ return; }

  if (msg.chat.type === "private") await showMain(chatId, msg.from, env);
}

// ============================================================
//  Main Worker
// ============================================================
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Webhook setup endpoint
    if (url.pathname === "/setup") {
      const webhookUrl = `${url.origin}/webhook`;
      const res = await tg("setWebhook", { url: webhookUrl, allowed_updates: ["message", "callback_query"] }, env);
      return new Response(JSON.stringify(res), { headers: { "Content-Type": "application/json" } });
    }

    // Topic setup endpoint
    if (url.pathname === "/setup-topics") {
      await loadTopics(env);
      if (!TOPIC_IDS.orders) await createTopics(env);
      return new Response("Topics ready: " + JSON.stringify(TOPIC_IDS), { headers: { "Content-Type": "application/json" } });
    }

    // Health check
    if (url.pathname === "/") {
      return new Response("✅ Bot is running!", { status: 200 });
    }

    // Webhook handler
    if (url.pathname === "/webhook" && request.method === "POST") {
      try {
        await loadTopics(env);
        const update = await request.json();
        if (update.callback_query) await onCallback(update.callback_query, env);
        else if (update.message)   await onMessage(update.message, env);
      } catch (e) {
        console.error("Error:", e.message);
      }
      return new Response("OK");
    }

    return new Response("Not found", { status: 404 });
  },
};
