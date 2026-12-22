// Бот MegaPestShop: Cloudflare D1 + CRM-адмінка + Редактор каталогу (назва, ціна, фото по file_id).
// Змінні оточення (wrangler.toml / Cloudflare Settings):
// - BOT_TOKEN (Secret)
// - ADMIN_ID (Text, твій числовий Telegram ID)
// - DB (D1 Database binding)

const LINKS = { operator: "", chat: "", channel: "", site: "" };

const CURRENCY = "Ft";
const CITIES = [
  { id: "bp", name: "Budapest" },
  { id: "sz", name: "Szolnok" },
  { id: "gy", name: "Győr" },
  { id: "ke", name: "Kecskemét" },
];
const CITY_MAP = Object.fromEntries(CITIES.map((c) => [c.id, c.name]));

const DEFAULT_PRODUCTS = [
  { id: 0, icon: "🍪", price: 1500, name_uk: "Шоколадне", name_ru: "Шоколадное", name_en: "Chocolate", desc_uk: "Хрустке, зі шматочками шоколаду.", desc_ru: "Хрустящее, с кусочками шоколада.", desc_en: "Crispy with chocolate chunks.", photo_id: "" },
  { id: 1, icon: "🥜", price: 1800, name_uk: "Арахісове", name_ru: "Арахисовое", name_en: "Peanut Butter", desc_uk: "З арахісовою пастою.", desc_ru: "С арахисовой пастой.", desc_en: "Made with creamy peanut butter.", photo_id: "" },
  { id: 2, icon: "🌾", price: 1400, name_uk: "Вівсяне", name_ru: "Овсяное", name_en: "Oatmeal", desc_uk: "З родзинками та корицею.", desc_ru: "С изюмом и корицей.", desc_en: "With raisins and cinnamon.", photo_id: "" },
  { id: 3, icon: "🍋", price: 1900, name_uk: "Лимонне", name_ru: "Лимонное", name_en: "Lemon", desc_uk: "З лимонною глазур'ю.", desc_ru: "С лимонной глазурью.", desc_en: "Topped with lemon glaze.", photo_id: "" },
  { id: 4, icon: "🫚", price: 1700, name_uk: "Імбирне", name_ru: "Имбирное", name_en: "Gingerbread", desc_uk: "Пряне, з медом.", desc_ru: "Пряное, с мёдом.", desc_en: "Spiced with natural honey.", photo_id: "" },
  { id: 5, icon: "🥥", price: 1850, name_uk: "Кокосове", name_ru: "Кокосовое", name_en: "Coconut", desc_uk: "Ніжне, з кокосовою стружкою.", desc_ru: "Нежное, с кокосовой стружкой.", desc_en: "Tender with shredded coconut.", photo_id: "" },
  { id: 6, icon: "🌰", price: 2400, name_uk: "Фісташкове", name_ru: "Фисташковое", name_en: "Pistachio", desc_uk: "З подрібненими фісташками та білим шоколадом.", desc_ru: "С дроблёными фисташками и белым шоколадом.", desc_en: "With crushed pistachios and white chocolate.", photo_id: "" },
  { id: 7, icon: "🍒", price: 2100, name_uk: "Вишневе", name_ru: "Вишнёвое", name_en: "Cherry", desc_uk: "З в'яленою вишнею та темним какао.", desc_ru: "С вяленой вишней и тёмным какао.", desc_en: "With dried cherries and dark cocoa.", photo_id: "" },
  { id: 8, icon: "🍯", price: 1950, name_uk: "Карамельне", name_ru: "Карамельное", name_en: "Salted Caramel", desc_uk: "З м'якою солоною карамеллю.", desc_ru: "С мягкой солёной карамелью.", desc_en: "Filled with soft salted caramel.", photo_id: "" },
  { id: 9, icon: "🍵", price: 2300, name_uk: "Матча", name_ru: "Матча", name_en: "Matcha", desc_uk: "Японський зелений чай матча та білий шоколад.", desc_ru: "Японский зелёный чай матча и белый шоколад.", desc_en: "Japanese matcha green tea and white chocolate.", photo_id: "" },
];

const STATUS_LABELS = {
  new: { uk: "🆕 Нове", ru: "🆕 Новое", en: "🆕 New", icon: "🆕" },
  processing: { uk: "⏳ В роботі", ru: "⏳ В работе", en: "⏳ Processing", icon: "⏳" },
  done: { uk: "✅ Виконано", ru: "✅ Выполнено", en: "✅ Completed", icon: "✅" },
  cancelled: { uk: "❌ Скасовано", ru: "❌ Отменено", en: "❌ Cancelled", icon: "❌" },
};

