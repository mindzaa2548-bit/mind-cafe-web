// =======================================================
// ตั้งค่าการเชื่อมต่อ Supabase (ใช้ Project URL และ anon public key เท่านั้น)
// ห้ามนำ service_role key มาวางในไฟล์ฝั่งหน้าเว็บเด็ดขาด!
// =======================================================
const SUPABASE_URL = 'https://nyxoclrcjofnjxurgknx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_yaMwQ58V3popuUJAhgVXOw_4dQ1CWPi';

const POINTS_PER_CUP = 10;
const STATUS_OPTIONS = [
  "รอดำเนินการ",
  "กำลังชง",
  "พร้อมรับสินค้า",
  "เสร็จสิ้น",
  "ยกเลิก",
];

// ตรวจสอบว่าผู้ใช้ตั้งค่าคีย์แล้วหรือยัง
const isConfigured =
  Boolean(window.supabase) &&
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_PROJECT_ID") &&
  !SUPABASE_ANON_KEY.includes("YOUR_ANON_PUBLIC_KEY");

// ตั้งชื่อตัวแปร db เพื่อไม่ให้ชนกับ window.supabase
const db = isConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// ข้อมูลสำรองกรณีเปิดดูตัวอย่างก่อนใส่คีย์ Supabase
const DEMO_MENU = [
  { id: 1, name: "อเมริกาโน่", category: "เครื่องดื่มเย็น", price: 60, badge_text: "ขายดี", color_theme: "espresso", is_available: true },
  { id: 2, name: "ชาเขียวมัทฉะ", category: "เครื่องดื่มเย็น", price: 65, badge_text: "แนะนำ", color_theme: "matcha", is_available: true },
  { id: 3, name: "ลาเต้เย็น", category: "เครื่องดื่มเย็น", price: 65, badge_text: "ซิกเนเจอร์", color_theme: "latte", is_available: true },
  { id: 4, name: "สตรอว์เบอร์รีโซดา", category: "เครื่องดื่มซ่า", price: 70, badge_text: "สดชื่น", color_theme: "berry", is_available: true },
];

const DEMO_MEMBERS = [
  { id: 1, member_code: "MILD-001", full_name: "น้องมายด์ ใจดี", points: 120 },
  { id: 2, member_code: "MILD-002", full_name: "ต้นกล้า รักกาแฟ", points: 240 },
  { id: 3, member_code: "MILD-003", full_name: "พิมพ์ชนก สายมัทฉะ", points: 80 },
  { id: 4, member_code: "MILD-004", full_name: "ภูผา ชอบโซดา", points: 310 },
];

const DEMO_REWARDS = [
  { id: 1, title: "เครื่องดื่มขนาดเล็ก", points_cost: 100, description: "แลกเมนูเย็นขนาดเล็กได้ 1 แก้วที่หน้าร้าน" },
  { id: 2, title: "เค้ก 1 ชิ้น", points_cost: 200, description: "เลือกเค้กโฮมเมดหน้าตู้ได้ 1 ชิ้น" },
  { id: 3, title: "เพิ่มไซรัป / ท็อปปิ้ง", points_cost: 50, description: "เพิ่มความหอมหวานหรือบุกบราวน์ชูการ์" },
  { id: 4, title: "แก้วเก็บความเย็น MILD Cafe", points_cost: 500, description: "แก้วสแตนเลสลายพิเศษจำนวนจำกัด" },
];

const DEMO_ORDERS = [
  { id: 1, order_number: "#000126", item_name: "สตรอว์เบอร์รีโซดา", sweetness: "หวานปกติ 100%", quantity: 1, total_price: 70, points_earned: 10, status: "รอดำเนินการ", created_at: new Date().toISOString() },
  { id: 2, order_number: "#000125", item_name: "ชาเขียวมัทฉะ", sweetness: "หวานน้อย 50%", quantity: 1, total_price: 65, points_earned: 10, status: "กำลังชง", created_at: new Date().toISOString() },
  { id: 3, order_number: "#000124", item_name: "อเมริกาโน่", sweetness: "ไม่หวาน 0%", quantity: 1, total_price: 60, points_earned: 10, status: "เสร็จสิ้น", created_at: new Date().toISOString() },
  { id: 4, order_number: "#000123", item_name: "ลาเต้เย็น", sweetness: "หวานปกติ 100%", quantity: 1, total_price: 65, points_earned: 10, status: "เสร็จสิ้น", created_at: new Date().toISOString() },
];

