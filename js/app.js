// Load cart from localStorage
let cart = JSON.parse(localStorage.getItem("gadgetforge-cart")) || [];

// ========== Helper functions ==========
function saveCart() {
  localStorage.setItem("gadgetforge-cart", JSON.stringify(cart));
}

function formatPrice(price) {
  return `$${price}`;
}

// ========== Search and sort (works with HTML cards) ==========
function updateProductList() {
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const container = document.getElementById("productsContainer");
  const emptyMsg = document.getElementById("emptyProducts");

  if (!searchInput || !sortSelect || !container) return;

  const cards = Array.from(container.querySelectorAll(".product-card"));
  const searchTerm = searchInput.value.toLowerCase();
  const sortValue = sortSelect.value;

  let visibleCount = 0;

  // Filter
  cards.forEach(card => {
    const name = card.dataset.name || "";
    if (name.includes(searchTerm)) {
      card.style.display = "block";
      visibleCount++;
    } else {
      card.style.display = "none";
    }
  });

  // Show/hide empty message
  if (emptyMsg) {
    emptyMsg.hidden = visibleCount > 0;
  }

  // Sort
  cards.sort((a, b) => {
    if (sortValue === "name") {
      return (a.dataset.name || "").localeCompare(b.dataset.name || "");
    } else if (sortValue === "price-low") {
      return Number(a.dataset.price) - Number(b.dataset.price);
    } else if (sortValue === "price-high") {
      return Number(b.dataset.price) - Number(a.dataset.price);
    }
    return 0;
  });

  // Reorder in the DOM
  cards.forEach(card => container.appendChild(card));
}

// ========== Cart functions ==========
function addToCart(productId) {
  // Simple product lookup from the cards
  const card = document.querySelector(`.product-card__btn[data-id="${productId}"]`)?.closest(".product-card");
  if (!card) return;

  const name = card.querySelector(".product-card__name").textContent;
  const price = Number(card.dataset.price);

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: productId, name, price, quantity: 1 });
  }

  saveCart();
  alert(`${name} added to cart`);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  displayCart();
}

function displayCart() {
  const container = document.getElementById("cartContainer");
  const emptyMsg = document.getElementById("emptyCart");
  const totalEl = document.getElementById("cartTotal");

  if (!container) return;

  container.innerHTML = "";

  if (cart.length === 0) {
    if (emptyMsg) emptyMsg.hidden = false;
    if (totalEl) totalEl.textContent = "Total: $0";
    return;
  }

  if (emptyMsg) emptyMsg.hidden = true;

  let total = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;

    const row = document.createElement("div");
    row.className = "cart__item";

    row.innerHTML = `
      <div>
        <strong>${item.name}</strong><br>
        <span>${formatPrice(item.price)} × ${item.quantity}</span>
      </div>
      <button class="remove-btn" data-id="${item.id}">Remove</button>
    `;

    container.appendChild(row);
  });

  if (totalEl) totalEl.textContent = `Total: ${formatPrice(total)}`;
}

// ========== Event listeners ==========
document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");
  const productsContainer = document.getElementById("productsContainer");

  if (searchInput && sortSelect) {
    searchInput.addEventListener("input", updateProductList);
    sortSelect.addEventListener("change", updateProductList);
    updateProductList();
  }

  if (productsContainer) {
    productsContainer.addEventListener("click", (e) => {
      if (e.target.classList.contains("product-card__btn")) {
        const id = Number(e.target.dataset.id);
        addToCart(id);
      }
    });
  }

  const cartContainer = document.getElementById("cartContainer");
  if (cartContainer) {
    displayCart();

    cartContainer.addEventListener("click", (e) => {
      if (e.target.classList.contains("remove-btn")) {
        const id = Number(e.target.dataset.id);
        removeFromCart(id);
      }
    });
  }

  const orderForm = document.getElementById("orderForm");
  if (orderForm) {
    orderForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const message = document.getElementById("orderMessage");
      if (message) {
        message.hidden = false;
        message.textContent = "Thank you! Your order has been placed.";
      }

      cart = [];
      saveCart();
      orderForm.reset();
    });
  }
});