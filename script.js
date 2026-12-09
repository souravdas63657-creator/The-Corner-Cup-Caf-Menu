// 1. Menu Data (12 items: 4 Coffee, 4 Snacks, 4 Desserts)
const menuItems = [
  // --- COFFEE ---
  {
    id: 1,
    name: "Classic Cappuccino",
    category: "coffee",
    price: 180,
    description: "Rich espresso topped with velvety steamed milk and a thick foam layer.",
    image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600"
  },
  {
    id: 2,
    name: "Iced Caramel Latte",
    category: "coffee",
    price: 210,
    description: "Chilled espresso poured over milk, ice, and house-made salted caramel.",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600"
  },
  {
    id: 3,
    name: "Hazelnut Cold Brew",
    category: "coffee",
    price: 195,
    description: "Slow-steeped 18-hour cold brew infused with roasted hazelnut syrup.",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=600"
  },
  {
    id: 4,
    name: "Café Mocha",
    category: "coffee",
    price: 200,
    description: "Bold espresso blended with dark Belgian chocolate and steamed milk.",
    image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=600"
  },

  // --- SNACKS ---
  {
    id: 5,
    name: "Butter Croissant",
    category: "snacks",
    price: 140,
    description: "Flaky, golden-brown French pastry baked fresh every morning.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600"
  },
  {
    id: 6,
    name: "Grilled Pesto Sandwich",
    category: "snacks",
    price: 240,
    description: "Sourdough toast layered with basil pesto, roasted tomatoes, and melted mozzarella.",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600"
  },
  {
    id: 7,
    name: "Avocado Sourdough Toast",
    category: "snacks",
    price: 260,
    description: "Artisan sourdough topped with smashed avocado, chili flakes, and a squeeze of lime.",
    image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600"
  },
  {
    id: 8,
    name: "Cheese Garlic Bread",
    category: "snacks",
    price: 150,
    description: "Warm toasted baguette brushed with herb garlic butter and melted mozzarella.",
    image: "https://images.unsplash.com/photo-1573140401552-3fab0b24306f?w=600"
  },

  // --- DESSERTS ---
  {
    id: 9,
    name: "Belgian Chocolate Brownie",
    category: "desserts",
    price: 160,
    description: "Warm, fudgy dark chocolate brownie with a crisp crinkle top.",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600"
  },
  {
    id: 10,
    name: "Blueberry Cheesecake",
    category: "desserts",
    price: 230,
    description: "Creamy baked cheesecake on a biscuit crust topped with berry compote.",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=600"
  },
  {
    id: 11,
    name: "Classic Tiramisu",
    category: "desserts",
    price: 250,
    description: "Espresso-soaked ladyfingers layered with mascarpone cream and dusted with cocoa.",
    image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600"
  },
  {
    id: 12,
    name: "Warm Cinnamon Roll",
    category: "desserts",
    price: 145,
    description: "Soft, freshly baked brioche swirl spiced with cinnamon and glazed with vanilla icing.",
    image: "https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=600"
  }
];

// 2. App State
let activeCategory = "all";
let searchQuery = "";
let cart = {}; // Stores { itemId: quantity }
let toastTimeout = null;