// สถานะแอป
const state = {
  menu: [],
  members: [],
  rewards: [],
  orders: [],
  cart: [], // { menuItemId, name, price, color_theme, quantity, sweetness }
  selectedMemberId: null,
  demoSeq: 127,
  toastTimer: null,
};

// ป้องกัน XSS เมื่อแสดงข้อความจากฐานข้อมูล
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getCupColors(theme) {
  switch (theme) {
    case "espresso":
      return { top: "#6d422d", mid: "#4b2c1d", bottom: "#27150d", straw: "#3e2723" };
    case "matcha":
      return { top: "#9dc584", mid: "#639652", bottom: "#3d6a33", straw: "#4f7942" };
    case "berry":
      return { top: "#f9b7c7", mid: "#e86e8c", bottom: "#c83f62", straw: "#b43c4e" };
    default: // latte
      return { top: "#e7c9a6", mid: "#b0764c", bottom: "#5c3924", straw: "#4a2c1c" };
  }
}

function renderCupSvg(theme, size = 76) {
  const c = getCupColors(theme);
  const gradId = `g_${theme}_${Math.random().toString(36).slice(2, 7)}`;
  return `
    <svg width="${size}" height="${Math.round(size * 1.18)}" viewBox="0 0 100 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c.top}" />
          <stop offset="55%" stop-color="${c.mid}" />
          <stop offset="100%" stop-color="${c.bottom}" />
        </linearGradient>
      </defs>
      <path d="M58 6 L66 10 L57 44 L51 42 Z" fill="${c.straw}" />
      <path d="M22 40 C22 20, 78 20, 78 40 Z" fill="rgba(255,255,255,0.65)" stroke="#d9cbbd" stroke-width="2" />
      <rect x="17" y="38" width="66" height="8" rx="4" fill="#fff" stroke="#d9cbbd" stroke-width="2" />
      <path d="M22 46 L78 46 L70 109 C69.5 113, 66 115, 62 115 L38 115 C34 115, 30.5 113, 30 109 Z" fill="url(#${gradId})" />
      <rect x="36" y="64" width="28" height="22" rx="6" fill="rgba(255,255,255,0.18)" />
      <text x="50" y="79" text-anchor="middle" font-size="9" font-weight="700" fill="#fff8ee" font-family="Prompt, sans-serif">MILD</text>
      <ellipse cx="36" cy="56" rx="5" ry="4" fill="rgba(255,255,255,0.28)" />
      <ellipse cx="62" cy="58" rx="4" ry="4" fill="rgba(255,255,255,0.2)" />
    </svg>
  `;
}

function renderMascotSvg() {
  return `
    <svg width="118" height="106" viewBox="0 0 120 110" fill="none" aria-hidden="true">
      <path d="M46 26 C42 18, 50 14, 46 6" stroke="#b57c4c" stroke-width="3.5" stroke-linecap="round" />
      <path d="M60 24 C56 16, 64 12, 60 4" stroke="#b57c4c" stroke-width="3.5" stroke-linecap="round" />
      <path d="M74 26 C70 18, 78 14, 74 6" stroke="#b57c4c" stroke-width="3.5" stroke-linecap="round" />
      <path d="M88 46 C104 46, 104 72, 86 72" stroke="#3e2723" stroke-width="6" fill="none" stroke-linecap="round" />
      <path d="M26 38 L92 38 L86 82 C85 92, 75 96, 59 96 C43 96, 33 92, 32 82 Z" fill="#fff8ee" stroke="#3e2723" stroke-width="4" />
      <ellipse cx="59" cy="39" rx="31" ry="7" fill="#6f4e37" />
      <circle cx="48" cy="64" r="3.5" fill="#3e2723" />
      <circle cx="70" cy="64" r="3.5" fill="#3e2723" />
      <ellipse cx="42" cy="71" rx="5" ry="3" fill="#f3a6b0" />
      <ellipse cx="76" cy="71" rx="5" ry="3" fill="#f3a6b0" />
      <path d="M53 72 Q59 78 65 72" stroke="#3e2723" stroke-width="3" stroke-linecap="round" fill="none" />
      <path d="M18 96 Q59 102 100 96" stroke="#e8daca" stroke-width="4" stroke-linecap="round" />
    </svg>
  `;
}

