// Wait for the DOM to be fully loaded before running scripts
document.addEventListener("DOMContentLoaded", () => {
  
  // --- CART LOGIC ---
  
  // Get cart from localStorage or initialize an empty array
  let cart = JSON.parse(localStorage.getItem('cart')) || [];

  // Function to save cart to localStorage
  function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
  }

  // Function to add item to cart
  function addToCart(productId) {
    // Find the product from our "database"
    const product = products.find(p => p.id === productId);
    
    // Check if product is already in cart
    const cartItem = cart.find(item => item.id === productId);
    
    if (cartItem) {
      // If in cart, increase quantity
      cartItem.quantity++;
    } else {
      // If not in cart, add it with quantity 1
      cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    // We removed the annoying alert() from here!
  }
  
  // Function to remove item from cart
  function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    // Re-display the cart if we are on the cart page
    if (window.location.pathname.endsWith("cart.html")) {
      displayCart();
    }
  }

  // Function to update cart item quantity
  function updateQuantity(productId, newQuantity) {
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
      if (newQuantity > 0) {
        cartItem.quantity = newQuantity;
      } else {
        // If quantity is 0 or less, remove item
        removeFromCart(productId);
        return; // Exit function since item is removed
      }
    }
    saveCart();
    // Re-display the cart if we are on the cart page
    if (window.location.pathname.endsWith("cart.html")) {
      displayCart();
    }
  }
  
  // Function to update the cart count in the navbar
  function updateCartCount() {
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
      const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
      cartCountElement.textContent = totalItems;
    }
  }
  
  // NEW FUNCTION to show confirmation on the button
  function showAddedConfirmation(button) {
      const originalText = button.innerHTML;
      button.innerHTML = 'Added!';
      button.disabled = true;
      setTimeout(() => {
          button.innerHTML = originalText;
          button.disabled = false;
      }, 1500); // Reset after 1.5 seconds
  }

  // --- PAGE-SPECIFIC LOGIC ---

  // 1. HOME PAGE (index.html)
  if (document.getElementById('product-list')) {
    displayProducts();
  }
  
  function displayProducts() {
    const productListElement = document.getElementById('product-list');
    productListElement.innerHTML = ''; // Clear existing content
    
    products.forEach(product => {
      const productCard = document.createElement('div');
      productCard.className = 'product-card';
      
      productCard.innerHTML = `
        <img src="${product.image}" alt="${product.name}">
        <div class="product-card-content">
          <h3>${product.name}</h3>
          <p class="price">$${product.price.toFixed(2)}</p>
          <button class="view-details" data-id="${product.id}">View Details</button>
          <button class="add-to-cart" data-id="${product.id}">Add to Cart</button>
        </div>
      `;
      
      productListElement.appendChild(productCard);
    });

    // Add event listeners to the new buttons
    productListElement.addEventListener('click', (e) => {
      const target = e.target;
      if (target.classList.contains('add-to-cart')) {
        const productId = parseInt(target.getAttribute('data-id'));
        addToCart(productId);
        showAddedConfirmation(target); // Use new function
      }
      if (target.classList.contains('view-details')) {
        const productId = parseInt(target.getAttribute('data-id'));
        // Redirect to product detail page with the product ID
        window.location.href = `product.html?id=${productId}`;
      }
    });
  }

  // 2. PRODUCT DETAIL PAGE (product.html)
  if (document.getElementById('product-detail')) {
    displayProductDetails();
  }

  function displayProductDetails() {
    const productDetailElement = document.getElementById('product-detail');
    
    // Get product ID from URL (e.g., "product.html?id=1")
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));
    
    if (!productId) {
      productDetailElement.innerHTML = "<p>Product not found.</p>";
      return;
    }

    const product = products.find(p => p.id === productId);
    
    if (!product) {
      productDetailElement.innerHTML = "<p>Product not found.</p>";
      return;
    }
    
    productDetailElement.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div class="details">
        <h1>${product.name}</h1>
        <p>${product.description}</p>
        <p class="price">$${product.price.toFixed(2)}</p>
        <button id="add-to-cart-detail" data-id="${product.id}">Add to Cart</button>
      </div>
    `;

    // Add event listener to the "Add to Cart" button
    document.getElementById('add-to-cart-detail').addEventListener('click', (e) => {
      const target = e.target; // Get the button element
      const productId = parseInt(target.getAttribute('data-id'));
      addToCart(productId);
      showAddedConfirmation(target); // Use new function
    });
  }

  // 3. CART PAGE (cart.html)
  if (document.getElementById('cart-items')) {
    displayCart();
  }

  function displayCart() {
    const cartItemsElement = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    cartItemsElement.innerHTML = ''; // Clear old content
    
    let total = 0;
    
    if (cart.length === 0) {
      cartItemsElement.innerHTML = '<p>Your cart is empty.</p>';
      cartTotalElement.innerHTML = '';
      return;
    }
    
    cart.forEach(item => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      
      const cartItemElement = document.createElement('div');
      cartItemElement.className = 'cart-item';
      cartItemElement.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <h3>${item.name}</h3>
          <p>$${item.price.toFixed(2)}</T_T></p>
        </div>
        <div class="cart-item-actions">
          <span>Qty:</span>
          <input type="number" class="update-quantity" data-id="${item.id}" value="${item.quantity}" min="1">
          <button class="remove-from-cart" data-id="${item.id}">Remove</button>
        </div>
        <div class="cart-item-total">
          <strong>$${itemTotal.toFixed(2)}</strong>
        </div>
      `;
      cartItemsElement.appendChild(cartItemElement);
    });
    
    cartTotalElement.textContent = `Total: $${total.toFixed(2)}`;

    // Add event listeners for cart actions
    cartItemsElement.addEventListener('click', (e) => {
      if (e.target.classList.contains('remove-from-cart')) {
        const productId = parseInt(e.target.getAttribute('data-id'));
        removeFromCart(productId);
      }
    });

    cartItemsElement.addEventListener('change', (e) => {
      if (e.target.classList.contains('update-quantity')) {
        const productId = parseInt(e.target.getAttribute('data-id'));
        const newQuantity = parseInt(e.target.value);
        updateQuantity(productId, newQuantity);
      }
    });
  }

  // --- INITIALIZE ---
  // Update cart count on every page load
  updateCartCount();
});