// 3. Select DOM Elements
const menuGrid = document.getElementById("menu-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("search-input");
const searchClear = document.getElementById("search-clear");
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");

const cartFab = document.getElementById("cart-fab");
const cartCountEl = document.getElementById("cart-count");
const cartFabTotalEl = document.getElementById("cart-fab-total");
const cartOverlay = document.getElementById("cart-overlay");
const cartDrawer = document.getElementById("cart-drawer");
const closeDrawerBtn = document.getElementById("close-drawer");
const drawerItemsEl = document.getElementById("drawer-items");
const drawerTotalPriceEl = document.getElementById("drawer-total-price");
const checkoutBtn = document.getElementById("checkout-btn");
const clearCartBtn = document.getElementById("clear-cart-btn");
const toastEl = document.getElementById("toast");

// 4. Show Non-Blocking Toast Message
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

// 5. Filter Menu Items by Both Category and Search Query
function getFilteredItems() {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return menuItems.filter((item) => {
    const matchesCategory =
      activeCategory === "all" || item.category === activeCategory;
    const matchesSearch =
      normalizedQuery === "" ||
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });
}

// 6. Render Menu Cards (with dynamic Add / Quantity controls)
function renderMenu() {
  try {
    if (!menuGrid) return;
    const items = getFilteredItems();

    if (items.length === 0) {
      menuGrid.innerHTML = `
        <div class="empty-state">
          <p>No menu items match "<strong>${searchQuery}</strong>".</p>
          <button class="add-btn" id="reset-filters-btn">Show All Items</button>
        </div>
      `;
      return;
    }

    const cardsHTML = items
      .map((item) => {
        const fallbackUrl = `https://placehold.co/600x400/e6dfd5/2c1e18?text=${encodeURIComponent(item.name)}`;
        const qty = cart[item.id] || 0;

        const actionControl =
          qty === 0
            ? `<button class="add-btn" data-action="add" data-id="${item.id}">+ Add</button>`
            : `
              <div class="qty-stepper">
                <button class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">−</button>
                <span class="qty-count">${qty}</span>
                <button class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
              </div>
            `;

        return `
          <article class="menu-card">
            <img
              src="${item.image}"
              alt="${item.name}"
              loading="lazy"
              onerror="this.onerror=null; this.src='${fallbackUrl}';"
            />
            <div class="card-content">
              <div class="card-header">
                <h2>${item.name}</h2>
                <span class="price">₹${item.price}</span>
              </div>
              <p>${item.description}</p>
              <div class="card-actions">
                <span class="category-tag">${item.category}</span>
                ${actionControl}
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    menuGrid.innerHTML = cardsHTML;
  } catch (error) {
    console.error("Failed to render menu items:", error);
  }
}

// 7. Update Cart Quantity & Refresh UI
function updateCart(itemId, delta) {
  const id = Number(itemId);
  const item = menuItems.find((m) => m.id === id);
  if (!item) return;

  const currentQty = cart[id] || 0;
  const nextQty = currentQty + delta;

  if (nextQty <= 0) {
    delete cart[id];
  } else {
    cart[id] = nextQty;
    if (currentQty === 0 && delta > 0) {
      showToast(`Added ${item.name} to your order`);
    }
  }

  renderMenu();
  renderCartUI();
}

// 8. Render Floating Cart Bar & Slide-Out Drawer
function renderCartUI() {
  const entries = Object.entries(cart);
  let totalItems = 0;
  let totalPrice = 0;

  const drawerHTML = entries
    .map(([id, qty]) => {
      const item = menuItems.find((m) => m.id === Number(id));
      if (!item) return "";
      totalItems += qty;
      totalPrice += item.price * qty;

      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <h3>${item.name}</h3>
            <span>₹${item.price} × ${qty} = ₹${item.price * qty}</span>
          </div>
          <div class="qty-stepper">
            <button class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Decrease quantity">−</button>
            <span class="qty-count">${qty}</span>
            <button class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  cartCountEl.textContent = totalItems;
  cartFabTotalEl.textContent = `₹${totalPrice}`;
  drawerTotalPriceEl.textContent = `₹${totalPrice}`;

  if (totalItems > 0) {
    cartFab.classList.add("visible");
    drawerItemsEl.innerHTML = drawerHTML;
  } else {
    cartFab.classList.remove("visible");
    drawerItemsEl.innerHTML = `<p style="color: var(--text-muted); text-align: center; margin-top: 2rem;">Your order is empty.</p>`;
    closeDrawer();
  }
}

// 9. Open & Close Order Drawer
function openDrawer() {
  cartOverlay.classList.add("open");
  cartDrawer.classList.add("open");
}

function closeDrawer() {
  cartOverlay.classList.remove("open");
  cartDrawer.classList.remove("open");
}

// 10. Event Listeners
// Category Filter Buttons
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    activeCategory = button.dataset.category;
    renderMenu();
  });
});

// Live Search Input
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  searchClear.classList.toggle("visible", searchQuery.length > 0);
  renderMenu();
});

searchClear.addEventListener("click", () => {
  searchInput.value = "";
  searchQuery = "";
  searchClear.classList.remove("visible");
  searchInput.focus();
  renderMenu();
});

// Event Delegation for Menu Grid (Add, +, -, and Reset Filters)
menuGrid.addEventListener("click", (e) => {
  const target = e.target.closest("button");
  if (!target) return;

  if (target.id === "reset-filters-btn") {
    searchInput.value = "";
    searchQuery = "";
    searchClear.classList.remove("visible");
    activeCategory = "all";
    filterButtons.forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.category === "all")
    );
    renderMenu();
    return;
  }

  const action = target.dataset.action;
  const id = target.dataset.id;
  if (action === "add" || action === "increase") updateCart(id, 1);
  if (action === "decrease") updateCart(id, -1);
});

// Event Delegation inside Order Drawer
drawerItemsEl.addEventListener("click", (e) => {
  const target = e.target.closest("button");
  if (!target) return;
  const action = target.dataset.action;
  const id = target.dataset.id;
  if (action === "increase") updateCart(id, 1);
  if (action === "decrease") updateCart(id, -1);
});

// Drawer Controls
cartFab.addEventListener("click", openDrawer);
closeDrawerBtn.addEventListener("click", closeDrawer);
cartOverlay.addEventListener("click", closeDrawer);

// Place Order & Clear Order
checkoutBtn.addEventListener("click", () => {
  if (Object.keys(cart).length === 0) return;
  const total = drawerTotalPriceEl.textContent;
  cart = {};
  renderMenu();
  renderCartUI();
  showToast(`Order placed (${total})! Preparing fresh at the counter.`);
});

clearCartBtn.addEventListener("click", () => {
  cart = {};
  renderMenu();
  renderCartUI();
  showToast("Order cleared");
});

// Dark Espresso Theme Toggle
themeToggle.addEventListener("click", () => {
  const isDark = document.documentElement.dataset.theme === "dark";
  if (isDark) {
    delete document.documentElement.dataset.theme;
    themeIcon.textContent = "🌙";
    themeLabel.textContent = "Espresso Mode";
  } else {
    document.documentElement.dataset.theme = "dark";
    themeIcon.textContent = "☀️";
    themeLabel.textContent = "Cream Mode";
  }
});

// 11. Initial Render on Page Load
renderMenu();
renderCartUI();