function showToast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function showModal(title, body) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").textContent = body;
  document.getElementById("modal-overlay").classList.remove("hidden");
}

function getSelectedMember() {
  return (
    state.members.find((m) => String(m.id) === String(state.selectedMemberId)) ||
    state.members[0] ||
    null
  );
}

function switchScreen(name) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  const target = document.getElementById(`screen-${name}`);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.screen === name);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
  if (name === "admin") renderAdmin();
  if (name === "club") renderClub();
  if (name === "cart") renderCart();
}

function getStatusClass(status) {
  if (status === "รอดำเนินการ") return "status-pending";
  if (status === "กำลังชง") return "status-preparing";
  if (status === "พร้อมรับสินค้า") return "status-ready";
  if (status === "ยกเลิก") return "status-cancel";
  return "status-done";
}

// =======================================================
// READ: โหลดข้อมูลทั้งหมดจาก Supabase
// =======================================================
async function loadAllData() {
  const statusEl = document.getElementById("db-status");
  const bannerEl = document.getElementById("setup-banner");

  if (!isConfigured) {
    statusEl.textContent = "โหมดตัวอย่าง (Demo)";
    bannerEl.classList.remove("hidden");
    state.menu = structuredClone(DEMO_MENU);
    state.members = structuredClone(DEMO_MEMBERS);
    state.rewards = structuredClone(DEMO_REWARDS);
    state.orders = structuredClone(DEMO_ORDERS);
    if (!state.selectedMemberId && state.members[0]) {
      state.selectedMemberId = state.members[0].id;
    }
    renderAll();
    return;
  }

  try {
    const [menuRes, memberRes, rewardRes, orderRes] = await Promise.all([
      db.from("menu_items").select("*").order("id", { ascending: true }),
      db.from("members").select("*").order("id", { ascending: true }),
      db.from("rewards").select("*").eq("is_active", true).order("points_cost", { ascending: true }),
      db.from("orders").select("*").order("id", { ascending: false }).limit(50),
    ]);

    if (menuRes.error) throw menuRes.error;
    if (memberRes.error) throw memberRes.error;
    if (rewardRes.error) throw rewardRes.error;
    if (orderRes.error) throw orderRes.error;

    state.menu = menuRes.data || [];
    state.members = memberRes.data || [];
    state.rewards = rewardRes.data || [];
    state.orders = orderRes.data || [];

    if (!state.selectedMemberId || !state.members.some((m) => String(m.id) === String(state.selectedMemberId))) {
      state.selectedMemberId = state.members[0] ? state.members[0].id : null;
    }

    statusEl.textContent = "● เชื่อมต่อ Supabase แล้ว";
    statusEl.classList.add("connected");
    bannerEl.classList.add("hidden");
    renderAll();
  } catch (err) {
    console.error("Supabase load error:", err);
    statusEl.textContent = "เชื่อมต่อไม่สำเร็จ";
    showToast("โหลดข้อมูลจาก Supabase ไม่ได้ ตรวจสอบ URL/Key และ RLS");
  }
}

function renderAll() {
  renderTopBar();
  renderMemberSelects();
  renderMenu();
  renderCart();
  renderClub();
  renderAdmin();
}

function renderTopBar() {
  const member = getSelectedMember();
  document.getElementById("top-points-value").textContent = member ? member.points : 0;

  const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const badge = document.getElementById("nav-cart-badge");
  if (totalQty > 0) {
    badge.textContent = totalQty;
    badge.classList.remove("hidden");
  } else {
    badge.classList.add("hidden");
  }
}

function renderMemberSelects() {
  const optionsHtml = state.members
    .map(
      (m) =>
        `<option value="${escapeHtml(m.id)}" ${
          String(m.id) === String(state.selectedMemberId) ? "selected" : ""
        }>${escapeHtml(m.full_name)} (${escapeHtml(m.member_code)}) — ${m.points} แต้ม</option>`
    )
    .join("");

  document.getElementById("cart-member-select").innerHTML = optionsHtml;
  document.getElementById("club-member-select").innerHTML = optionsHtml;
}

