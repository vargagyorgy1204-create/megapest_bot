// Бот MegaPestShop з базою Cloudflare D1 (binding: DB) та адмінкою в Telegram.
// Змінні оточення (Settings -> Variables and Secrets / Bindings):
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
  new: { uk: "🆕 Нове", ru: "🆕 Новое", en: "🆕 New" },
  processing: { uk: "⏳ В роботі", ru: "⏳ В работе", en: "⏳ Processing" },
  done: { uk: "✅ Виконано", ru: "✅ Выполнено", en: "✅ Completed" },
  cancelled: { uk: "❌ Скасовано", ru: "❌ Отменено", en: "❌ Cancelled" },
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

function adminOrderKeyboard(orderId, currentStatus) {
  const row = [];
  if (currentStatus !== "processing") row.push({ text: "⏳ В роботу", callback_data: `adm|st:${orderId}:processing` });
  if (currentStatus !== "done") row.push({ text: "✅ Виконано", callback_data: `adm|st:${orderId}:done` });
  if (currentStatus !== "cancelled") row.push({ text: "❌ Скасувати", callback_data: `adm|st:${orderId}:cancelled` });
  return row.length ? [row] : [];
}

function render(screen, { lang, city, cart, user, username, isAdmin, orders, adminStats, recentOrders, orderResult }) {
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
        text: t.ordered
          .replace("{n}", orderResult?.id ?? "—")
          .replace("{city}", cityLine),
        keyboard: [[btn(t.myOrders, "orders", EMPTY)], home],
      };
    }
    case "orders": {
      if (!orders?.length) {
        return { text: `📦 <b>${t.ordersTitle}</b>\n\n${t.noOrders}`, keyboard: [[btn(`🍪 ${t.catalog}`, cityName ? "catalog" : "cities")], home] };
      }
      const list = orders.map((o) => {
        const items = JSON.parse(o.items_json || "[]");
        const itemsTxt = items.map((it) => `${it.icon} ${it.name} × ${it.qty}`).join(", ");
        const st = STATUS_LABELS[o.status]?.[lang] || o.status;
        const ct = CITY_MAP[o.city] || o.city || "—";
        return `<b>#${o.id}</b> · ${st}\n📍 ${ct} | <b>${o.total} ${CURRENCY}</b>\n${itemsTxt}`;
      }).join("\n\n");
      return { text: `📦 <b>${t.ordersTitle}</b>\n\n${list}`, keyboard: [[btn(`👤 ${t.profile}`, "profile")], home] };
    }
    case "profile":
      return {
        text: `👤 <b>${t.profile}</b>\n\n${t.name}: ${esc(user.first_name)}\nID: <code>${user.id}</code>\n${cityName ? `📍 ${t.cityLabel}: ${cityName}\n` : ""}${t.language}\n${t.cart}: ${count} ${t.pcs}`,
        keyboard: [[btn(t.myOrders, "orders")], [btn(`🛒 ${t.cart}`, "cart")], home],
      };
    case "price":
      return {
        text: `💰 <b>${t.price}</b>\n\n${PRODUCTS.map((p) => `${p.icon} ${p[lang]}: ${p.price} ${CURRENCY}`).join("\n")}`,
        keyboard: [[btn(`🍪 ${t.catalog}`, cityName ? "catalog" : "cities")], home],
      };
    case "operator":
      return { text: `🖥 <b>${t.operator}</b>\n\n${t.operatorText}`, keyboard: [[link(t.write, LINKS.operator)], home] };
    case "invite": {
      const url = `https://t.me/${username}`;
      return {
        text: `🤝 <b>${t.invite}</b>\n\n${t.inviteText}\n${url}`,
        keyboard: [[{ text: t.share, url: `https://t.me/share/url?url=${encodeURIComponent(url)}` }], home],
      };
    }
    case "admin": {
      if (!isAdmin) return render("home", { lang, city, cart, user, username, isAdmin: false });
      const s = adminStats || { users: 0, orders: 0, sum: 0 };
      const list = (recentOrders || []).map((o) => {
        const st = STATUS_LABELS[o.status]?.uk || o.status;
        const ct = CITY_MAP[o.city] || "—";
        const uLabel = o.username ? `@${o.username}` : esc(o.first_name || o.user_id);
        return `<b>#${o.id}</b> · ${st} · <b>${o.total} ${CURRENCY}</b>\n${uLabel} | 📍 ${ct}`;
      }).join("\n\n") || "Замовлень ще немає.";
      return {
        text: `👑 <b>Адмін-панель</b>\n\n👥 Клієнтів: <b>${s.users}</b>\n📦 Замовлень: <b>${s.orders}</b>\n💰 На суму: <b>${s.sum} ${CURRENCY}</b>\n\n<b>Останні замовлення:</b>\n\n${list}`,
        keyboard: [[btn("🔄 Оновити", "admin")], home],
      };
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
      if (isAdmin) kb.push([btn(t.admin, "admin")]);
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

  // Обробка адмін-кнопок зміни статусу замовлення (adm|st:<orderId>:<status>)
  if (query && query.data?.startsWith("adm|")) {
    if (!isAdmin) {
      await api(token, "answerCallbackQuery", { callback_query_id: query.id, text: "Доступ заборонено", show_alert: true });
      return;
    }
    const [, payload] = query.data.split("|");
    const [cmd, orderIdStr, newStatus] = payload.split(":");
    if (cmd === "st" && STATUS_LABELS[newStatus] && db) {
      const orderId = Number(orderIdStr);
      await db.prepare("UPDATE orders SET status = ? WHERE id = ?").bind(newStatus, orderId).run();
      const row = await db.prepare(
        "SELECT o.id, o.user_id, o.city, o.items_json, o.total, o.status, u.first_name, u.username, u.lang FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?"
      ).bind(orderId).first();

      if (row) {
        const items = JSON.parse(row.items_json || "[]");
        const itemsTxt = items.map((it) => `${it.icon} ${it.name} × ${it.qty} = ${it.sum} ${CURRENCY}`).join("\n");
        const uLabel = row.username ? `@${row.username}` : `<a href="tg://user?id=${row.user_id}">${esc(row.first_name || row.user_id)}</a>`;
        const ct = CITY_MAP[row.city] || "—";
        const text = `📦 <b>Замовлення #${row.id}</b>\nСтатус: <b>${STATUS_LABELS[newStatus].uk}</b>\n\n👤 ${uLabel} (<code>${row.user_id}</code>)\n📍 Місто: <b>${ct}</b>\n\n${itemsTxt}\n\n<b>Разом: ${row.total} ${CURRENCY}</b>`;

        await api(token, "editMessageText", {
          chat_id: message.chat.id,
          message_id: message.message_id,
          text,
          parse_mode: "HTML",
          reply_markup: { inline_keyboard: adminOrderKeyboard(row.id, newStatus) },
        });

        // Пуш клієнту про зміну статусу
        const cLang = T[row.lang] ? row.lang : "uk";
        await api(token, "sendMessage", {
          chat_id: row.user_id,
          text: T[cLang].statusPush.replace("{n}", row.id).replace("{status}", STATUS_LABELS[newStatus][cLang]),
          parse_mode: "HTML",
        });
      }
      await api(token, "answerCallbackQuery", { callback_query_id: query.id, text: `Оновлено: ${STATUS_LABELS[newStatus].uk}` });
      return;
    }
  }

  let lang = "uk", city = "", cart = EMPTY, screen = "home", notice;

  if (query) {
    const [l, ct, c, action = "home"] = (query.data ?? "").split("|");
    if (T[l]) lang = l;
    if (CITY_MAP[ct]) city = ct;
    if (c?.length === PRODUCTS.length && /^\d+$/.test(c)) cart = c;
    screen = action;

    if (action === "soon") {
      await api(token, "answerCallbackQuery", { callback_query_id: query.id, text: T[lang].soon, show_alert: true });
      return;
    }
    const [name, arg] = action.split(":");
    if ((name === "add" || name === "item") && !PRODUCTS[arg]) screen = city ? "catalog" : "cities";
    else if (name === "add") {
      const i = Number(arg), qty = Number(cart[i]);
      notice = qty < 9 ? T[lang].added : T[lang].max;
      if (qty < 9) cart = cart.slice(0, i) + (qty + 1) + cart.slice(i + 1);
      screen = `item:${i}`;
    }
    await api(token, "answerCallbackQuery", { callback_query_id: query.id, text: notice });
  } else {
    if (user.language_code === "ru") lang = "ru";
    else if (user.language_code === "en") lang = "en";
  }

  // Зберігаємо або оновлюємо клієнта в D1
  if (db) {
    await db.prepare(
      `INSERT INTO users (id, first_name, username, lang, city)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         first_name = excluded.first_name,
         username = excluded.username,
         lang = excluded.lang,
         city = CASE WHEN excluded.city != '' THEN excluded.city ELSE users.city END`
    ).bind(user.id, user.first_name || "", user.username || "", lang, city).run();
  }

  let orderResult, orders, adminStats, recentOrders;

  if (screen === "order") {
    const items = buildItemsFromCart(cart, lang);
    const total = items.reduce((s, it) => s + it.sum, 0);
    if (!items.length) {
      screen = "cart";
    } else if (db) {
      const ins = await db.prepare(
        "INSERT INTO orders (user_id, city, items_json, total, status) VALUES (?, ?, ?, ?, 'new')"
      ).bind(user.id, city, JSON.stringify(items), total).run();
      const orderId = ins.meta?.last_row_id;
      const cityName = CITY_MAP[city] || "—";
      orderResult = { id: orderId, cityName };
      cart = EMPTY;

      // Сповіщення адміну
      if (adminId) {
        const itemsTxt = items.map((it) => `${it.icon} ${it.name} × ${it.qty} = ${it.sum} ${CURRENCY}`).join("\n");
        const uLabel = user.username ? `@${user.username}` : `<a href="tg://user?id=${user.id}">${esc(user.first_name || user.id)}</a>`;
        const adminText = `🆕 <b>Нове замовлення #${orderId}</b>\n\n👤 ${uLabel} (<code>${user.id}</code>)\n📍 Місто: <b>${cityName}</b>\n\n${itemsTxt}\n\n<b>Разом: ${total} ${CURRENCY}</b>`;
        await api(token, "sendMessage", {
          chat_id: adminId,
          text: adminText,
          parse_mode: "HTML",
          reply_markup: { inline_keyboard: adminOrderKeyboard(orderId, "new") },
        });
      }
    }
  } else if (screen === "orders" && db) {
    const res = await db.prepare(
      "SELECT id, city, items_json, total, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 10"
    ).bind(user.id).all();
    orders = res.results || [];
  } else if (screen === "admin" && isAdmin && db) {
    const uCnt = await db.prepare("SELECT COUNT(*) as c FROM users").first();
    const oStat = await db.prepare("SELECT COUNT(*) as c, COALESCE(SUM(total), 0) as s FROM orders").first();
    const rec = await db.prepare(
      "SELECT o.id, o.user_id, o.city, o.total, o.status, u.first_name, u.username FROM orders o LEFT JOIN users u ON o.user_id = u.id ORDER BY o.id DESC LIMIT 10"
    ).all();
    adminStats = { users: uCnt?.c || 0, orders: oStat?.c || 0, sum: oStat?.s || 0 };
    recentOrders = rec.results || [];
  }

  const username = screen === "invite" ? (await api(token, "getMe")).result?.username : undefined;
  const { text, keyboard } = render(screen, { lang, city, cart, user, username, isAdmin, orders, adminStats, recentOrders, orderResult });
  const body = { chat_id: message.chat.id, text, parse_mode: "HTML", reply_markup: { inline_keyboard: keyboard } };

  if (query) {
    const res = await api(token, "editMessageText", { ...body, message_id: message.message_id });
    if (res.ok || res.description?.includes("not modified")) return;
  }
  const sent = await api(token, "sendMessage", body);
  if (!sent.ok) console.error("sendMessage:", sent.description);
}

