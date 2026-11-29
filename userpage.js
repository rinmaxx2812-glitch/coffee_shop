// 1. Default Menu & Category Data
const DEFAULT_CATEGORIES = ["Hot Coffee", "Iced Coffee", "Signature Coffee"];

const DEFAULT_COFFEE_MENU = [
  {
    id: 1,
    category: "Hot Coffee",
    name: "Espresso",
    price: 3500,
    photo: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    category: "Hot Coffee",
    name: "Americano",
    price: 4000,
    photo: "https://images.unsplash.com/photo-1551030173-122aabc4489c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    category: "Hot Coffee",
    name: "Caffè Latte",
    price: 5000,
    photo: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    category: "Hot Coffee",
    name: "Cappuccino",
    price: 5000,
    photo: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    category: "Iced Coffee",
    name: "Iced Americano",
    price: 4500,
    photo: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    category: "Iced Coffee",
    name: "Iced Caffè Latte",
    price: 5500,
    photo: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 7,
    category: "Iced Coffee",
    name: "Cold Brew",
    price: 5500,
    photo: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 8,
    category: "Signature Coffee",
    name: "Caramel Macchiato",
    price: 6000,
    photo: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 9,
    category: "Signature Coffee",
    name: "Caffè Mocha",
    price: 5800,
    photo: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 10,
    category: "Signature Coffee",
    name: "Ko Phyo Special Roast",
    price: 6500,
    photo: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80"
  }
];

const FALLBACK_COFFEE_PHOTO =
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80";

const TABLE_LIST = ["T-01", "T-02", "T-03", "T-04", "T-05", "T-06", "T-07", "T-08"];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

// Credentials
const ADMIN_USER = "Ko Phyo";
const ADMIN_PASS = "Phyo1500";
const TABLE_ACCESS_PASS = "Phyo1500";

const ORDERS_STORAGE_KEY = "kophyo_orders_by_table_v1";
const PAID_BILLS_STORAGE_KEY = "kophyo_paid_bills_v1";
const RECORDS_STORAGE_KEY = "kophyo_paid_records_v1";
const CHEF_QUEUE_STORAGE_KEY = "kophyo_chef_queue_v1";
const WAITER_QUEUE_STORAGE_KEY = "kophyo_waiter_queue_v1";
const VOUCHER_READY_STORAGE_KEY = "kophyo_voucher_ready_v2";
const MENU_STORAGE_KEY = "kophyo_coffee_menu_v1";
const CATEGORY_STORAGE_KEY = "kophyo_categories_v1";

function loadJsonFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJsonToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

// 2. State
let categories = loadJsonFromStorage(CATEGORY_STORAGE_KEY, DEFAULT_CATEGORIES);
if (!Array.isArray(categories) || categories.length === 0) {
  categories = [...DEFAULT_CATEGORIES];
}

let coffeeMenu = loadJsonFromStorage(MENU_STORAGE_KEY, DEFAULT_COFFEE_MENU);
if (!Array.isArray(coffeeMenu) || coffeeMenu.length === 0) {
  coffeeMenu = [...DEFAULT_COFFEE_MENU];
}

const ordersByTable = loadJsonFromStorage(ORDERS_STORAGE_KEY, {});
let paidBills = loadJsonFromStorage(PAID_BILLS_STORAGE_KEY, []);
if (!Array.isArray(paidBills)) paidBills = [];

let paidRecords = loadJsonFromStorage(RECORDS_STORAGE_KEY, []);
if (!Array.isArray(paidRecords)) paidRecords = [];

let chefQueue = loadJsonFromStorage(CHEF_QUEUE_STORAGE_KEY, []);
if (!Array.isArray(chefQueue)) chefQueue = [];

let waiterQueue = loadJsonFromStorage(WAITER_QUEUE_STORAGE_KEY, []);
if (!Array.isArray(waiterQueue)) waiterQueue = [];

let voucherReadyByTable = loadJsonFromStorage(VOUCHER_READY_STORAGE_KEY, {});
if (!voucherReadyByTable || typeof voucherReadyByTable !== "object") {
  voucherReadyByTable = {};
}

// Staged selections before clicking Order button: { [menuId]: qty }
let draftOrderMap = {};
let isTableUnlocked = false;

let activeTabIndex = 0;
let selectedCategory = categories[0] || "Hot Coffee";
let selectedTable = "T-01";
let cashierInspectTable = "T-01";
let isAdminLoggedIn = false;
let activeAdminSection = "cashier";
let incomeReportMode = "monthly";

function ensureTableCart(tableKey) {
  if (!Array.isArray(ordersByTable[tableKey])) {
    ordersByTable[tableKey] = [];
  }
  return ordersByTable[tableKey];
}

function getCurrentCart() {
  return ensureTableCart(selectedTable);
}

function setCurrentCart(nextCart) {
  ordersByTable[selectedTable] = Array.isArray(nextCart) ? nextCart : [];
  saveJsonToStorage(ORDERS_STORAGE_KEY, ordersByTable);
}

function getTableFinishedCount(tableKey, menuName) {
  const tKey = String(tableKey || "").trim();
  const mName = String(menuName || "").trim();
  if (!voucherReadyByTable[tKey] || typeof voucherReadyByTable[tKey] !== "object") {
    return 0;
  }
  return Number(voucherReadyByTable[tKey][mName] || 0);
}

function clearTableFinishedCounts(tableKey) {
  if (voucherReadyByTable[tableKey]) {
    delete voucherReadyByTable[tableKey];
    saveJsonToStorage(VOUCHER_READY_STORAGE_KEY, voucherReadyByTable);
  }
}

function formatCurrentTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

// 3. DOM Elements
const pillBar = document.getElementById("nav-pill-bar");
const indicator = document.getElementById("nav-indicator");
const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page-view");
const bottomNav = document.getElementById("bottom-nav");
const categoryBar = document.getElementById("category-bar");
const menuGrid = document.getElementById("menu-grid");
const draftOrderInfoEl = document.getElementById("draft-order-info");
const menuSubmitOrderBtn = document.getElementById("menu-submit-order-btn");
const voucherBody = document.getElementById("voucher-body");
const grandTotalEl = document.getElementById("grand-total");
const paymentTotalEl = document.getElementById("payment-total");
const orderCountEl = document.getElementById("order-count");
const openOrderBtn = document.getElementById("open-order-btn");
const clearVoucherBtn = document.getElementById("clear-voucher-btn");

// Table Lock & Selection Elements
const openTableBtn = document.getElementById("open-table-btn");
const tableNoEl = document.getElementById("table-no");
const voucherTableEl = document.getElementById("voucher-table");
const tableLockForm = document.getElementById("table-lock-form");
const tableAccessPasswordInput = document.getElementById("table-access-password");
const tableLockErrorEl = document.getElementById("table-lock-error");
const tableLockCancelBtn = document.getElementById("table-lock-cancel-btn");
const lockTableAgainBtn = document.getElementById("lock-table-again-btn");
const tableGrid = document.getElementById("table-grid");
const tableOptions = document.querySelectorAll(".table-option");
const backToMenuBtn = document.getElementById("back-to-menu-btn");

// Yes / No Confirm Modal Elements
const confirmModalBackdropEl = document.getElementById("confirm-modal-backdrop");
const confirmModalTitleEl = document.getElementById("confirm-modal-title");
const confirmModalMessageEl = document.getElementById("confirm-modal-message");
const confirmYesBtnEl = document.getElementById("confirm-yes-btn");
const confirmNoBtnEl = document.getElementById("confirm-no-btn");
let pendingConfirmAction = null;