function renderMenu() {
  const grid = document.getElementById("menu-grid");
  if (state.menu.length === 0) {
    grid.innerHTML = `<div class="loading-box">ยังไม่มีเมนูในตาราง menu_items</div>`;
    return;
  }

  grid.innerHTML = state.menu
    .map(
      (item) => `
      <article class="menu-card ${item.is_available ? "" : "sold-out"}">
        <div>
          <div class="menu-art">
            <span class="menu-badge">${escapeHtml(item.is_available ? item.badge_text || "MILD" : "หมดชั่วคราว")}</span>
            ${renderCupSvg(item.color_theme, 66)}
          </div>
          <div class="menu-name">${escapeHtml(item.name)}</div>
          <div class="menu-cat">${escapeHtml(item.category)}</div>
        </div>
        <div class="menu-foot">
          <span class="menu-price">฿${Number(item.price)}</span>
          <button
            type="button"
            class="add-btn"
            data-add-id="${escapeHtml(item.id)}"
            ${item.is_available ? "" : "disabled"}
            aria-label="เพิ่ม ${escapeHtml(item.name)}"
          >+</button>
        </div>
      </article>
    `
    )
    .join("");

  grid.querySelectorAll("[data-add-id]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.dataset.addId));
  });

  const bar = document.getElementById("menu-floating-bar");
  const totalQty = state.cart.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = state.cart.reduce((s, i) => s + i.price * i.quantity, 0);
  if (totalQty > 0) {
    document.getElementById("floating-summary").textContent = `${totalQty} แก้ว • ฿${totalPrice}`;
    bar.classList.remove("hidden");
  } else {
    bar.classList.add("hidden");
  }
}

function addToCart(menuItemId) {
  const item = state.menu.find((m) => String(m.id) === String(menuItemId));
  if (!item || !item.is_available) return;

  const existing = state.cart.find((c) => String(c.menuItemId) === String(item.id));
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({
      menuItemId: item.id,
      name: item.name,
      price: Number(item.price),
      color_theme: item.color_theme,
      quantity: 1,
      sweetness: "หวานปกติ 100%",
    });
  }

  renderTopBar();
  renderMenu();
  renderCart();
  showToast(`เพิ่ม ${item.name} ลงตะกร้าแล้ว`);
}

function renderCart() {
  const emptyEl = document.getElementById("cart-empty");
  const contentEl = document.getElementById("cart-content");
  if (state.cart.length === 0) {
    emptyEl.classList.remove("hidden");
    contentEl.classList.add("hidden");
    return;
  }

  emptyEl.classList.add("hidden");
  contentEl.classList.remove("hidden");

  const itemsEl = document.getElementById("cart-items");
  itemsEl.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="cart-row">
        <div class="cart-thumb">${renderCupSvg(item.color_theme, 38)}</div>
        <div class="cart-info">
          <div class="cart-item-title">
            <span>${escapeHtml(item.name)}</span>
            <span>฿${item.price * item.quantity}</span>
          </div>
          <div class="cart-controls">
            <select class="sweet-select" data-sweet-idx="${idx}">
              ${["ไม่หวาน 0%", "หวานน้อย 50%", "หวานปกติ 100%"]
                .map(
                  (opt) =>
                    `<option value="${opt}" ${item.sweetness === opt ? "selected" : ""}>${opt}</option>`
                )
                .join("")}
            </select>
            <div class="qty-box">
              <button type="button" class="qty-btn" data-qty-minus="${idx}">−</button>
              <span class="qty-num">${item.quantity}</span>
              <button type="button" class="qty-btn" data-qty-plus="${idx}">+</button>
            </div>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  itemsEl.querySelectorAll("[data-sweet-idx]").forEach((sel) => {
    sel.addEventListener("change", () => {
      state.cart[Number(sel.dataset.sweetIdx)].sweetness = sel.value;
    });
  });

  itemsEl.querySelectorAll("[data-qty-minus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.qtyMinus);
      state.cart[i].quantity -= 1;
      if (state.cart[i].quantity <= 0) state.cart.splice(i, 1);
      renderAll();
    });
  });

  itemsEl.querySelectorAll("[data-qty-plus]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.qtyPlus);
      state.cart[i].quantity += 1;
      renderAll();
    });
  });

  const totalQty = state.cart.reduce((s, i) => s + i.quantity, 0);
  const totalPrice = state.cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalPoints = totalQty * POINTS_PER_CUP;

  document.getElementById("cart-item-count").textContent = `รวมสินค้า ${totalQty} แก้ว`;
  document.getElementById("cart-subtotal").textContent = `฿${totalPrice}`;
  document.getElementById("cart-total").textContent = `฿${totalPrice}`;
  document.getElementById("cart-points-gain").textContent = `+${totalPoints} แต้ม`;
}