const T = {
  uk: {
    hello: "Привіт, {name}! 👋\n\nВітаємо тебе у нашому магазині!",
    catalog: "Каталог", operator: "Оператор", profile: "Профіль", chat: "Чат",
    cart: "Кошик", invite: "Запроси друга", channel: "Канал", site: "Сайт",
    price: "Прайс лист", langBtn: "🌐 Вибір мови", chooseLang: "Оберіть мову:",
    back: "⬅️ Назад", home: "🏠 Меню", myOrders: "📦 Мої замовлення",
    noOrders: "У тебе ще немає замовлень.", ordersTitle: "Твої замовлення",
    cityText: "Оберіть ваше місто:", changeCity: "🔄 Змінити місто", cityLabel: "Місто",
    catalogText: "Обери печиво:", add: "➕ Додати в кошик", added: "Додано в кошик ✅",
    max: "Максимум 9 штук одного виду", empty: "Кошик порожній.", total: "Разом",
    order: "✅ Оформити замовлення", clear: "🗑 Очистити",
    ordered: "Замовлення №{n} прийнято! 🎉\n{city}\n\nМенеджер скоро зв'яжеться з тобою. Статус можна відстежувати у Профілі.",
    statusPush: "Статус замовлення №{n} змінено: {status}",
    operatorText: "Маєш питання? Напиши оператору.", write: "✍️ Написати",
    inviteText: "Поділись ботом із другом:", share: "📤 Поділитися",
    soon: "Демо: посилання ще не додано", name: "Ім'я", language: "Мова: українська", pcs: "шт.",
    admin: "👑 Адмін",
  },
  ru: {
    hello: "Привет, {name}! 👋\n\nПриветствуем тебя в нашем магазине!",
    catalog: "Каталог", operator: "Оператор", profile: "Профиль", chat: "Чат",
    cart: "Корзина", invite: "Пригласи друга", channel: "Канал", site: "Сайт",
    price: "Прайс лист", langBtn: "🌐 Выбор языка", chooseLang: "Выберите язык:",
    back: "⬅️ Назад", home: "🏠 Меню", myOrders: "📦 Мои заказы",
    noOrders: "У тебя пока нет заказов.", ordersTitle: "Твои заказы",
    cityText: "Выберите ваш город:", changeCity: "🔄 Сменить город", cityLabel: "Город",
    catalogText: "Выбери печенье:", add: "➕ Добавить в корзину", added: "Добавлено в корзину ✅",
    max: "Максимум 9 штук одного вида", empty: "Корзина пуста.", total: "Итого",
    order: "✅ Оформить заказ", clear: "🗑 Очистить",
    ordered: "Заказ №{n} принят! 🎉\n{city}\n\nМенеджер скоро свяжется с тобой. Статус можно отслеживать в Профиле.",
    statusPush: "Статус заказа №{n} изменён: {status}",
    operatorText: "Есть вопросы? Напиши оператору.", write: "✍️ Написать",
    inviteText: "Поделись ботом с другом:", share: "📤 Поделиться",
    soon: "Демо: ссылка ещё не добавлена", name: "Имя", language: "Язык: русский", pcs: "шт.",
    admin: "👑 Админ",
  },
  en: {
    hello: "Hi, {name}! 👋\n\nWelcome to our store!",
    catalog: "Catalog", operator: "Operator", profile: "Profile", chat: "Chat",
    cart: "Cart", invite: "Invite a friend", channel: "Channel", site: "Site",
    price: "Price list", langBtn: "🌐 Language", chooseLang: "Choose your language:",
    back: "⬅️ Back", home: "🏠 Menu", myOrders: "📦 My orders",
    noOrders: "You have no orders yet.", ordersTitle: "Your orders",
    cityText: "Choose your city:", changeCity: "🔄 Change city", cityLabel: "City",
    catalogText: "Choose your cookie:", add: "➕ Add to cart", added: "Added to cart ✅",
    max: "Maximum 9 pcs per item", empty: "Your cart is empty.", total: "Total",
    order: "✅ Place order", clear: "🗑 Clear",
    ordered: "Order #{n} received! 🎉\n{city}\n\nOur manager will contact you soon. Track status in your Profile.",
    statusPush: "Order #{n} status updated: {status}",
    operatorText: "Have questions? Message the operator.", write: "✍️ Message",
    inviteText: "Share the bot with a friend:", share: "📤 Share",
    soon: "Demo: link not added yet", name: "Name", language: "Language: English", pcs: "pcs",
    admin: "👑 Admin",
  },
};