function openConfirmModal(title, message, onYes) {
  pendingConfirmAction = typeof onYes === "function" ? onYes : null;
  if (confirmModalTitleEl) confirmModalTitleEl.textContent = title;
  if (confirmModalMessageEl) confirmModalMessageEl.textContent = message;
  if (confirmModalBackdropEl) {
    confirmModalBackdropEl.classList.add("open");
    confirmModalBackdropEl.setAttribute("aria-hidden", "false");
  }
}

function closeConfirmModal() {
  pendingConfirmAction = null;
  if (confirmModalBackdropEl) {
    confirmModalBackdropEl.classList.remove("open");
    confirmModalBackdropEl.setAttribute("aria-hidden", "true");
  }
}

if (confirmNoBtnEl) {
  confirmNoBtnEl.addEventListener("click", closeConfirmModal);
}

if (confirmYesBtnEl) {
  confirmYesBtnEl.addEventListener("click", () => {
    const action = pendingConfirmAction;
    closeConfirmModal();
    if (action) action();
  });
}

// Admin Elements
const openAdminBtn = document.getElementById("open-admin-btn");
const adminLoginForm = document.getElementById("admin-login-form");
const adminUsernameInput = document.getElementById("admin-username");
const adminPasswordInput = document.getElementById("admin-password");
const loginErrorEl = document.getElementById("login-error");
const loginBackBtn = document.getElementById("login-back-btn");
const adminToMenuBtn = document.getElementById("admin-to-menu-btn");
const adminLogoutBtn = document.getElementById("admin-logout-btn");

const sidebarItems = document.querySelectorAll(".sidebar-item");
const adminPanels = document.querySelectorAll(".admin-panel");

// Cashier DOM Elements
const cashierTableListEl = document.getElementById("cashier-table-list");
const cashierSelectedTableEl = document.getElementById("cashier-selected-table");
const cashierVoucherTableEl = document.getElementById("cashier-voucher-table");
const cashierVoucherSubtitleEl = document.getElementById("cashier-voucher-subtitle");
const cashierVoucherBodyEl = document.getElementById("cashier-voucher-body");
const cashierBillTotalEl = document.getElementById("cashier-bill-total");
const cashierPaymentMethodEl = document.getElementById("cashier-payment-method");
const paidBillBtn = document.getElementById("paid-bill-btn");

// Income Report DOM Elements
const incomeMonthlyCardBtnEl = document.getElementById("income-monthly-card-btn");
const incomeYearlyCardBtnEl = document.getElementById("income-yearly-card-btn");
const incomePeriodBoxEl = document.getElementById("income-period-box");
const incomeMonthFilterWrapEl = document.getElementById("income-month-filter-wrap");
const incomeMonthSelectEl = document.getElementById("income-month-select");
const incomeYearSelectEl = document.getElementById("income-year-select");
const incomeTodayTotalEl = document.getElementById("income-today-total");
const incomeTodayMetaEl = document.getElementById("income-today-meta");
const incomeMonthlyTotalEl = document.getElementById("income-monthly-total");
const incomeMonthlyMetaEl = document.getElementById("income-monthly-meta");
const incomeYearlyTotalEl = document.getElementById("income-yearly-total");
const incomeYearlyMetaEl = document.getElementById("income-yearly-meta");
const incomePeriodTitleEl = document.getElementById("income-period-title");
const incomePeriodDescEl = document.getElementById("income-period-desc");
const incomePeriodTotalEl = document.getElementById("income-period-total");
const incomePeriodColLabelEl = document.getElementById("income-period-col-label");
const incomePeriodBodyEl = document.getElementById("income-period-body");
const incomeKpayAmountEl = document.getElementById("income-kpay-amount");
const incomeKpayBarEl = document.getElementById("income-kpay-bar");
const incomeMoneyAmountEl = document.getElementById("income-money-amount");
const incomeMoneyBarEl = document.getElementById("income-money-bar");
const incomeByTableListEl = document.getElementById("income-by-table-list");

// Statistics Table DOM Elements
const recordsTotalRowsEl = document.getElementById("records-total-rows");
const recordsTotalAmountEl = document.getElementById("records-total-amount");
const recordsTableBodyEl = document.getElementById("records-table-body");

// Chef & Waiter DOM Elements
const chefTableBodyEl = document.getElementById("chef-table-body");
const chefPendingCountEl = document.getElementById("chef-pending-count");
const waiterTableBodyEl = document.getElementById("waiter-table-body");
const waiterPendingCountEl = document.getElementById("waiter-pending-count");

// Add Menu & Add Category DOM Elements
const addMenuFormEl = document.getElementById("add-menu-form");
const menuNameInputEl = document.getElementById("menu-name-input");
const menuPriceInputEl = document.getElementById("menu-price-input");
const menuCategorySelectEl = document.getElementById("menu-category-select");
const menuPhotoFileEl = document.getElementById("menu-photo-file");
const menuPhotoUrlEl = document.getElementById("menu-photo-url");
const addMenuFeedbackEl = document.getElementById("add-menu-feedback");
const adminMenuCountEl = document.getElementById("admin-menu-count");
const adminMenuListBodyEl = document.getElementById("admin-menu-list-body");

const addCategoryFormEl = document.getElementById("add-category-form");
const categoryNameInputEl = document.getElementById("category-name-input");
const addCategoryFeedbackEl = document.getElementById("add-category-feedback");
const adminCategoryCountEl = document.getElementById("admin-category-count");
const adminCategoryListBodyEl = document.getElementById("admin-category-list-body");

function formatPrice(amount) {
  return `${Number(amount || 0).toLocaleString()} MMK`;
}

function getCartTotals(items) {
  const list = Array.isArray(items) ? items : [];
  const totalQty = list.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  const grandTotal = list.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
    0
  );
  return { totalQty, grandTotal };
}

// 4. Page & Bottom Navigation Switching
function moveIndicator(index) {
  if (!indicator) return;
  indicator.style.transform = `translateX(${index * 100}%)`;
}

function showPageById(pageId) {
  pages.forEach((page) => {
    page.classList.toggle("active", page.id === pageId);
  });
  if (categoryBar) {
    categoryBar.style.display = pageId === "page-menu" ? "flex" : "none";
  }
  if (bottomNav) {
    bottomNav.style.display = pageId === "page-admin" ? "none" : "flex";
  }
}

function switchTab(index) {
  activeTabIndex = index;
  navItems.forEach((btn, i) => {
    btn.classList.toggle("active", i === activeTabIndex);
  });
  moveIndicator(activeTabIndex);

  const targetPage = navItems[activeTabIndex]?.dataset.page;
  if (targetPage) {
    showPageById(`page-${targetPage}`);
  }
}

navItems.forEach((item, index) => {
  item.addEventListener("mouseenter", () => {
    moveIndicator(index);
    navItems.forEach((btn, i) => btn.classList.toggle("hovered", i === index));
  });

  item.addEventListener("click", () => {
    switchTab(index);
  });
});

if (pillBar) {
  pillBar.addEventListener("mouseleave", () => {
    navItems.forEach((btn) => btn.classList.remove("hovered"));
    moveIndicator(activeTabIndex);
  });
}

// Admin Sidebar Navigation
function switchAdminSection(sectionKey) {
  activeAdminSection = sectionKey;

  sidebarItems.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === sectionKey);
  });

  adminPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === `admin-panel-${sectionKey}`);
  });

  if (sectionKey === "cashier") {
    renderCashierPage();
  } else if (sectionKey === "monthly-summary") {
    renderMonthlySummary();
  } else if (sectionKey === "records") {
    renderRecordsTable();
  } else if (sectionKey === "chef") {
    renderChefPage();
  } else if (sectionKey === "waiter") {
    renderWaiterPage();
  } else if (sectionKey === "add-menu") {
    renderCategorySelectOptions();
    renderAdminMenuList();
  } else if (sectionKey === "add-category") {
    renderAdminCategoryList();
  }
}