// =======================================================
// CREATE + UPDATE: บันทึกคำสั่งซื้อใหม่และเพิ่มแต้มสมาชิก
// =======================================================
async function submitOrder() {
  if (state.cart.length === 0) return;
  const member = getSelectedMember();
  if (!member) {
    showToast("ไม่พบข้อมูลสมาชิกในฐานข้อมูล");
    return;
  }

  const btn = document.getElementById("btn-submit-order");
  btn.disabled = true;
  btn.textContent = "กำลังบันทึกคำสั่งซื้อ...";

  const cartSnapshot = state.cart.map((c) => ({ ...c }));
  const totalPrice = cartSnapshot.reduce((s, i) => s + i.price * i.quantity, 0);
  const totalPoints = cartSnapshot.reduce((s, i) => s + i.quantity * POINTS_PER_CUP, 0);

  try {
    let insertedOrders = [];

    if (!isConfigured) {
      insertedOrders = cartSnapshot.map((item) => ({
        id: Date.now() + Math.random(),
        order_number: `#${String(state.demoSeq++).padStart(6, "0")}`,
        item_name: item.name,
        sweetness: item.sweetness,
        quantity: item.quantity,
        total_price: item.price * item.quantity,
        points_earned: item.quantity * POINTS_PER_CUP,
        status: "รอดำเนินการ",
        created_at: new Date().toISOString(),
      }));
      state.orders = [...insertedOrders.reverse(), ...state.orders];
      member.points += totalPoints;
    } else {
      const payload = cartSnapshot.map((item) => ({
        member_id: member.id,
        menu_item_id: item.menuItemId,
        item_name: item.name,
        sweetness: item.sweetness,
        quantity: item.quantity,
        unit_price: item.price,
        total_price: item.price * item.quantity,
        points_earned: item.quantity * POINTS_PER_CUP,
        status: "รอดำเนินการ",
      }));

      const { data: createdRows, error: orderError } = await db
        .from("orders")
        .insert(payload)
        .select();
      if (orderError) throw orderError;
      insertedOrders = createdRows || [];

      // อ่านแต้มล่าสุดก่อนอัปเดต
      const { data: freshMember, error: fetchErr } = await db
        .from("members")
        .select("points")
        .eq("id", member.id)
        .single();
      if (fetchErr) throw fetchErr;

      const updatedPoints = Number(freshMember.points) + totalPoints;
      const { error: pointErr } = await db
        .from("members")
        .update({ points: updatedPoints })
        .eq("id", member.id);
      if (pointErr) throw pointErr;

      member.points = updatedPoints;
      state.orders = [...insertedOrders, ...state.orders];
    }

    // แสดงหน้าสรุปสำเร็จ
    document.getElementById("success-order-numbers").textContent = insertedOrders
      .map((o) => o.order_number)
      .join(", ");
    document.getElementById("success-items").innerHTML = cartSnapshot
      .map(
        (item) => `
        <div class="summary-row">
          <span>${escapeHtml(item.name)} × ${item.quantity} (${escapeHtml(item.sweetness)})</span>
          <span>฿${item.price * item.quantity}</span>
        </div>
      `
      )
      .join("");
    document.getElementById("success-total").textContent = `฿${totalPrice}`;
    document.getElementById("success-points").textContent = `☆ ได้รับ ${totalPoints} แต้มจากคำสั่งซื้อนี้`;

    state.cart = [];
    renderAll();
    switchScreen("success");
  } catch (err) {
    console.error("Order submit error:", err);
    showToast("บันทึกคำสั่งซื้อไม่สำเร็จ กรุณาตรวจสอบตาราง orders และ RLS");
  } finally {
    btn.disabled = false;
    btn.textContent = "สั่งซื้อเลย";
  }
}