async function webhookSecret(token) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`webhook:${token}`));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(request, env) {
    const token = env.BOT_TOKEN?.trim();
    const url = new URL(request.url);
    const reply = (text, status = 200) =>
      new Response(text, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

    if (!token) return reply("Немає BOT_TOKEN. Додай його як Secret у налаштуваннях воркера.", 500);

    if (request.method === "GET" && url.pathname === "/setup") {
      const res = await api(token, "setWebhook", {
        url: `${url.origin}/webhook`,
        secret_token: await webhookSecret(token),
        allowed_updates: ["message", "callback_query"],
      });
      if (!res.ok) return reply(`Помилка Telegram: ${res.description}`, 502);
      await api(token, "setMyCommands", { commands: [{ command: "start", description: "Головне меню" }] });
      return reply("Готово! Відкрий бота в Telegram і натисни Start.");
    }

    if (request.method === "POST" && url.pathname === "/webhook") {
      if (request.headers.get("x-telegram-bot-api-secret-token") !== (await webhookSecret(token)))
        return reply("Forbidden", 403);
      try {
        await handleUpdate(env, await request.json());
      } catch (err) {
        console.error(err);
      }
      return reply("ok");
    }
    return reply("Бот працює. Щоб підключити Telegram, відкрий /setup");
  },
};