sidebarItems.forEach((btn) => {
  btn.addEventListener("click", () => {
    const sectionKey = btn.dataset.section;
    if (sectionKey) {
      switchAdminSection(sectionKey);
    }
  });
});

// Logo click -> Admin Login Page
if (openAdminBtn) {
  openAdminBtn.addEventListener("click", () => {
    navItems.forEach((btn) => btn.classList.remove("active"));
    if (loginErrorEl) loginErrorEl.textContent = "";

    if (isAdminLoggedIn) {
      cashierInspectTable = selectedTable;
      switchAdminSection(activeAdminSection);
      showPageById("page-admin");
    } else {
      showPageById("page-admin-login");
    }
  });
}

if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = adminUsernameInput ? adminUsernameInput.value.trim() : "";
    const password = adminPasswordInput ? adminPasswordInput.value.trim() : "";

    if (username === ADMIN_USER && password === ADMIN_PASS) {
      isAdminLoggedIn = true;
      cashierInspectTable = selectedTable;
      if (loginErrorEl) loginErrorEl.textContent = "";
      if (adminPasswordInput) adminPasswordInput.value = "";
      switchAdminSection("cashier");
      showPageById("page-admin");
    } else if (loginErrorEl) {
      loginErrorEl.textContent = "Invalid username or password.";
    }
  });
}

if (loginBackBtn) {
  loginBackBtn.addEventListener("click", () => {
    if (loginErrorEl) loginErrorEl.textContent = "";
    switchTab(0);
  });
}

if (adminToMenuBtn) {
  adminToMenuBtn.addEventListener("click", () => {
    switchTab(0);
  });
}

if (adminLogoutBtn) {
  adminLogoutBtn.addEventListener("click", () => {
    isAdminLoggedIn = false;
    activeAdminSection = "cashier";
    if (adminUsernameInput) adminUsernameInput.value = "";
    if (adminPasswordInput) adminPasswordInput.value = "";
    switchTab(0);
  });
}

// Table No. Password Gate (Password Only: Phyo1500)
if (openTableBtn) {
  openTableBtn.addEventListener("click", () => {
    navItems.forEach((btn) => btn.classList.remove("active"));
    if (tableLockErrorEl) tableLockErrorEl.textContent = "";
    if (tableAccessPasswordInput) tableAccessPasswordInput.value = "";

    if (isTableUnlocked) {
      showPageById("page-table");
    } else {
      showPageById("page-table-lock");
    }
  });
}

if (tableLockForm) {
  tableLockForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const enteredPass = tableAccessPasswordInput ? tableAccessPasswordInput.value.trim() : "";
    if (enteredPass === TABLE_ACCESS_PASS) {
      isTableUnlocked = true;
      if (tableLockErrorEl) tableLockErrorEl.textContent = "";
      if (tableAccessPasswordInput) tableAccessPasswordInput.value = "";
      showPageById("page-table");
    } else if (tableLockErrorEl) {
      tableLockErrorEl.textContent = "Incorrect password.";
    }
  });
}

if (tableLockCancelBtn) {
  tableLockCancelBtn.addEventListener("click", () => {
    if (tableLockErrorEl) tableLockErrorEl.textContent = "";
    if (tableAccessPasswordInput) tableAccessPasswordInput.value = "";
    switchTab(0);
  });
}

if (lockTableAgainBtn) {
  lockTableAgainBtn.addEventListener("click", () => {
    isTableUnlocked = false;
    switchTab(0);
  });
}

if (backToMenuBtn) {
  backToMenuBtn.addEventListener("click", () => {
    switchTab(0);
  });
}

if (tableGrid) {
  tableGrid.addEventListener("click", (e) => {
    const option = e.target.closest(".table-option");
    if (!option) return;

    const nextTable = (option.dataset.table || option.textContent || "").trim();
    if (!nextTable) return;

    selectedTable = nextTable;
    cashierInspectTable = nextTable;
    draftOrderMap = {};
    ensureTableCart(selectedTable);

    if (tableNoEl) tableNoEl.textContent = selectedTable;
    if (voucherTableEl) voucherTableEl.textContent = selectedTable;

    tableOptions.forEach((btn) => {
      const btnTable = (btn.dataset.table || btn.textContent || "").trim();
      btn.classList.toggle("active", btnTable === selectedTable);
    });

    renderDraftInfo();
    renderVoucher();
    switchTab(0);
  });
}

// Topbar "Order" button -> submits staged items if any, then jumps to Voucher page
if (openOrderBtn) {
  openOrderBtn.addEventListener("click", () => {
    const hasDraft = Object.values(draftOrderMap).some((qty) => Number(qty || 0) > 0);
    if (hasDraft) {
      submitDraftOrderToVoucher();
    }
    switchTab(1);
  });
}

// 5. Category Bar & Menu Rendering (Staged Selection -> Order Button Submits)
function renderCategoryBar() {
  if (!categoryBar) return;
  if (!categories.includes(selectedCategory)) {
    selectedCategory = categories[0] || "";
  }

  categoryBar.innerHTML = categories
    .map((catName) => {
      const isActive = catName === selectedCategory;
      return `<button type="button" class="cat-pill ${isActive ? "active" : ""}" data-category="${catName}">${catName}</button>`;
    })
    .join("");
}

if (categoryBar) {
  categoryBar.addEventListener("click", (e) => {
    const pill = e.target.closest(".cat-pill");
    if (!pill) return;
    const catName = (pill.dataset.category || pill.textContent || "").trim();
    if (!catName) return;
    selectedCategory = catName;
    renderCategoryBar();
    renderMenu();
  });
}

function getDraftTotalQty() {
  return Object.values(draftOrderMap).reduce((sum, qty) => sum + Number(qty || 0), 0);
}

function renderDraftInfo() {
  if (!draftOrderInfoEl) return;
  const draftQty = getDraftTotalQty();
  draftOrderInfoEl.textContent = `Selected to Order: ${draftQty} item(s) (${selectedTable})`;
}