const EMPTY = "0".repeat(DEFAULT_PRODUCTS.length);
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function api(token, method, body = {}) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function getProducts(db) {
  if (!db) return DEFAULT_PRODUCTS;
  try {
    const res = await db.prepare("SELECT * FROM products ORDER BY id ASC").all();
    if (res.results && res.results.length > 0) return res.results;
    for (const p of DEFAULT_PRODUCTS) {
      await db.prepare(
        "INSERT OR IGNORE INTO products (id, icon, price, name_uk, name_ru, name_en, desc_uk, desc_ru, desc_en, photo_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(p.id, p.icon, p.price, p.name_uk, p.name_ru, p.name_en, p.desc_uk, p.desc_ru, p.desc_en, p.photo_id).run();
    }
    return DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

function buildItemsFromCart(cart, lang, products) {
  return products.flatMap((p, i) => {
    const qty = Number(cart[i]);
    if (!qty) return [];
    return [{ idx: i, icon: p.icon, name: p[`name_${lang}`], qty, price: p.price, sum: p.price * qty }];
  });
}

function formatOrderCard(row) {
  const items = JSON.parse(row.items_json || "[]");
  const itemsTxt = items.map((it) => `${it.icon} ${it.name} × ${it.qty} = ${it.sum} ${CURRENCY}`).join("\n");
  const uLabel = row.username ? `@${row.username}` : `<a href="tg://user?id=${row.user_id}">${esc(row.first_name || row.user_id)}</a>`;
  const st = STATUS_LABELS[row.status]?.uk || row.status;
  const ct = CITY_MAP[row.city] || "—";
  return `📦 <b>Замовлення #${row.id}</b>\nСтатус: <b>${st}</b>\n\n👤 Клієнт: ${uLabel} (<code>${row.user_id}</code>)\n📍 Місто: <b>${ct}</b>\n\n<b>Товари:</b>\n${itemsTxt}\n\n<b>Разом: ${row.total} ${CURRENCY}</b>`;
}

function adminOrderKeyboard(orderId, currentStatus, withNav = false) {
  const kb = [];
  const row = [];
  if (currentStatus !== "processing") row.push({ text: "⏳ В роботу", callback_data: `adm|st:${orderId}:processing:${withNav ? 1 : 0}` });
  if (currentStatus !== "done") row.push({ text: "✅ Виконано", callback_data: `adm|st:${orderId}:done:${withNav ? 1 : 0}` });
  if (currentStatus !== "cancelled") row.push({ text: "❌ Скасувати", callback_data: `adm|st:${orderId}:cancelled:${withNav ? 1 : 0}` });
  if (row.length) kb.push(row);
  if (withNav) {
    kb.push([
      { text: "⬅️ До замовлень", callback_data: "adm|orders" },
      { text: "👑 Адмін", callback_data: "adm|home" },
    ]);
  }
  return kb;
}

async function renderAdminScreen(db, cmd, arg, products) {
  if (!db) {
    return {
      text: "👑 <b>Адмін-панель</b>\n\nБаза даних D1 не підключена.",
      keyboard: [[{ text: "🏠 Меню", callback_data: "uk||" + EMPTY + "|home" }]],
    };
  }

  if (cmd === "orders") {
    const res = await db.prepare(
      "SELECT o.id, o.city, o.total, o.status, u.first_name, u.username FROM orders o LEFT JOIN users u ON o.user_id = u.id ORDER BY o.id DESC LIMIT 20"
    ).all();
    const rows = res.results || [];
    const kb = rows.map((o) => {
      const ic = STATUS_LABELS[o.status]?.icon || "📦";
      const ct = CITY_MAP[o.city] || "—";
      const u = o.first_name || (o.username ? `@${o.username}` : "Клієнт");
      return [{ text: `${ic} #${o.id} · ${o.total} ${CURRENCY} · ${ct} (${u})`, callback_data: `adm|order:${o.id}` }];
    });
    kb.push([{ text: "🔄 Оновити", callback_data: "adm|orders" }, { text: "⬅️ Назад", callback_data: "adm|home" }]);
    return {
      text: rows.length
        ? `📦 <b>Усі замовлення (${rows.length})</b>\n\nНатисни на будь-яке, щоб подивитись товари та змінити статус:`
        : "📦 <b>Замовлення</b>\n\nЗамовлень ще немає.",
      keyboard: kb,
    };
  }

  if (cmd === "order") {
    const orderId = Number(arg);
    const row = await db.prepare(
      "SELECT o.id, o.user_id, o.city, o.items_json, o.total, o.status, u.first_name, u.username, u.lang FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?"
    ).bind(orderId).first();
    if (!row) {
      return { text: `Замовлення #${orderId} не знайдено.`, keyboard: [[{ text: "⬅️ До замовлень", callback_data: "adm|orders" }]] };
    }
    return { text: formatOrderCard(row), keyboard: adminOrderKeyboard(row.id, row.status, true) };
  }

  if (cmd === "users") {
    const res = await db.prepare(
      `SELECT u.id, u.first_name, u.username, u.city,
              COUNT(o.id) as ord_cnt,
              COALESCE(SUM(o.total), 0) as ord_sum
       FROM users u
       LEFT JOIN orders o ON u.id = o.user_id
       GROUP BY u.id
       ORDER BY ord_cnt DESC, u.rowid DESC
       LIMIT 25`
    ).all();
    const rows = res.results || [];
    const kb = rows.map((u) => {
      const name = u.first_name || (u.username ? `@${u.username}` : String(u.id));
      const sumTxt = u.ord_cnt > 0 ? `${u.ord_cnt} зам. · ${u.ord_sum} ${CURRENCY}` : "0 зам.";
      return [{ text: `👤 ${name} · ${sumTxt}`, callback_data: `adm|user:${u.id}` }];
    });
    kb.push([{ text: "🔄 Оновити", callback_data: "adm|users" }, { text: "⬅️ Назад", callback_data: "adm|home" }]);
    return {
      text: rows.length
        ? `👥 <b>Клієнти (${rows.length})</b>\n\nНатисни на клієнта, щоб відкрити профіль та його замовлення:`
        : "👥 <b>Клієнти</b>\n\nКлієнтів ще немає.",
      keyboard: kb,
    };
  }

  if (cmd === "user") {
    const uid = Number(arg);
    const u = await db.prepare("SELECT id, first_name, username, lang, city FROM users WHERE id = ?").bind(uid).first();
    if (!u) return { text: "Клієнта не знайдено.", keyboard: [[{ text: "⬅️ До клієнтів", callback_data: "adm|users" }]] };
    const oRes = await db.prepare("SELECT id, city, total, status FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 15").bind(uid).all();
    const orders = oRes.results || [];
    const totalSum = orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const uName = u.username ? `@${u.username}` : esc(u.first_name || u.id);
    const ct = CITY_MAP[u.city] || "не вибрано";
    const text = `👤 <b>Картка клієнта</b>\n\nІм'я: <b>${esc(u.first_name || "—")}</b>\nUsername: ${uName}\nID: <code>${u.id}</code>\nМова: <b>${(u.lang || "uk").toUpperCase()}</b>\nМісто: <b>${ct}</b>\n\n📦 Замовлень: <b>${orders.length}</b> на суму <b>${totalSum} ${CURRENCY}</b>`;
    const kb = [[{ text: "✍️ Написати клієнту", url: u.username ? `https://t.me/${u.username}` : `tg://user?id=${u.id}` }]];
    for (const o of orders) {
      const ic = STATUS_LABELS[o.status]?.icon || "📦";
      kb.push([{ text: `${ic} #${o.id} · ${o.total} ${CURRENCY} · ${CITY_MAP[o.city] || "—"}`, callback_data: `adm|order:${o.id}` }]);
    }
    kb.push([{ text: "⬅️ До клієнтів", callback_data: "adm|users" }, { text: "👑 Адмін", callback_data: "adm|home" }]);
    return { text, keyboard: kb };
  }

  // Редактор каталогу — список товарів
  if (cmd === "cat") {
    const kb = products.map((p) => [
      { text: `${p.icon} ${p.name_uk} · ${p.price} ${CURRENCY} ${p.photo_id ? "🖼" : ""}`, callback_data: `adm|prod:${p.id}` },
    ]);
    kb.push([{ text: "⬅️ Назад", callback_data: "adm|home" }]);
    return {
      text: `📝 <b>Редактор каталогу</b>\n\nОбери товар, щоб змінити назву, ціну або фото:`,
      keyboard: kb,
    };
  }

  // Редактор каталогу — картка конкретного товару
  if (cmd === "prod") {
    const p = products.find((x) => Number(x.id) === Number(arg));
    if (!p) return { text: "Товар не знайдено.", keyboard: [[{ text: "⬅️ До каталогу", callback_data: "adm|cat" }]] };
    const photoTxt = p.photo_id ? "✅ Додано" : "❌ Немає";
    return {
      photo: p.photo_id || undefined,
      text: `📝 <b>Редагування товару #${p.id}</b>\n\n${p.icon} <b>${esc(p.name_uk)}</b>\n💰 Ціна: <b>${p.price} ${CURRENCY}</b>\n🖼 Фото: <b>${photoTxt}</b>\n\nОпис: ${esc(p.desc_uk)}`,
      keyboard: [
        [{ text: "✏️ Назва", callback_data: `adm|edit:name:${p.id}` }, { text: "💰 Ціна", callback_data: `adm|edit:price:${p.id}` }],
        [{ text: "🖼 Змінити фото", callback_data: `adm|edit:photo:${p.id}` }],
        [{ text: "⬅️ До списку", callback_data: "adm|cat" }, { text: "👑 Адмін", callback_data: "adm|home" }],
      ],
    };
  }

  // Головний екран адмінки
  const uCnt = await db.prepare("SELECT COUNT(*) as c FROM users").first();
  const oStat = await db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(total), 0) as s FROM orders").first();
  const newCnt = await db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'new'").first();
  const procCnt = await db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'processing'").first();

  const totalOrders = Number(oStat?.c || 0);
  const totalSum = Number(oStat?.s || 0);
  const avgCheck = totalOrders > 0 ? Math.round(totalSum / totalOrders) : 0;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  return {
    text:
      `👑 <b>АДМІН-ПАНЕЛЬ · MegaPestShop</b>\n` +
      `<code>━━━━━━━━━━━━━━━━━━━━━━━━━━</code>\n\n` +
      `<blockquote>` +
      `<b>📊 СТАТИСТИКА</b>\n` +
      `👥 Клієнтів у базі: <b>${uCnt?.c || 0}</b>\n` +
      `📦 Всього замовлень: <b>${totalOrders}</b>\n` +
      `🆕 Нових: <b>${newCnt?.c || 0}</b>  •  ⏳ В роботі: <b>${procCnt?.c || 0}</b>` +
      `</blockquote>\n\n` +
      `<blockquote>` +
      `<b>💰 ФІНАНСИ</b>\n` +
      `💵 Загальна каса: <b>${fmt(totalSum)} ${CURRENCY}</b>\n` +
      `📈 Середній чек: <b>${fmt(avgCheck)} ${CURRENCY}</b>` +
      `</blockquote>\n\n` +
      `<code>━━━━━━━━━━━━━━━━━━━━━━━━━━</code>\n` +
      `👇 <i>Оберіть розділ для керування:</i>`,
    keyboard: [
      [{ text: `📦 Замовлення (${totalOrders})`, callback_data: "adm|orders" }, { text: `👥 Клієнти (${uCnt?.c || 0})`, callback_data: "adm|users" }],
      [{ text: "📝 Редактор каталогу", callback_data: "adm|cat" }],
      [{ text: "🔄 Оновити", callback_data: "adm|home" }, { text: "🏠 Меню", callback_data: `uk||${EMPTY}|home` }],
    ],
  };
}

function render(screen, { lang, city, cart, user, username, isAdmin, orders, orderResult, products }) {
  const t = T[lang];
  const btn = (text, action, c = cart, l = lang, ct = city) => ({
    text,
    callback_data: `${l}|${ct}|${c}|${action}`,
  });
  const link = (text, url) => (url ? { text, url } : btn(text, "soon"));
  const home = [btn(t.home, "home")];
  const count = [...cart].reduce((sum, q) => sum + Number(q), 0);
  const total = products.reduce((sum, p, i) => sum + p.price * Number(cart[i] || 0), 0);
  const cityName = CITY_MAP[city] || "";
  const [name, arg] = screen.split(":");

  switch (name) {
    case "lang":
      return {
        text: `🌐 <b>${t.chooseLang}</b>`,
        keyboard: [
          [btn("🇺🇦 Українська", "home", cart, "uk")],
          [btn("🇷🇺 Русский", "home", cart, "ru")],
          [btn("🇬🇧 English", "home", cart, "en")],
          home,
        ],
      };
    case "cities":
      return {
        text: `📍 <b>${t.catalog}</b>\n\n${t.cityText}`,
        keyboard: [
          [btn(`📍 ${CITIES[0].name}`, "catalog", cart, lang, CITIES[0].id), btn(`📍 ${CITIES[1].name}`, "catalog", cart, lang, CITIES[1].id)],
          [btn(`📍 ${CITIES[2].name}`, "catalog", cart, lang, CITIES[2].id), btn(`📍 ${CITIES[3].name}`, "catalog", cart, lang, CITIES[3].id)],
          home,
        ],
      };
    case "catalog":
      if (!cityName) return render("cities", { lang, city, cart, user, username, isAdmin, products });
      return {
        text: `📍 <b>${cityName}</b> — ${t.catalogText}`,
        keyboard: [
          ...products.map((p, i) => [btn(`${p.icon} ${p[`name_${lang}`]} · ${p.price} ${CURRENCY}`, `item:${i}`)]),
          [btn(`🛒 ${t.cart} (${count})`, "cart")],
          [btn(t.changeCity, "cities"), btn(t.home, "home")],
        ],
      };
    case "item": {
      const p = products[Number(arg)];
      const header = cityName ? `📍 ${cityName}\n` : "";
      return {
        photo: p.photo_id || undefined,
        text: `${header}${p.icon} <b>${esc(p[`name_${lang}`])}</b>\n\n${esc(p[`desc_${lang}`])}\n\n<b>${p.price} ${CURRENCY}</b>\n🛒 ${cart[Number(arg)] || 0} ${t.pcs}`,
        keyboard: [[btn(t.add, `add:${arg}`)], [btn(t.back, "catalog"), btn(`🛒 ${t.cart} (${count})`, "cart")]],
      };
    }
    case "cart": {
      if (!count) return { text: `🛒 <b>${t.cart}</b>\n\n${t.empty}`, keyboard: [[btn(`🍪 ${t.catalog}`, cityName ? "catalog" : "cities")], home] };
      const lines = products.flatMap((p, i) =>
        (cart[i] || "0") === "0" ? [] : [`${p.icon} ${p[`name_${lang}`]} × ${cart[i]} = ${p.price * cart[i]} ${CURRENCY}`]);
      const cityLine = cityName ? `📍 ${t.cityLabel}: <b>${cityName}</b>\n\n` : "";
      return {
        text: `🛒 <b>${t.cart}</b>\n\n${cityLine}${lines.join("\n")}\n\n<b>${t.total}: ${total} ${CURRENCY}</b>`,
        keyboard: [[btn(t.order, "order")], [btn(t.clear, "cart", EMPTY), btn(`🍪 ${t.catalog}`, cityName ? "catalog" : "cities")], home],
      };
    }
    case "order": {
      const cityLine = orderResult?.cityName ? `📍 ${t.cityLabel}: <b>${orderResult.cityName}</b>` : "";
      return {
        text: t.ordered.replace("{n}", orderResult?.id ?? "—").replace("{city}", cityLine),
        keyboard: [[btn(t.myOrders, "orders", EMPTY)], home],
      };
    }
    case "orders": {
      if (!orders?.length) return { text: `📦 <b>${t.ordersTitle}</b>\n\n${t.noOrders}`, keyboard: [[btn(`🍪 ${t.catalog}`, cityName ? "catalog" : "cities")], home] };
      const list = orders.map((o) => {
        const items = JSON.parse(o.items_json || "[]");
        const itemsTxt = items.map((it) => `${it.icon} ${it.name} × ${it.qty}`).join(", ");
        return `<b>#${o.id}</b> · ${STATUS_LABELS[o.status]?.[lang] || o.status}\n📍 ${CITY_MAP[o.city] || "—"} | <b>${o.total} ${CURRENCY}</b>\n${itemsTxt}`;
      }).join("\n\n");
      return { text: `📦 <b>${t.ordersTitle}</b>\n\n${list}`, keyboard: [[btn(`👤 ${t.profile}`, "profile")], home] };
    }
    case "profile":
      return {
        text: `👤 <b>${t.profile}</b>\n\n${t.name}: ${esc(user.first_name)}\nID: <code>${user.id}</code>\n${cityName ? `📍 ${t.cityLabel}: ${cityName}\n` : ""}${t.language}\n${t.cart}: ${count} ${t.pcs}`,
        keyboard: [[btn(t.myOrders, "orders")], [btn(`🛒 ${t.cart}`, "cart")], home],
      };
        case "price": {
      const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
      const rows = products.map((p) => {
        const name = p[`name_${lang}`];
        const pad = Math.max(1, 18 - name.length);
        return `${p.icon} <code>${esc(name)}${" ".repeat(pad)}${fmt(p.price)} ${CURRENCY}</code>`;
      });
      return {
        text:
          `💰 <b>${t.price.toUpperCase()} · MegaPestShop</b>\n` +
          `<code>━━━━━━━━━━━━━━━━━━━━━━━━━━</code>\n\n` +
          `<blockquote>${rows.join("\n")}</blockquote>\n\n` +
          `<code>━━━━━━━━━━━━━━━━━━━━━━━━━━</code>\n` +
          `📍 <i>Budapest · Szolnok · Győr · Kecskemét</i>`,
        keyboard: [[btn(`🍪 ${t.catalog}`, cityName ? "catalog" : "cities")], home],
      };
    }
    case "operator":
      return { text: `🖥 <b>${t.operator}</b>\n\n${t.operatorText}`, keyboard: [[link(t.write, LINKS.operator)], home] };
    case "invite": {
      const url = `https://t.me/${username}`;
      return { text: `🤝 <b>${t.invite}</b>\n\n${t.inviteText}\n${url}`, keyboard: [[{ text: t.share, url: `https://t.me/share/url?url=${encodeURIComponent(url)}` }], home] };
    }
    default: {
      const kb = [
        [btn(`🍪 ${t.catalog}`, "cities")],
        [btn(`👤 ${t.profile}`, "profile"), btn(`🛒 ${t.cart}${count ? ` (${count})` : ""}`, "cart")],
        [btn(`🖥 ${t.operator}`, "operator")],
        [link(`💬 ${t.chat}`, LINKS.chat), link(`📣 ${t.channel}`, LINKS.channel), link(`🌐 ${t.site}`, LINKS.site)],
        [btn(`💰 ${t.price}`, "price")],
        [btn(`🤝 ${t.invite}`, "invite"), btn(t.langBtn, "lang")],
      ];
      if (isAdmin) kb.push([{ text: t.admin, callback_data: "adm|home" }]);
      return { text: t.hello.replace("{name}", () => esc(user.first_name)), keyboard: kb };
    }
  }
}

// Універсальна відправка/редагування (вміє коректно перемикатись між текстом і фото)
async function sendOrEditView(token, chatId, messageId, isQuery, view) {
  const reply_markup = { inline_keyboard: view.keyboard };
  if (view.photo) {
    if (isQuery) {
      const res = await api(token, "editMessageMedia", {
        chat_id: chatId,
        message_id: messageId,
        media: { type: "photo", media: view.photo, caption: view.text, parse_mode: "HTML" },
        reply_markup,
      });
      if (res.ok || res.description?.includes("not modified")) return;
      await api(token, "deleteMessage", { chat_id: chatId, message_id: messageId });
    }
    return api(token, "sendPhoto", { chat_id: chatId, photo: view.photo, caption: view.text, parse_mode: "HTML", reply_markup });
  }
  if (isQuery) {
    const res = await api(token, "editMessageText", { chat_id: chatId, message_id: messageId, text: view.text, parse_mode: "HTML", reply_markup });
    if (res.ok || res.description?.includes("not modified")) return;
    await api(token, "deleteMessage", { chat_id: chatId, message_id: messageId });
  }
  return api(token, "sendMessage", { chat_id: chatId, text: view.text, parse_mode: "HTML", reply_markup });
}

export async function handleUpdate(env, update) {
  const token = env.BOT_TOKEN?.trim();
  const db = env.DB;
  const adminId = String(env.ADMIN_ID || "").trim();
  const query = update.callback_query;
  const message = query?.message ?? update.message;
  if (!message || message.chat.type !== "private") return;

  const user = query?.from ?? message.from;
  const isAdmin = adminId && String(user.id) === adminId;
  const products = await getProducts(db);

  // Обробка вводу від адміна (нова назва / ціна / фото)
  if (isAdmin && !query && db && (message.text || message.photo)) {
    const txt = (message.text || "").trim();
    if (txt === "/start") {
      await db.prepare("UPDATE users SET admin_state = '' WHERE id = ?").bind(user.id).run();
    } else {
      const uRow = await db.prepare("SELECT admin_state FROM users WHERE id = ?").bind(user.id).first();
      const state = uRow?.admin_state || "";
      if (state.startsWith("edit:")) {
        const [, field, prodIdStr] = state.split(":");
        const prodId = Number(prodIdStr);

        if (field === "photo" && message.photo) {
          const fileId = message.photo[message.photo.length - 1].file_id;
          await db.prepare("UPDATE products SET photo_id = ? WHERE id = ?").bind(fileId, prodId).run();
          await db.prepare("UPDATE users SET admin_state = '' WHERE id = ?").bind(user.id).run();
          const updated = await getProducts(db);
          const view = await renderAdminScreen(db, "prod", prodId, updated);
          await sendOrEditView(token, message.chat.id, null, false, view);
          return;
        }
        if (field === "price" && txt) {
          const num = parseInt(txt.replace(/\D/g, ""), 10);
          if (!num || num <= 0) {
            return api(token, "sendMessage", { chat_id: message.chat.id, text: "Введи коректне число (наприклад: 1900)." });
          }
          await db.prepare("UPDATE products SET price = ? WHERE id = ?").bind(num, prodId).run();
          await db.prepare("UPDATE users SET admin_state = '' WHERE id = ?").bind(user.id).run();
          const updated = await getProducts(db);
          const view = await renderAdminScreen(db, "prod", prodId, updated);
          await sendOrEditView(token, message.chat.id, null, false, view);
          return;
        }
        if (field === "name" && txt) {
          await db.prepare("UPDATE products SET name_uk = ?, name_ru = ?, name_en = ? WHERE id = ?").bind(txt, txt, txt, prodId).run();
          await db.prepare("UPDATE users SET admin_state = '' WHERE id = ?").bind(user.id).run();
          const updated = await getProducts(db);
          const view = await renderAdminScreen(db, "prod", prodId, updated);
          await sendOrEditView(token, message.chat.id, null, false, view);
          return;
        }
      }
    }
  }

  // Уся логіка інтерактивної адмін-панелі (adm|...)
  if (query && query.data?.startsWith("adm|")) {
    if (!isAdmin) return api(token, "answerCallbackQuery", { callback_query_id: query.id, text: "Доступ заборонено", show_alert: true });
    const parts = query.data.split("|")[1].split(":");
    const cmd = parts[0];

    if (cmd === "edit" && db) {
      const field = parts[1], prodId = parts[2];
      await db.prepare("UPDATE users SET admin_state = ? WHERE id = ?").bind(`edit:${field}:${prodId}`, user.id).run();
      await api(token, "answerCallbackQuery", { callback_query_id: query.id });
      const prompts = {
        name: "✏️ Надішли нову <b>назву</b> товару:",
        price: `💰 Надішли нову <b>ціну</b> в ${CURRENCY} (тільки число):`,
        photo: "🖼 Просто <b>скинь фотографію</b> цього товару прямо сюди в чат:",
      };
      return sendOrEditView(token, message.chat.id, message.message_id, true, {
        text: prompts[field] || "Надішли нове значення:",
        keyboard: [[{ text: "❌ Скасувати", callback_data: `adm|cancel:${prodId}` }]],
      });
    }

    if (cmd === "cancel" && db) {
      await db.prepare("UPDATE users SET admin_state = '' WHERE id = ?").bind(user.id).run();
      await api(token, "answerCallbackQuery", { callback_query_id: query.id });
      const view = await renderAdminScreen(db, "prod", parts[1], products);
      return sendOrEditView(token, message.chat.id, message.message_id, true, view);
    }

    if (cmd === "st" && db) {
      const orderId = Number(parts[1]), newStatus = parts[2], withNav = parts[3] === "1";
      if (STATUS_LABELS[newStatus]) {
        await db.prepare("UPDATE orders SET status = ? WHERE id = ?").bind(newStatus, orderId).run();
        const row = await db.prepare("SELECT o.id, o.user_id, o.city, o.items_json, o.total, o.status, u.first_name, u.username, u.lang FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?").bind(orderId).first();
        if (row) {
          await api(token, "editMessageText", {
            chat_id: message.chat.id,
            message_id: message.message_id,
            parse_mode: "HTML",
            text: formatOrderCard(row),
            reply_markup: { inline_keyboard: adminOrderKeyboard(row.id, newStatus, withNav) },
          });
          const cLang = T[row.lang] ? row.lang : "uk";
          await api(token, "sendMessage", {
            chat_id: row.user_id,
            text: T[cLang].statusPush.replace("{n}", row.id).replace("{status}", STATUS_LABELS[newStatus][cLang]),
            parse_mode: "HTML",
          });
        }
        return api(token, "answerCallbackQuery", { callback_query_id: query.id, text: `Оновлено: ${STATUS_LABELS[newStatus].uk}` });
      }
    }

    await api(token, "answerCallbackQuery", { callback_query_id: query.id });
    const view = await renderAdminScreen(db, cmd, parts[1], products);
    return sendOrEditView(token, message.chat.id, message.message_id, true, view);
  }

  let lang = "uk", city = "", cart = EMPTY, screen = "home", notice;
  if (query) {
    const [l, ct, c, action = "home"] = (query.data ?? "").split("|");
    if (T[l]) lang = l;
    if (CITY_MAP[ct]) city = ct;
    if (c?.length === products.length && /^\d+$/.test(c)) cart = c;
    screen = action;
    if (action === "soon") return api(token, "answerCallbackQuery", { callback_query_id: query.id, text: T[lang].soon, show_alert: true });
    const [name, arg] = action.split(":");
    if ((name === "add" || name === "item") && !products[Number(arg)]) screen = city ? "catalog" : "cities";
    else if (name === "add") {
      const i = Number(arg), qty = Number(cart[i] || 0);
      notice = qty < 9 ? T[lang].added : T[lang].max;
      if (qty < 9) cart = cart.slice(0, i) + (qty + 1) + cart.slice(i + 1);
      screen = `item:${i}`;
    }
    await api(token, "answerCallbackQuery", { callback_query_id: query.id, text: notice });
  } else if (user.language_code === "ru") lang = "ru";
  else if (user.language_code === "en") lang = "en";

  if (db) {
    await db.prepare(`INSERT INTO users (id, first_name, username, lang, city) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET first_name=excluded.first_name, username=excluded.username, lang=excluded.lang, city=CASE WHEN excluded.city!='' THEN excluded.city ELSE users.city END`)
      .bind(user.id, user.first_name || "", user.username || "", lang, city).run();
  }

  let orderResult, orders;
  if (screen === "order") {
    const items = buildItemsFromCart(cart, lang, products);
    const total = items.reduce((s, it) => s + it.sum, 0);
    if (!items.length) screen = "cart";
    else if (db) {
      const ins = await db.prepare("INSERT INTO orders (user_id, city, items_json, total, status) VALUES (?, ?, ?, ?, 'new')").bind(user.id, city, JSON.stringify(items), total).run();
      const orderId = ins.meta?.last_row_id, cityName = CITY_MAP[city] || "—";
      orderResult = { id: orderId, cityName }; cart = EMPTY;
      if (adminId) {
        const fakeRow = { id: orderId, user_id: user.id, first_name: user.first_name, username: user.username, city, items_json: JSON.stringify(items), total, status: "new" };
        await api(token, "sendMessage", {
          chat_id: adminId,
          parse_mode: "HTML",
          text: `🆕 ${formatOrderCard(fakeRow)}`,
          reply_markup: { inline_keyboard: adminOrderKeyboard(orderId, "new", true) },
        });
      }
    }
  } else if (screen === "orders" && db) {
    orders = (await db.prepare("SELECT id, city, items_json, total, status FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 10").bind(user.id).all()).results || [];
  }

  const username = screen === "invite" ? (await api(token, "getMe")).result?.username : undefined;
  const view = render(screen, { lang, city, cart, user, username, isAdmin, orders, orderResult, products });
  await sendOrEditView(token, message.chat.id, message.message_id, Boolean(query), view);
}

async function webhookSecret(token) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`webhook:${token}`));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const token = env.BOT_TOKEN?.trim(), url = new URL(request.url);
    const reply = (text, status = 200) => new Response(text, { status, headers: { "content-type": "text/plain; charset=utf-8" } });
    if (!token) return reply("Немає BOT_TOKEN", 500);
    if (request.method === "GET" && url.pathname === "/setup") {
      const res = await api(token, "setWebhook", { url: `${url.origin}/webhook`, secret_token: await webhookSecret(token), allowed_updates: ["message", "callback_query"] });
      if (!res.ok) return reply(`Помилка Telegram: ${res.description}`, 502);
      await api(token, "setMyCommands", { commands: [{ command: "start", description: "Головне меню" }] });
      return reply("Готово!");
    }
    if (request.method === "POST" && url.pathname === "/webhook") {
      if (request.headers.get("x-telegram-bot-api-secret-token") !== (await webhookSecret(token))) return reply("Forbidden", 403);
      try { await handleUpdate(env, await request.json()); } catch (err) { console.error(err); }
      return reply("ok");
    }
    return reply("Бот працює. Відкрий /setup");
  },
};
