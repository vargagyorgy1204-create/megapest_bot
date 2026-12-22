// Бот MegaPestShop з базою Cloudflare D1 (binding: DB) та інтерактивною CRM-адмінкою.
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

const PRODUCTS = [
  { icon: "🍪", price: 1500, uk: "Шоколадне", ru: "Шоколадное", en: "Chocolate", ukText: "Хрустке, зі шматочками шоколаду.", ruText: "Хрустящее, с кусочками шоколада.", enText: "Crispy with chocolate chunks." },
  { icon: "🥜", price: 1800, uk: "Арахісове", ru: "Арахисовое", en: "Peanut Butter", ukText: "З арахісовою пастою.", ruText: "С арахисовой пастой.", enText: "Made with creamy peanut butter." },
  { icon: "🌾", price: 1400, uk: "Вівсяне", ru: "Овсяное", en: "Oatmeal", ukText: "З родзинками та корицею.", ruText: "С изюмом и корицей.", enText: "With raisins and cinnamon." },
  { icon: "🍋", price: 1900, uk: "Лимонне", ru: "Лимонное", en: "Lemon", ukText: "З лимонною глазур'ю.", ruText: "С лимонной глазурью.", enText: "Topped with lemon glaze." },
  { icon: "🫚", price: 1700, uk: "Імбирне", ru: "Имбирное", en: "Gingerbread", ukText: "Пряне, з медом.", ruText: "Пряное, с мёдом.", enText: "Spiced with natural honey." },
  { icon: "🥥", price: 1850, uk: "Кокосове", ru: "Кокосовое", en: "Coconut", ukText: "Ніжне, з кокосовою стружкою.", ruText: "Нежное, с кокосовой стружкой.", enText: "Tender with shredded coconut." },
  { icon: "🌰", price: 2400, uk: "Фісташкове", ru: "Фисташковое", en: "Pistachio", ukText: "З подрібненими фісташками та білим шоколадом.", ruText: "С дроблёными фисташками и белым шоколадом.", enText: "With crushed pistachios and white chocolate." },
  { icon: "🍒", price: 2100, uk: "Вишневе", ru: "Вишнёвое", en: "Cherry", ukText: "З в'яленою вишнею та темним какао.", ruText: "С вяленой вишней и тёмным какао.", enText: "With dried cherries and dark cocoa." },
  { icon: "🍯", price: 1950, uk: "Карамельне", ru: "Карамельное", en: "Salted Caramel", ukText: "З м'якою солоною карамеллю.", ruText: "С мягкой солёной карамелью.", enText: "Filled with soft salted caramel." },
  { icon: "🍵", price: 2300, uk: "Матча", ru: "Матча", en: "Matcha", ukText: "Японський зелений чай матча та білий шоколад.", ruText: "Японский зелёный чай матча и белый шоколад.", enText: "Japanese matcha green tea and white chocolate." },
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

const EMPTY = "0".repeat(PRODUCTS.length);
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function api(token, method, body = {}) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

function buildItemsFromCart(cart, lang) {
  return PRODUCTS.flatMap((p, i) => {
    const qty = Number(cart[i]);
    if (!qty) return [];
    return [{ idx: i, icon: p.icon, name: p[lang], qty, price: p.price, sum: p.price * qty }];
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

async function renderAdminScreen(db, cmd, arg) {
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
      return {
        text: `Замовлення #${orderId} не знайдено.`,
        keyboard: [[{ text: "⬅️ До замовлень", callback_data: "adm|orders" }]],
      };
    }
    return {
      text: formatOrderCard(row),
      keyboard: adminOrderKeyboard(row.id, row.status, true),
    };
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
    const u = await db.prepare("SELECT id, first_name, username, lang, city, created_at FROM users WHERE id = ?").bind(uid).first();
    if (!u) {
      return {
        text: "Клієнта не знайдено.",
        keyboard: [[{ text: "⬅️ До клієнтів", callback_data: "adm|users" }]],
      };
    }
    const oRes = await db.prepare("SELECT id, city, total, status FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 15").bind(uid).all();
    const orders = oRes.results || [];
    const totalSum = orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const uName = u.username ? `@${u.username}` : esc(u.first_name || u.id);
    const ct = CITY_MAP[u.city] || "не вибрано";
    const text = `👤 <b>Картка клієнта</b>\n\nІм'я: <b>${esc(u.first_name || "—")}</b>\nUsername: ${uName}\nID: <code>${u.id}</code>\nМова: <b>${(u.lang || "uk").toUpperCase()}</b>\nМісто: <b>${ct}</b>\n\n📦 Замовлень: <b>${orders.length}</b> на суму <b>${totalSum} ${CURRENCY}</b>`;

    const kb = [];
    kb.push([{ text: "✍️ Написати клієнту", url: u.username ? `https://t.me/${u.username}` : `tg://user?id=${u.id}` }]);
    for (const o of orders) {
      const ic = STATUS_LABELS[o.status]?.icon || "📦";
      kb.push([{ text: `${ic} #${o.id} · ${o.total} ${CURRENCY} · ${CITY_MAP[o.city] || "—"}`, callback_data: `adm|order:${o.id}` }]);
    }
    kb.push([{ text: "⬅️ До клієнтів", callback_data: "adm|users" }, { text: "👑 Адмін", callback_data: "adm|home" }]);
    return { text, keyboard: kb };
  }

  // Головний екран адмінки (home)
  const uCnt = await db.prepare("SELECT COUNT(*) as c FROM users").first();
  const oStat = await db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(total), 0) as s FROM orders").first();
  const newCnt = await db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'new'").first();
  const procCnt = await db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'processing'").first();

  return {
    text: `👑 <b>Адмін-панель (CRM)</b>\n\n👥 Всього клієнтів: <b>${uCnt?.c || 0}</b>\n📦 Всього замовлень: <b>${oStat?.c || 0}</b>\n🆕 Нових: <b>${newCnt?.c || 0}</b> | ⏳ В роботі: <b>${procCnt?.c || 0}</b>\n💰 Загальна каса: <b>${oStat?.s || 0} ${CURRENCY}</b>\n\nОбери розділ:`,
    keyboard: [
      [{ text: `📦 Замовлення (${oStat?.c || 0})`, callback_data: "adm|orders" }, { text: `👥 Клієнти (${uCnt?.c || 0})`, callback_data: "adm|users" }],
      [{ text: "🔄 Оновити", callback_data: "adm|home" }, { text: "🏠 Меню", callback_data: `uk||${EMPTY}|home` }],
    ],
  };
}

function render(screen, { lang, city, cart, user, username, isAdmin, orders, orderResult }) {
  const t = T[lang];
  const btn = (text, action, c = cart, l = lang, ct = city) => ({
    text,
    callback_data: `${l}|${ct}|${c}|${action}`,
  });
  const link = (text, url) => (url ? { text, url } : btn(text, "soon"));
  const home = [btn(t.home, "home")];
  const count = [...cart].reduce((sum, q) => sum + Number(q), 0);
  const total = PRODUCTS.reduce((sum, p, i) => sum + p.price * Number(cart[i]), 0);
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
      if (!cityName) return render("cities", { lang, city, cart, user, username, isAdmin });
      return {
        text: `📍 <b>${cityName}</b> — ${t.catalogText}`,
        keyboard: [
          ...PRODUCTS.map((p, i) => [btn(`${p.icon} ${p[lang]} · ${p.price} ${CURRENCY}`, `item:${i}`)]),
          [btn(`🛒 ${t.cart} (${count})`, "cart")],
          [btn(t.changeCity, "cities"), btn(t.home, "home")],
        ],
      };
    case "item": {
      const p = PRODUCTS[arg];
      const header = cityName ? `📍 ${cityName}\n` : "";
      return {
        text: `${header}${p.icon} <b>${p[lang]}</b>\n\n${p[lang + "Text"]}\n\n${p.price} ${CURRENCY}\n🛒 ${cart[arg]} ${t.pcs}`,
        keyboard: [[btn(t.add, `add:${arg}`)], [btn(t.back, "catalog"), btn(`🛒 ${t.cart} (${count})`, "cart")]],
      };
    }
    case "cart": {
      if (!count) return { text: `🛒 <b>${t.cart}</b>\n\n${t.empty}`, keyboard: [[btn(`🍪 ${t.catalog}`, cityName ? "catalog" : "cities")], home] };
      const lines = PRODUCTS.flatMap((p, i) =>
        cart[i] === "0" ? [] : [`${p.icon} ${p[lang]} × ${cart[i]} = ${p.price * cart[i]} ${CURRENCY}`]);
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
    case "price":
      return { text: `💰 <b>${t.price}</b>\n\n${PRODUCTS.map((p) => `${p.icon} ${p[lang]}: ${p.price} ${CURRENCY}`).join("\n")}`, keyboard: [[btn(`🍪 ${t.catalog}`, cityName ? "catalog" : "cities")], home] };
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

export async function handleUpdate(env, update) {
  const token = env.BOT_TOKEN?.trim();
  const db = env.DB;
  const adminId = String(env.ADMIN_ID || "").trim();
  const query = update.callback_query;
  const message = query?.message ?? update.message;
  if (!message || message.chat.type !== "private") return;

  const user = query?.from ?? message.from;
  const isAdmin = adminId && String(user.id) === adminId;

  // Уся логіка інтерактивної адмін-панелі (adm|...)
  if (query && query.data?.startsWith("adm|")) {
    if (!isAdmin) return api(token, "answerCallbackQuery", { callback_query_id: query.id, text: "Доступ заборонено", show_alert: true });
    const parts = query.data.split("|")[1].split(":");
    const cmd = parts[0];

    if (cmd === "st" && db) {
      const orderId = Number(parts[1]);
      const newStatus = parts[2];
      const withNav = parts[3] === "1";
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
    const view = await renderAdminScreen(db, cmd, parts[1]);
    const res = await api(token, "editMessageText", {
      chat_id: message.chat.id,
      message_id: message.message_id,
      text: view.text,
      parse_mode: "HTML",
      reply_markup: { inline_keyboard: view.keyboard },
    });
    if (!res.ok && !res.description?.includes("not modified")) {
      await api(token, "sendMessage", {
        chat_id: message.chat.id,
        text: view.text,
        parse_mode: "HTML",
        reply_markup: { inline_keyboard: view.keyboard },
      });
    }
    return;
  }

  let lang = "uk", city = "", cart = EMPTY, screen = "home", notice;
  if (query) {
    const [l, ct, c, action = "home"] = (query.data ?? "").split("|");
    if (T[l]) lang = l;
    if (CITY_MAP[ct]) city = ct;
    if (c?.length === PRODUCTS.length && /^\d+$/.test(c)) cart = c;
    screen = action;
    if (action === "soon") return api(token, "answerCallbackQuery", { callback_query_id: query.id, text: T[lang].soon, show_alert: true });
    const [name, arg] = action.split(":");
    if ((name === "add" || name === "item") && !PRODUCTS[arg]) screen = city ? "catalog" : "cities";
    else if (name === "add") {
      const i = Number(arg), qty = Number(cart[i]);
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
    const items = buildItemsFromCart(cart, lang);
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
  const { text, keyboard } = render(screen, { lang, city, cart, user, username, isAdmin, orders, orderResult });
  const body = { chat_id: message.chat.id, text, parse_mode: "HTML", reply_markup: { inline_keyboard: keyboard } };
  if (query) {
    const res = await api(token, "editMessageText", { ...body, message_id: message.message_id });
    if (res.ok || res.description?.includes("not modified")) return;
  }
  await api(token, "sendMessage", body);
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