// =======================================================
// หน้าสมาชิกและแลกแต้ม (UPDATE members.points)
// =======================================================
function renderClub() {
  const member = getSelectedMember();
  if (!member) return;

  document.getElementById("club-member-name").textContent = member.full_name;
  document.getElementById("club-member-code").textContent = member.member_code;
  document.getElementById("club-points-value").textContent = member.points;

  const grid = document.getElementById("rewards-grid");
  grid.innerHTML = state.rewards
    .map((reward) => {
      const canRedeem = member.points >= reward.points_cost;
      return `
        <div class="reward-card">
          <div>
            <div class="reward-title">${escapeHtml(reward.title)}</div>
            <div class="reward-desc">${escapeHtml(reward.description || "")}</div>
            <div class="reward-cost">ใช้ ${reward.points_cost} แต้ม</div>
          </div>
          <button
            type="button"
            class="btn ${canRedeem ? "btn-primary" : "btn-secondary"} btn-sm"
            data-redeem-id="${escapeHtml(reward.id)}"
            ${canRedeem ? "" : "disabled"}
          >
            ${canRedeem ? "แลกที่หน้าร้าน" : "แต้มยังไม่พอ"}
          </button>
        </div>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-redeem-id]").forEach((btn) => {
    btn.addEventListener("click", () => redeemReward(btn.dataset.redeemId));
  });
}

async function redeemReward(rewardId) {
  const member = getSelectedMember();
  const reward = state.rewards.find((r) => String(r.id) === String(rewardId));
  if (!member || !reward || member.points < reward.points_cost) return;

  const newPoints = member.points - reward.points_cost;
  try {
    if (isConfigured) {
      const { error } = await db
        .from("members")
        .update({ points: newPoints })
        .eq("id", member.id);
      if (error) throw error;
    }
    member.points = newPoints;
    renderAll();
    showModal(
      "แลกของรางวัลสำเร็จ!",
      `ใช้ ${reward.points_cost} แต้มสำหรับ "${reward.title}" แจ้งรหัสสมาชิก ${member.member_code} ที่หน้าร้าน (แต้มคงเหลือ ${newPoints} แต้ม)`
    );
  } catch (err) {
    console.error("Redeem error:", err);
    showToast("หักแต้มไม่สำเร็จ กรุณาตรวจสอบสิทธิ์ UPDATE ตาราง members");
  }
}

// =======================================================
// หน้าแอดมิน (UPDATE orders.status และ menu_items.is_available)
// =======================================================
function renderAdmin() {
  const activeOrders = state.orders.filter((o) => o.status !== "ยกเลิก");
  const totalRevenue = activeOrders.reduce((s, o) => s + Number(o.total_price || 0), 0);

  document.getElementById("admin-order-count").textContent = state.orders.length;
  document.getElementById("admin-revenue").textContent = `฿${totalRevenue}`;

  const ordersEl = document.getElementById("admin-orders-list");
  if (state.orders.length === 0) {
    ordersEl.innerHTML = `<div class="admin-card">ยังไม่มีรายการคำสั่งซื้อ</div>`;
  } else {
    ordersEl.innerHTML = state.orders
      .map(
        (order) => `
        <div class="admin-card">
          <div class="admin-row">
            <div>
              <div class="admin-order-no">${escapeHtml(order.order_number)} • ${escapeHtml(order.item_name)} × ${order.quantity}</div>
              <div class="admin-meta">${escapeHtml(order.sweetness || "หวานปกติ 100%")} • ฿${order.total_price}</div>
            </div>
            <span class="status-pill ${getStatusClass(order.status)}">${escapeHtml(order.status)}</span>
          </div>
          <div class="admin-actions">
            <select class="status-select" data-order-status="${escapeHtml(order.id)}">
              ${STATUS_OPTIONS.map(
                (st) =>
                  `<option value="${st}" ${order.status === st ? "selected" : ""}>${st}</option>`
              ).join("")}
            </select>
          </div>
        </div>
      `
      )
      .join("");

    ordersEl.querySelectorAll("[data-order-status]").forEach((sel) => {
      sel.addEventListener("change", () => updateOrderStatus(sel.dataset.orderStatus, sel.value));
    });
  }

  const menuEl = document.getElementById("admin-menu-list");
  menuEl.innerHTML = state.menu
    .map(
      (item) => `
      <div class="admin-card switch-row">
        <div>
          <strong>${escapeHtml(item.name)}</strong>
          <div class="admin-meta">฿${item.price} • ${item.is_available ? "เปิดขายอยู่" : "ปิดชั่วคราว"}</div>
        </div>
        <button
          type="button"
          class="btn ${item.is_available ? "btn-secondary" : "btn-primary"} btn-sm"
          data-toggle-menu="${escapeHtml(item.id)}"
        >
          ${item.is_available ? "ปิดเมนู" : "เปิดขาย"}
        </button>
      </div>
    `
    )
    .join("");

  menuEl.querySelectorAll("[data-toggle-menu]").forEach((btn) => {
    btn.addEventListener("click", () => toggleMenuAvailability(btn.dataset.toggleMenu));
  });
}

async function updateOrderStatus(orderId, newStatus) {
  const order = state.orders.find((o) => String(o.id) === String(orderId));
  if (!order) return;
  const oldStatus = order.status;

  try {
    if (isConfigured) {
      const { error } = await db
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId);
      if (error) throw error;
    }
    order.status = newStatus;
    renderAdmin();
    showToast(`อัปเดต ${order.order_number} เป็น "${newStatus}" แล้ว`);
  } catch (err) {
    console.error("Update order status error:", err);
    order.status = oldStatus;
    renderAdmin();
    showToast("อัปเดตสถานะไม่สำเร็จ");
  }
}

async function toggleMenuAvailability(menuId) {
  const item = state.menu.find((m) => String(m.id) === String(menuId));
  if (!item) return;
  const nextState = !item.is_available;

  try {
    if (isConfigured) {
      const { error } = await db
        .from("menu_items")
        .update({ is_available: nextState })
        .eq("id", menuId);
      if (error) throw error;
    }
    item.is_available = nextState;
    renderAll();
    showToast(`${item.name}: ${nextState ? "เปิดขายแล้ว" : "ปิดชั่วคราวแล้ว"}`);
  } catch (err) {
    console.error("Toggle menu error:", err);
    showToast("เปลี่ยนสถานะเมนูไม่สำเร็จ");
  }
}

// =======================================================
// ผูก Event Listeners
// =======================================================
function init() {
  document.getElementById("hero-cup").innerHTML = renderCupSvg("latte", 146);
  document.getElementById("success-mascot").innerHTML = renderMascotSvg();

  document.getElementById("brand-home").addEventListener("click", () => switchScreen("home"));
  document.getElementById("top-points").addEventListener("click", () => switchScreen("club"));
  document.getElementById("home-btn-start").addEventListener("click", () => switchScreen("menu"));
  document.getElementById("home-btn-club").addEventListener("click", () => switchScreen("club"));
  document.getElementById("floating-open-cart").addEventListener("click", () => switchScreen("cart"));
  document.getElementById("cart-empty-go-menu").addEventListener("click", () => switchScreen("menu"));
  document.getElementById("cart-back-menu").addEventListener("click", () => switchScreen("menu"));
  document.getElementById("btn-submit-order").addEventListener("click", submitOrder);
  document.getElementById("success-back-menu").addEventListener("click", () => switchScreen("menu"));
  document.getElementById("success-go-club").addEventListener("click", () => switchScreen("club"));
  document.getElementById("admin-refresh").addEventListener("click", loadAllData);
  document.getElementById("modal-close").addEventListener("click", () => {
    document.getElementById("modal-overlay").classList.add("hidden");
  });

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchScreen(btn.dataset.screen));
  });

  const handleMemberChange = (event) => {
    state.selectedMemberId = event.target.value;
    renderAll();
  };
  document.getElementById("cart-member-select").addEventListener("change", handleMemberChange);
  document.getElementById("club-member-select").addEventListener("change", handleMemberChange);

  loadAllData();
}

document.addEventListener("DOMContentLoaded", init);