function renderMenu() {
  if (!menuGrid) return;
  renderDraftInfo();

  const filteredItems = coffeeMenu.filter(
    (item) => item.category === selectedCategory
  );

  if (filteredItems.length === 0) {
    menuGrid.innerHTML = `
      <div class="page-card" style="grid-column: 1 / -1; text-align: center;">
        <p class="empty-row">No menu items in "${selectedCategory}" yet.</p>
      </div>
    `;
    return;
  }

  menuGrid.innerHTML = filteredItems
    .map((item) => {
      const stagedQty = Number(draftOrderMap[item.id] || 0);
      const label = stagedQty > 0 ? `+ Order (${stagedQty})` : "+ Order";
      return `
        <article class="coffee-card">
          <img src="${item.photo || FALLBACK_COFFEE_PHOTO}" alt="${item.name}" class="coffee-photo" />
          <div class="coffee-info">
            <h3 class="coffee-name">${item.name}</h3>
            <div class="coffee-bottom">
              <span class="coffee-price">${formatPrice(item.price)}</span>
              <button type="button" class="add-btn" data-id="${item.id}">${label}</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

if (menuGrid) {
  menuGrid.addEventListener("click", (e) => {
    const addBtn = e.target.closest(".add-btn");
    if (!addBtn) return;

    const id = Number(addBtn.dataset.id);
    if (!id) return;

    // Stage item only; do NOT add to voucher or chef until Order button is clicked
    draftOrderMap[id] = Number(draftOrderMap[id] || 0) + 1;
    renderMenu();
  });
}

function submitDraftOrderToVoucher() {
  const entries = Object.entries(draftOrderMap).filter(([, qty]) => Number(qty || 0) > 0);
  if (entries.length === 0) return;

  const cart = [...getCurrentCart()];

  entries.forEach(([idStr, addQty]) => {
    const id = Number(idStr);
    const qtyToAdd = Number(addQty || 0);
    const coffee = coffeeMenu.find((item) => item.id === id);
    if (!coffee || qtyToAdd <= 0) return;

    const existingIdx = cart.findIndex((item) => item.id === id);
    if (existingIdx !== -1) {
      cart[existingIdx] = {
        ...cart[existingIdx],
        qty: Number(cart[existingIdx].qty || 0) + qtyToAdd
      };
    } else {
      cart.push({
        id: coffee.id,
        name: coffee.name,
        price: coffee.price,
        qty: qtyToAdd
      });
    }

    enqueueChefOrder(selectedTable, coffee.name, qtyToAdd);
  });

  draftOrderMap = {};
  setCurrentCart(cart);
  syncToCashier(selectedTable);
  renderMenu();
  renderVoucher();
}

if (menuSubmitOrderBtn) {
  menuSubmitOrderBtn.addEventListener("click", () => {
    submitDraftOrderToVoucher();
    switchTab(1);
  });
}

// 6. Add Menu & Add Category Management
function renderCategorySelectOptions() {
  if (!menuCategorySelectEl) return;
  menuCategorySelectEl.innerHTML = categories
    .map((cat) => `<option value="${cat}">${cat}</option>`)
    .join("");
}

function renderAdminCategoryList() {
  if (adminCategoryCountEl) adminCategoryCountEl.textContent = categories.length;
  if (!adminCategoryListBodyEl) return;

  if (categories.length === 0) {
    adminCategoryListBodyEl.innerHTML = `
      <tr>
        <td colspan="3" class="empty-row">Category မရှိသေးပါ။</td>
      </tr>
    `;
    return;
  }

  adminCategoryListBodyEl.innerHTML = categories
    .map(
      (cat, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${cat}</strong></td>
        <td>
          <button
            type="button"
            class="delete-record-btn"
            data-delete-category="${cat}"
          >
            Delete
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

function renderAdminMenuList() {
  if (adminMenuCountEl) adminMenuCountEl.textContent = coffeeMenu.length;
  if (!adminMenuListBodyEl) return;

  if (coffeeMenu.length === 0) {
    adminMenuListBodyEl.innerHTML = `
      <tr>
        <td colspan="5" class="empty-row">Menu item မရှိသေးပါ။</td>
      </tr>
    `;
    return;
  }

  adminMenuListBodyEl.innerHTML = coffeeMenu
    .map(
      (item) => `
      <tr>
        <td><img src="${item.photo || FALLBACK_COFFEE_PHOTO}" alt="${item.name}" class="admin-thumb-img" /></td>
        <td><strong>${item.name}</strong></td>
        <td>${item.category}</td>
        <td><strong>${formatPrice(item.price)}</strong></td>
        <td>
          <button
            type="button"
            class="delete-record-btn"
            data-delete-menu-id="${item.id}"
          >
            Delete
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

function readUploadedImageAsDataUrl(fileInput) {
  return new Promise((resolve) => {
    const file = fileInput && fileInput.files && fileInput.files[0];
    if (!file) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

if (addCategoryFormEl) {
  addCategoryFormEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const catName = categoryNameInputEl ? categoryNameInputEl.value.trim() : "";
    if (!catName) return;

    const exists = categories.some((c) => c.toLowerCase() === catName.toLowerCase());
    if (exists) {
      if (addCategoryFeedbackEl) {
        addCategoryFeedbackEl.textContent = `"${catName}" category already exists.`;
      }
      return;
    }

    categories.push(catName);
    saveJsonToStorage(CATEGORY_STORAGE_KEY, categories);

    if (categoryNameInputEl) categoryNameInputEl.value = "";
    if (addCategoryFeedbackEl) {
      addCategoryFeedbackEl.textContent = `Added category "${catName}"!`;
    }

    renderCategoryBar();
    renderCategorySelectOptions();
    renderAdminCategoryList();
  });
}

if (adminCategoryListBodyEl) {
  adminCategoryListBodyEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-delete-category]");
    if (!btn) return;
    const catToDelete = btn.dataset.deleteCategory;
    if (!catToDelete) return;

    categories = categories.filter((c) => c !== catToDelete);
    if (categories.length === 0) {
      categories = [...DEFAULT_CATEGORIES];
    }
    saveJsonToStorage(CATEGORY_STORAGE_KEY, categories);

    if (selectedCategory === catToDelete) {
      selectedCategory = categories[0];
    }

    renderCategoryBar();
    renderCategorySelectOptions();
    renderAdminCategoryList();
    renderMenu();
  });
}

if (addMenuFormEl) {
  addMenuFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = menuNameInputEl ? menuNameInputEl.value.trim() : "";
    const price = menuPriceInputEl ? Number(menuPriceInputEl.value) : 0;
    const category = menuCategorySelectEl ? menuCategorySelectEl.value : selectedCategory;
    const urlValue = menuPhotoUrlEl ? menuPhotoUrlEl.value.trim() : "";

    if (!name || !Number.isFinite(price) || price <= 0 || !category) return;

    const uploadedDataUrl = await readUploadedImageAsDataUrl(menuPhotoFileEl);
    const photo = uploadedDataUrl || urlValue || FALLBACK_COFFEE_PHOTO;

    const newItem = {
      id: Date.now(),
      category,
      name,
      price,
      photo
    };

    coffeeMenu.push(newItem);
    saveJsonToStorage(MENU_STORAGE_KEY, coffeeMenu);

    if (menuNameInputEl) menuNameInputEl.value = "";
    if (menuPriceInputEl) menuPriceInputEl.value = "";
    if (menuPhotoFileEl) menuPhotoFileEl.value = "";
    if (menuPhotoUrlEl) menuPhotoUrlEl.value = "";

    if (addMenuFeedbackEl) {
      addMenuFeedbackEl.textContent = `Added "${name}" (${formatPrice(price)}) under ${category}!`;
    }

    selectedCategory = category;
    renderCategoryBar();
    renderMenu();
    renderAdminMenuList();
  });
}

if (adminMenuListBodyEl) {
  adminMenuListBodyEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-delete-menu-id]");
    if (!btn) return;
    const menuId = Number(btn.dataset.deleteMenuId);
    if (!menuId) return;

    coffeeMenu = coffeeMenu.filter((item) => item.id !== menuId);
    saveJsonToStorage(MENU_STORAGE_KEY, coffeeMenu);
    renderMenu();
    renderAdminMenuList();
  });
}

// 7. Chef & Waiter Queue Helpers
// status: "pending" (shows Finish) | "cancel_requested" (shows Order Cancel)
function enqueueChefOrder(tableKey, menuName, qty) {
  const numQty = Number(qty || 0);
  if (numQty <= 0) return;

  chefQueue.push({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    time: formatCurrentTime(),
    tableNumber: tableKey,
    menu: menuName,
    quantity: numQty,
    status: "pending"
  });
  saveJsonToStorage(CHEF_QUEUE_STORAGE_KEY, chefQueue);
}

function markChefItemsCanceled(tableKey, menuName = null, cancelQty = null) {
  if (menuName && cancelQty !== null) {
    let remainingToMark = Number(cancelQty || 0);
    for (let i = chefQueue.length - 1; i >= 0 && remainingToMark > 0; i -= 1) {
      const entry = chefQueue[i];
      if (entry.tableNumber === tableKey && entry.menu === menuName && entry.status === "pending") {
        const entryQty = Number(entry.quantity || 1);
        if (entryQty <= remainingToMark) {
          chefQueue[i] = { ...entry, status: "cancel_requested" };
          remainingToMark -= entryQty;
        } else {
          chefQueue[i] = { ...entry, quantity: entryQty - remainingToMark };
          chefQueue.splice(i + 1, 0, {
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            time: entry.time,
            tableNumber: entry.tableNumber,
            menu: entry.menu,
            quantity: remainingToMark,
            status: "cancel_requested"
          });
          remainingToMark = 0;
        }
      }
    }
  } else {
    chefQueue = chefQueue.map((entry) =>
      entry.tableNumber === tableKey && entry.status === "pending"
        ? { ...entry, status: "cancel_requested" }
        : entry
    );
  }
  saveJsonToStorage(CHEF_QUEUE_STORAGE_KEY, chefQueue);
}

function finishChefOrder(chefOrderId) {
  const idx = chefQueue.findIndex((entry) => String(entry.id) === String(chefOrderId));
  if (idx === -1) return;

  const finishedItem = chefQueue[idx];
  chefQueue.splice(idx, 1);
  saveJsonToStorage(CHEF_QUEUE_STORAGE_KEY, chefQueue);

  const targetTable = String(finishedItem.tableNumber || selectedTable).trim();
  const targetMenu = String(finishedItem.menu || "").trim();
  const finishedQty = Math.max(1, Number(finishedItem.quantity || 1));

  // Add to Waiter Page queue
  waiterQueue.push({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    tableNumber: targetTable,
    menu: targetMenu,
    quantity: finishedQty
  });
  saveJsonToStorage(WAITER_QUEUE_STORAGE_KEY, waiterQueue);

  // Increment finished count (1, 2, 3, 4, 5...) for that specific table and menu
  if (!voucherReadyByTable[targetTable] || typeof voucherReadyByTable[targetTable] !== "object") {
    voucherReadyByTable[targetTable] = {};
  }
  const prevCount = Number(voucherReadyByTable[targetTable][targetMenu] || 0);
  voucherReadyByTable[targetTable][targetMenu] = prevCount + finishedQty;
  saveJsonToStorage(VOUCHER_READY_STORAGE_KEY, voucherReadyByTable);

  renderChefPage();
  renderWaiterPage();
  renderVoucher();
}

function handleChefOrderCancel(chefOrderId) {
  // Remove directly from Chef Page without sending to Waiter Page
  chefQueue = chefQueue.filter((entry) => String(entry.id) !== String(chefOrderId));
  saveJsonToStorage(CHEF_QUEUE_STORAGE_KEY, chefQueue);
  renderChefPage();
  renderWaiterPage();
}

function serveWaiterOrder(waiterOrderId) {
  waiterQueue = waiterQueue.filter((entry) => String(entry.id) !== String(waiterOrderId));
  saveJsonToStorage(WAITER_QUEUE_STORAGE_KEY, waiterQueue);
  renderWaiterPage();
}

function renderChefPage() {
  if (chefPendingCountEl) {
    chefPendingCountEl.textContent = chefQueue.length;
  }
  if (!chefTableBodyEl) return;

  if (chefQueue.length === 0) {
    chefTableBodyEl.innerHTML = `
      <tr>
        <td colspan="5" class="empty-row">ချက်ရန် မှာယူမှု မရှိသေးပါ။</td>
      </tr>
    `;
    return;
  }

  chefTableBodyEl.innerHTML = chefQueue
    .map((entry) => {
      const isCancel = entry.status === "cancel_requested";
      const actionBtnHtml = isCancel
        ? `<button type="button" class="order-cancel-btn" data-cancel-chef-id="${entry.id}">Order Cancel</button>`
        : `<button type="button" class="finish-order-btn" data-chef-id="${entry.id}">Finish</button>`;

      return `
        <tr>
          <td>${entry.time}</td>
          <td><strong>${entry.tableNumber}</strong></td>
          <td><strong>${entry.menu}</strong></td>
          <td>${entry.quantity}</td>
          <td>
            <div class="chef-action-group">
              ${actionBtnHtml}
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderWaiterPage() {
  if (waiterPendingCountEl) {
    waiterPendingCountEl.textContent = waiterQueue.length;
  }
  if (!waiterTableBodyEl) return;

  if (waiterQueue.length === 0) {
    waiterTableBodyEl.innerHTML = `
      <tr>
        <td colspan="4" class="empty-row">ချက်ပြီးသား မှာယူမှု မရှိသေးပါ။</td>
      </tr>
    `;
    return;
  }

  waiterTableBodyEl.innerHTML = waiterQueue
    .map(
      (entry) => `
      <tr>
        <td><strong>${entry.tableNumber}</strong></td>
        <td><strong>${entry.menu}</strong></td>
        <td>${entry.quantity}</td>
        <td>
          <button
            type="button"
            class="serve-order-btn"
            data-waiter-id="${entry.id}"
          >
            Served
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

if (chefTableBodyEl) {
  chefTableBodyEl.addEventListener("click", (e) => {
    const finishBtn = e.target.closest(".finish-order-btn");
    if (finishBtn) {
      const chefId = finishBtn.dataset.chefId;
      if (chefId) finishChefOrder(chefId);
      return;
    }

    const cancelBtn = e.target.closest(".order-cancel-btn");
    if (cancelBtn) {
      const cancelId = cancelBtn.dataset.cancelChefId;
      if (cancelId) handleChefOrderCancel(cancelId);
    }
  });
}

if (waiterTableBodyEl) {
  waiterTableBodyEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".serve-order-btn");
    if (!btn) return;
    const waiterId = btn.dataset.waiterId;
    if (!waiterId) return;
    serveWaiterOrder(waiterId);
  });
}

// 8. Cart & Voucher Management (with Yes/No confirmations for +, -, and Clear)
function syncToCashier(tableKey = selectedTable) {
  cashierInspectTable = tableKey;
  saveJsonToStorage(ORDERS_STORAGE_KEY, ordersByTable);
  renderCashierPage();
  renderChefPage();
}

function applyPlusQty(id) {
  const cart = [...getCurrentCart()];
  const idx = cart.findIndex((entry) => entry.id === id);
  if (idx === -1) return;

  const targetItem = cart[idx];
  cart[idx] = { ...targetItem, qty: Number(targetItem.qty || 0) + 1 };
  setCurrentCart(cart);
  enqueueChefOrder(selectedTable, targetItem.name, 1);
  syncToCashier(selectedTable);
  renderVoucher();
}

function applyMinusQty(id) {
  const cart = [...getCurrentCart()];
  const idx = cart.findIndex((entry) => entry.id === id);
  if (idx === -1) return;

  const targetItem = cart[idx];
  const nextQty = Number(targetItem.qty || 0) - 1;

  if (nextQty <= 0) {
    cart.splice(idx, 1);
    setCurrentCart(cart);
    if (voucherReadyByTable[selectedTable] && voucherReadyByTable[selectedTable][targetItem.name]) {
      delete voucherReadyByTable[selectedTable][targetItem.name];
      saveJsonToStorage(VOUCHER_READY_STORAGE_KEY, voucherReadyByTable);
    }
  } else {
    cart[idx] = { ...targetItem, qty: nextQty };
    setCurrentCart(cart);
    if (
      voucherReadyByTable[selectedTable] &&
      Number(voucherReadyByTable[selectedTable][targetItem.name] || 0) > nextQty
    ) {
      voucherReadyByTable[selectedTable][targetItem.name] = nextQty;
      saveJsonToStorage(VOUCHER_READY_STORAGE_KEY, voucherReadyByTable);
    }
  }

  markChefItemsCanceled(selectedTable, targetItem.name, 1);
  syncToCashier(selectedTable);
  renderVoucher();
}

function renderVoucher() {
  const cart = getCurrentCart();
  const { totalQty, grandTotal } = getCartTotals(cart);

  if (tableNoEl) tableNoEl.textContent = selectedTable;
  if (voucherTableEl) voucherTableEl.textContent = selectedTable;
  if (orderCountEl) orderCountEl.textContent = totalQty;
  if (grandTotalEl) grandTotalEl.textContent = formatPrice(grandTotal);
  if (paymentTotalEl) paymentTotalEl.textContent = formatPrice(grandTotal);

  renderCashierTableList();
  if (cashierInspectTable === selectedTable) {
    renderCashierVoucher();
  }

  if (!voucherBody) return;

  if (cart.length === 0) {
    voucherBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-row">No coffee ordered yet for ${selectedTable}.</td>
      </tr>
    `;
    return;
  }

  voucherBody.innerHTML = cart
    .map((item) => {
      const finishedCount = getTableFinishedCount(selectedTable, item.name);
      const countBadge =
        finishedCount > 0
          ? `<span class="chef-ready-count-badge" title="Finished for ${selectedTable}: ${finishedCount}">${finishedCount}</span>`
          : "";

      return `
        <tr>
          <td>
            <div class="voucher-menu-cell">
              <strong>${item.name}</strong>
              ${countBadge}
            </div>
          </td>
          <td>${formatPrice(item.price)}</td>
          <td>
            <div class="qty-controls">
              <button type="button" class="qty-btn" data-id="${item.id}" data-delta="-1">-</button>
              <span>${item.qty}</span>
              <button type="button" class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
            </div>
          </td>
          <td><strong>${formatPrice(item.price * item.qty)}</strong></td>
        </tr>
      `;
    })
    .join("");
}

if (voucherBody) {
  voucherBody.addEventListener("click", (e) => {
    const qtyBtn = e.target.closest(".qty-btn");
    if (!qtyBtn) return;

    const id = Number(qtyBtn.dataset.id);
    const delta = Number(qtyBtn.dataset.delta);
    const cart = getCurrentCart();
    const item = cart.find((entry) => entry.id === id);
    if (!item) return;

    if (delta > 0) {
      openConfirmModal(
        "Order ထပ်ပေါင်းမလား?",
        `"${item.name}" order ကို ထပ်ပေါင်းမှာလား?`,
        () => applyPlusQty(id)
      );
    } else if (delta < 0) {
      openConfirmModal(
        "Order Cancel လုပ်မလား?",
        `"${item.name}" order ကို cancel လုပ်မှာလား?`,
        () => applyMinusQty(id)
      );
    }
  });
}

if (clearVoucherBtn) {
  clearVoucherBtn.addEventListener("click", () => {
    const cart = getCurrentCart();
    if (cart.length === 0) return;

    openConfirmModal(
      "Order Cancel လုပ်မလား?",
      `${selectedTable} ရဲ့ order တွေကို cancel လုပ်မှာလား? (Yes / No)`,
      () => {
        markChefItemsCanceled(selectedTable);
        setCurrentCart([]);
        clearTableFinishedCounts(selectedTable);
        syncToCashier(selectedTable);
        renderVoucher();
      }
    );
  });
}

// 9. Cashier Page, Income (လချုပ် / နှစ်ချုပ်) & Statistics Table Rendering
function renderCashierTableList() {
  if (!cashierTableListEl) return;

  cashierTableListEl.innerHTML = TABLE_LIST.map((tableKey) => {
    const items = ensureTableCart(tableKey);
    const { totalQty } = getCartTotals(items);
    const isActive = tableKey === cashierInspectTable;

    return `
      <button
        type="button"
        class="cashier-table-btn ${isActive ? "active" : ""}"
        data-cashier-table="${tableKey}"
      >
        <span>${tableKey}</span>
        <span class="cashier-table-badge">${totalQty}</span>
      </button>
    `;
  }).join("");
}

function renderCashierVoucher() {
  const items = ensureTableCart(cashierInspectTable);
  const { totalQty, grandTotal } = getCartTotals(items);

  if (cashierSelectedTableEl) cashierSelectedTableEl.textContent = cashierInspectTable;
  if (cashierVoucherTableEl) cashierVoucherTableEl.textContent = cashierInspectTable;
  if (cashierBillTotalEl) cashierBillTotalEl.textContent = formatPrice(grandTotal);

  if (cashierVoucherSubtitleEl) {
    cashierVoucherSubtitleEl.textContent =
      totalQty > 0
        ? `${totalQty} item(s) ordered on ${cashierInspectTable}`
        : `No active order on ${cashierInspectTable}`;
  }

  if (paidBillBtn) {
    paidBillBtn.disabled = items.length === 0;
  }

  if (!cashierVoucherBodyEl) return;

  if (items.length === 0) {
    cashierVoucherBodyEl.innerHTML = `
      <tr>
        <td colspan="4" class="empty-row">No active order for ${cashierInspectTable}.</td>
      </tr>
    `;
    return;
  }

  cashierVoucherBodyEl.innerHTML = items
    .map(
      (item) => `
      <tr>
        <td><strong>${item.name}</strong></td>
        <td>${formatPrice(item.price)}</td>
        <td>${item.qty}</td>
        <td><strong>${formatPrice(item.price * item.qty)}</strong></td>
      </tr>
    `
    )
    .join("");
}

function getBillDateObj(bill) {
  if (bill && bill.timestamp) {
    const parsed = new Date(bill.timestamp);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  if (bill && bill.id) {
    const fromId = new Date(Number(bill.id));
    if (!Number.isNaN(fromId.getTime())) return fromId;
  }
  return new Date();
}

function isSameCalendarDay(d1, d2) {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

function renderMonthlySummary() {
  const now = new Date();
  const selectedYear = incomeYearSelectEl
    ? Number(incomeYearSelectEl.value)
    : now.getFullYear();
  const selectedMonth = incomeMonthSelectEl
    ? Number(incomeMonthSelectEl.value)
    : now.getMonth();

  if (incomeMonthFilterWrapEl) {
    incomeMonthFilterWrapEl.style.display = incomeReportMode === "monthly" ? "flex" : "none";
  }

  if (incomeMonthlyCardBtnEl) {
    incomeMonthlyCardBtnEl.classList.toggle("active-mode", incomeReportMode === "monthly");
  }
  if (incomeYearlyCardBtnEl) {
    incomeYearlyCardBtnEl.classList.toggle("active-mode", incomeReportMode === "yearly");
  }

  const todayBills = paidBills.filter((bill) => isSameCalendarDay(getBillDateObj(bill), now));
  const todayTotal = todayBills.reduce((sum, b) => sum + Number(b.total || 0), 0);

  const yearBills = paidBills.filter((bill) => getBillDateObj(bill).getFullYear() === selectedYear);
  const yearTotal = yearBills.reduce((sum, b) => sum + Number(b.total || 0), 0);

  const monthBills = yearBills.filter((bill) => getBillDateObj(bill).getMonth() === selectedMonth);
  const monthTotal = monthBills.reduce((sum, b) => sum + Number(b.total || 0), 0);

  if (incomeTodayTotalEl) incomeTodayTotalEl.textContent = formatPrice(todayTotal);
  if (incomeTodayMetaEl) {
    incomeTodayMetaEl.textContent = `${todayBills.length} bill(s) paid today`;
  }

  const monthName = MONTH_NAMES[selectedMonth] || "Month";
  if (incomeMonthlyTotalEl) incomeMonthlyTotalEl.textContent = formatPrice(monthTotal);
  if (incomeMonthlyMetaEl) {
    incomeMonthlyMetaEl.textContent = `${monthBills.length} bill(s) in ${monthName} ${selectedYear}`;
  }

  if (incomeYearlyTotalEl) incomeYearlyTotalEl.textContent = formatPrice(yearTotal);
  if (incomeYearlyMetaEl) {
    incomeYearlyMetaEl.textContent = `${yearBills.length} bill(s) in ${selectedYear}`;
  }

  const activeBills = incomeReportMode === "yearly" ? yearBills : monthBills;
  const activePeriodTotal = activeBills.reduce((sum, b) => sum + Number(b.total || 0), 0);

  if (incomePeriodTotalEl) {
    incomePeriodTotalEl.textContent = formatPrice(activePeriodTotal);
  }

  if (incomePeriodBodyEl) {
    let rows = [];

    if (incomeReportMode === "yearly") {
      if (incomePeriodTitleEl) {
        incomePeriodTitleEl.textContent = `နှစ်ချုပ် — လစဉ် ဝင်ငွေ (${selectedYear})`;
      }
      if (incomePeriodDescEl) {
        incomePeriodDescEl.textContent = `Monthly income breakdown from January to December ${selectedYear}`;
      }
      if (incomePeriodColLabelEl) {
        incomePeriodColLabelEl.textContent = "Month";
      }

      rows = MONTH_NAMES.map((mName, monthIdx) => {
        const matched = yearBills.filter((b) => getBillDateObj(b).getMonth() === monthIdx);
        const amount = matched.reduce((sum, b) => sum + Number(b.total || 0), 0);
        return {
          label: `${mName} ${selectedYear}`,
          count: matched.length,
          amount
        };
      });
    } else {
      if (incomePeriodTitleEl) {
        incomePeriodTitleEl.textContent = `လချုပ် — တစ်နေ့စဉ် ဝင်ငွေ (${monthName} ${selectedYear})`;
      }
      if (incomePeriodDescEl) {
        incomePeriodDescEl.textContent = `Daily income breakdown for each day in ${monthName} ${selectedYear}`;
      }
      if (incomePeriodColLabelEl) {
        incomePeriodColLabelEl.textContent = "Date";
      }

      const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
      for (let day = 1; day <= daysInMonth; day += 1) {
        const matched = monthBills.filter((b) => getBillDateObj(b).getDate() === day);
        const amount = matched.reduce((sum, b) => sum + Number(b.total || 0), 0);
        const formattedDate = `${String(day).padStart(2, "0")}/${String(selectedMonth + 1).padStart(2, "0")}/${selectedYear}`;
        rows.push({
          label: formattedDate,
          count: matched.length,
          amount
        });
      }
    }

    const maxRowAmount = Math.max(...rows.map((r) => r.amount), 0);

    incomePeriodBodyEl.innerHTML = rows
      .map((row) => {
        const sharePct =
          activePeriodTotal > 0 ? Math.round((row.amount / activePeriodTotal) * 100) : 0;
        const barPct =
          maxRowAmount > 0 ? Math.round((row.amount / maxRowAmount) * 100) : 0;

        return `
          <tr>
            <td><strong>${row.label}</strong></td>
            <td>${row.count}</td>
            <td class="period-share-cell">
              <span class="period-share-text">${sharePct}%</span>
              <div class="table-income-track">
                <div class="table-income-fill" style="width: ${barPct}%;"></div>
              </div>
            </td>
            <td><strong>${formatPrice(row.amount)}</strong></td>
          </tr>
        `;
      })
      .join("");
  }

  const kpayTotal = activeBills
    .filter((b) => b.payment !== "Money")
    .reduce((sum, b) => sum + Number(b.total || 0), 0);
  const moneyTotal = activeBills
    .filter((b) => b.payment === "Money")
    .reduce((sum, b) => sum + Number(b.total || 0), 0);

  const kpayPct = activePeriodTotal > 0 ? Math.round((kpayTotal / activePeriodTotal) * 100) : 0;
  const moneyPct = activePeriodTotal > 0 ? Math.round((moneyTotal / activePeriodTotal) * 100) : 0;

  if (incomeKpayAmountEl) {
    incomeKpayAmountEl.textContent = `${formatPrice(kpayTotal)} (${kpayPct}%)`;
  }
  if (incomeKpayBarEl) {
    incomeKpayBarEl.style.width = `${kpayPct}%`;
  }

  if (incomeMoneyAmountEl) {
    incomeMoneyAmountEl.textContent = `${formatPrice(moneyTotal)} (${moneyPct}%)`;
  }
  if (incomeMoneyBarEl) {
    incomeMoneyBarEl.style.width = `${moneyPct}%`;
  }

  if (incomeByTableListEl) {
    const tableTotals = TABLE_LIST.map((tableKey) => {
      const amount = activeBills
        .filter((b) => b.table === tableKey)
        .reduce((sum, b) => sum + Number(b.total || 0), 0);
      return { tableKey, amount };
    });

    const maxTableAmount = Math.max(...tableTotals.map((t) => t.amount), 0);

    incomeByTableListEl.innerHTML = tableTotals
      .map((entry) => {
        const pct = maxTableAmount > 0 ? Math.round((entry.amount / maxTableAmount) * 100) : 0;
        return `
          <div class="table-income-row">
            <span class="table-income-name">${entry.tableKey}</span>
            <div class="table-income-track">
              <div class="table-income-fill" style="width: ${pct}%;"></div>
            </div>
            <span class="table-income-val">${formatPrice(entry.amount)}</span>
          </div>
        `;
      })
      .join("");
  }
}

function setIncomeReportMode(mode, shouldScroll = false) {
  if (mode !== "monthly" && mode !== "yearly") return;
  incomeReportMode = mode;

  if (incomeMonthlyCardBtnEl) {
    incomeMonthlyCardBtnEl.classList.toggle("active-mode", mode === "monthly");
  }
  if (incomeYearlyCardBtnEl) {
    incomeYearlyCardBtnEl.classList.toggle("active-mode", mode === "yearly");
  }

  renderMonthlySummary();

  if (shouldScroll && incomePeriodBoxEl) {
    incomePeriodBoxEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

if (incomeMonthlyCardBtnEl) {
  incomeMonthlyCardBtnEl.addEventListener("click", () => {
    setIncomeReportMode("monthly", true);
  });
}

if (incomeYearlyCardBtnEl) {
  incomeYearlyCardBtnEl.addEventListener("click", () => {
    setIncomeReportMode("yearly", true);
  });
}

if (incomeMonthSelectEl) {
  incomeMonthSelectEl.addEventListener("change", renderMonthlySummary);
}
if (incomeYearSelectEl) {
  incomeYearSelectEl.addEventListener("change", renderMonthlySummary);
}

function deleteRecordRow(recordId) {
  const targetId = String(recordId);
  const targetRow = paidRecords.find((r) => String(r.id) === targetId);
  paidRecords = paidRecords.filter((r) => String(r.id) !== targetId);
  saveJsonToStorage(RECORDS_STORAGE_KEY, paidRecords);

  if (targetRow) {
    const billIdx = paidBills.findIndex(
      (b) =>
        b.table === targetRow.tableNumber &&
        b.paidDate === targetRow.date &&
        b.paidAt === targetRow.time
    );
    if (billIdx !== -1) {
      const bill = paidBills[billIdx];
      const nextTotal = Math.max(0, Number(bill.total || 0) - Number(targetRow.totalPrice || 0));
      if (nextTotal === 0) {
        paidBills.splice(billIdx, 1);
      } else {
        paidBills[billIdx] = { ...bill, total: nextTotal };
      }
      saveJsonToStorage(PAID_BILLS_STORAGE_KEY, paidBills);
    }
  }

  renderRecordsTable();
  renderMonthlySummary();
}

function renderRecordsTable() {
  const totalRows = paidRecords.length;
  const totalAmount = paidRecords.reduce((sum, row) => sum + Number(row.totalPrice || 0), 0);

  if (recordsTotalRowsEl) recordsTotalRowsEl.textContent = totalRows;
  if (recordsTotalAmountEl) recordsTotalAmountEl.textContent = formatPrice(totalAmount);

  if (!recordsTableBodyEl) return;

  if (paidRecords.length === 0) {
    recordsTableBodyEl.innerHTML = `
      <tr>
        <td colspan="9" class="empty-row">စာရင်းဇယားထဲတွင် ငွေရှင်းပြီး data မရှိသေးပါ။</td>
      </tr>
    `;
    return;
  }

  recordsTableBodyEl.innerHTML = paidRecords
    .map((row) => {
      const paymentType = row.payment === "Money" ? "Money" : "Kpay";
      const badgeClass = paymentType === "Money" ? "money" : "kpay";

      return `
        <tr>
          <td>${row.date}</td>
          <td>${row.time}</td>
          <td><strong>${row.tableNumber}</strong></td>
          <td><strong>${row.menu}</strong></td>
          <td>${formatPrice(row.price)}</td>
          <td>${row.quantity}</td>
          <td><strong>${formatPrice(row.totalPrice)}</strong></td>
          <td><span class="payment-badge ${badgeClass}">${paymentType}</span></td>
          <td>
            <button
              type="button"
              class="delete-record-btn"
              data-delete-id="${row.id}"
              title="Delete row"
            >
              Delete
            </button>
          </td>
        </tr>
      `;
    })
    .join("");
}

if (recordsTableBodyEl) {
  recordsTableBodyEl.addEventListener("click", (e) => {
    const delBtn = e.target.closest(".delete-record-btn");
    if (!delBtn) return;
    const recordId = delBtn.dataset.deleteId;
    if (!recordId) return;
    deleteRecordRow(recordId);
  });
}

function renderCashierPage() {
  renderCashierTableList();
  renderCashierVoucher();
}

if (cashierTableListEl) {
  cashierTableListEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".cashier-table-btn");
    if (!btn) return;

    const tableKey = btn.dataset.cashierTable;
    if (!tableKey) return;

    cashierInspectTable = tableKey;
    renderCashierPage();
  });
}

if (paidBillBtn) {
  paidBillBtn.addEventListener("click", () => {
    const items = ensureTableCart(cashierInspectTable);
    const { grandTotal } = getCartTotals(items);

    if (!Array.isArray(items) || items.length === 0 || grandTotal <= 0) {
      ordersByTable[cashierInspectTable] = [];
      saveJsonToStorage(ORDERS_STORAGE_KEY, ordersByTable);
      clearTableFinishedCounts(cashierInspectTable);
      if (selectedTable === cashierInspectTable) {
        renderVoucher();
      }
      renderCashierPage();
      return;
    }

    const validItems = items.filter(
      (item) => Number(item.qty || 0) > 0 && Number(item.price || 0) > 0
    );
    if (validItems.length === 0) return;

    const paymentMethod =
      cashierPaymentMethodEl && cashierPaymentMethodEl.value === "Money"
        ? "Money"
        : "Kpay";

    const validTotal = validItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
      0
    );
    if (validTotal <= 0) return;

    const now = new Date();
    const paidDate = now.toLocaleDateString();
    const paidAt = formatCurrentTime();

    const newRows = validItems.map((item, idx) => ({
      id: Date.now() + idx,
      date: paidDate,
      time: paidAt,
      tableNumber: cashierInspectTable,
      menu: item.name,
      price: Number(item.price || 0),
      quantity: Number(item.qty || 0),
      totalPrice: Number(item.price || 0) * Number(item.qty || 0),
      payment: paymentMethod
    }));

    paidRecords = [...newRows, ...paidRecords];
    saveJsonToStorage(RECORDS_STORAGE_KEY, paidRecords);

    paidBills.unshift({
      id: Date.now(),
      table: cashierInspectTable,
      items: validItems.map((item) => ({ ...item })),
      total: validTotal,
      payment: paymentMethod,
      paidDate,
      paidAt,
      timestamp: now.toISOString()
    });
    saveJsonToStorage(PAID_BILLS_STORAGE_KEY, paidBills);

    ordersByTable[cashierInspectTable] = [];
    saveJsonToStorage(ORDERS_STORAGE_KEY, ordersByTable);
    clearTableFinishedCounts(cashierInspectTable);

    if (selectedTable === cashierInspectTable) {
      renderVoucher();
    }

    renderCashierPage();
    renderMonthlySummary();
    renderRecordsTable();
    switchAdminSection("records");
  });
}

// Live sync across tabs/windows
window.addEventListener("storage", (event) => {
  if (
    event.key === ORDERS_STORAGE_KEY ||
    event.key === PAID_BILLS_STORAGE_KEY ||
    event.key === RECORDS_STORAGE_KEY ||
    event.key === CHEF_QUEUE_STORAGE_KEY ||
    event.key === WAITER_QUEUE_STORAGE_KEY ||
    event.key === VOUCHER_READY_STORAGE_KEY ||
    event.key === MENU_STORAGE_KEY ||
    event.key === CATEGORY_STORAGE_KEY
  ) {
    const freshOrders = loadJsonFromStorage(ORDERS_STORAGE_KEY, {});
    Object.keys(ordersByTable).forEach((k) => delete ordersByTable[k]);
    Object.assign(ordersByTable, freshOrders);

    paidBills = loadJsonFromStorage(PAID_BILLS_STORAGE_KEY, []);
    if (!Array.isArray(paidBills)) paidBills = [];

    paidRecords = loadJsonFromStorage(RECORDS_STORAGE_KEY, []);
    if (!Array.isArray(paidRecords)) paidRecords = [];

    chefQueue = loadJsonFromStorage(CHEF_QUEUE_STORAGE_KEY, []);
    if (!Array.isArray(chefQueue)) chefQueue = [];

    waiterQueue = loadJsonFromStorage(WAITER_QUEUE_STORAGE_KEY, []);
    if (!Array.isArray(waiterQueue)) waiterQueue = [];

    voucherReadyByTable = loadJsonFromStorage(VOUCHER_READY_STORAGE_KEY, {});
    if (!voucherReadyByTable || typeof voucherReadyByTable !== "object") {
      voucherReadyByTable = {};
    }

    const freshCats = loadJsonFromStorage(CATEGORY_STORAGE_KEY, DEFAULT_CATEGORIES);
    if (Array.isArray(freshCats) && freshCats.length > 0) categories = freshCats;

    const freshMenu = loadJsonFromStorage(MENU_STORAGE_KEY, DEFAULT_COFFEE_MENU);
    if (Array.isArray(freshMenu) && freshMenu.length > 0) coffeeMenu = freshMenu;

    renderCategoryBar();
    renderMenu();
    renderVoucher();
    renderCashierPage();
    renderChefPage();
    renderWaiterPage();
    renderMonthlySummary();
    renderRecordsTable();
    renderCategorySelectOptions();
    renderAdminMenuList();
    renderAdminCategoryList();
  }
});

// 10. Initial Render
renderCategoryBar();
renderMenu();
renderVoucher();
renderChefPage();
renderWaiterPage();
renderMonthlySummary();
renderRecordsTable();
renderCategorySelectOptions();
renderAdminMenuList();
renderAdminCategoryList();