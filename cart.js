// Shopping Cart functionality
class ShoppingCart {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
        this.init();
    }

    init() {
        this.updateCartCount();
        this.updateWishlistCount();
        this.updateHeartIcons();
        this.setupEventListeners();
        
        // If we're on cart page, display cart items
        if (window.location.pathname.includes('cart.html')) {
            this.displayCartItems();
            this.setupCartEventListeners();
        }
    }

    setupEventListeners() {
        // Cart icon click to show cart items (if you have a cart dropdown)
        const cartIcon = document.querySelector('.cart-icon');
        if (cartIcon) {
            cartIcon.addEventListener('click', () => this.toggleCartDropdown());
        }
    }

    updateCartCount() {
        const cartCount = document.getElementById('cart-count');
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        if (cartCount) {
            cartCount.textContent = totalItems;
            cartCount.style.display = totalItems > 0 ? 'flex' : 'none';
        }
    }

    updateWishlistCount() {
        const wishlistCount = document.getElementById('wishlist-count');
        if (wishlistCount) {
            wishlistCount.textContent = this.wishlist.length;
            wishlistCount.style.display = this.wishlist.length > 0 ? 'flex' : 'none';
        }
    }

    updateHeartIcons() {
        document.querySelectorAll('.heart-icon').forEach(icon => {
            const productRow = icon.closest('.row');
            if (productRow && productRow.dataset.id) {
                const productId = parseInt(productRow.dataset.id);
                const isInWishlist = this.wishlist.some(item => item.id === productId);
                icon.classList.toggle('active', isInWishlist);
            }
        });
    }

    displayCartItems() {
        const cartItemsContainer = document.getElementById('cart-items');
        const emptyCartMsg = document.getElementById('empty-cart-message');
        const cartFooter = document.querySelector('.cart-footer');
        
        if (!cartItemsContainer) return;

        if (this.cart.length === 0) {
            if (emptyCartMsg) emptyCartMsg.style.display = 'block';
            if (cartFooter) cartFooter.style.display = 'none';
            cartItemsContainer.innerHTML = '';
            return;
        }

        if (emptyCartMsg) emptyCartMsg.style.display = 'none';
        if (cartFooter) cartFooter.style.display = 'block';

        let cartHTML = '';
        this.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            cartHTML += `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>${item.description}</p>
                        <div class="cart-item-controls">
                            <button class="quantity-btn minus" type="button">-</button>
                            <span class="quantity">${item.quantity}</span>
                            <button class="quantity-btn plus" type="button">+</button>
                            <button class="remove-item" type="button">Remove</button>
                        </div>
                    </div>
                    <div class="cart-item-price">
                        <h4>KSH ${itemTotal.toLocaleString()}</h4>
                        <p class="unit-price">KSH ${item.price.toLocaleString()} each</p>
                    </div>
                </div>
            `;
        });
        cartItemsContainer.innerHTML = cartHTML;
        
        // Update totals
        this.updateCartTotals();
    }

    setupCartEventListeners() {
        // Plus buttons
        document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cartItem = e.target.closest('.cart-item');
                if (cartItem) {
                    const itemId = parseInt(cartItem.dataset.id);
                    this.updateQuantity(itemId, 1);
                }
            });
        });
        
        // Minus buttons
        document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cartItem = e.target.closest('.cart-item');
                if (cartItem) {
                    const itemId = parseInt(cartItem.dataset.id);
                    this.updateQuantity(itemId, -1);
                }
            });
        });
        
        // Remove buttons
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cartItem = e.target.closest('.cart-item');
                if (cartItem) {
                    const itemId = parseInt(cartItem.dataset.id);
                    this.removeFromCart(itemId);
                }
            });
        });
    }

    updateCartTotals() {
        if (!this.cart || this.cart.length === 0) {
            document.getElementById('cart-subtotal')?.textContent = 'KSH 0';
            document.getElementById('cart-total')?.textContent = 'KSH 500';
            return;
        }

        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = 500;
        const total = subtotal + shipping;

        if (document.getElementById('cart-subtotal')) {
            document.getElementById('cart-subtotal').textContent = `KSH ${subtotal.toLocaleString()}`;
        }
        if (document.getElementById('cart-total')) {
            document.getElementById('cart-total').textContent = `KSH ${total.toLocaleString()}`;
        }
    }

    updateQuantity(itemId, change) {
        const itemIndex = this.cart.findIndex(item => item.id === itemId);
        if (itemIndex > -1) {
            this.cart[itemIndex].quantity += change;
            
            if (this.cart[itemIndex].quantity <= 0) {
                this.cart.splice(itemIndex, 1);
            }
            
            this.saveCart();
            this.updateCartCount();
            this.updateCartTotals();
            
            if (window.location.pathname.includes('cart.html')) {
                this.displayCartItems();
                this.setupCartEventListeners();
            }
            
            // Update checkout totals if checkout is open
            if (window.checkout) {
                window.checkout.calculateTotals();
                if (document.getElementById('checkout-modal')?.style.display === 'block') {
                    window.checkout.displayOrderSummary();
                }
            }
        }
    }

    removeFromCart(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.saveCart();
        this.updateCartCount();
        this.updateCartTotals();
        
        if (window.location.pathname.includes('cart.html')) {
            this.displayCartItems();
            this.setupCartEventListeners();
        }
        
        // Update checkout
        if (window.checkout) {
            window.checkout.calculateTotals();
        }
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    addToCart(productId, productName, productPrice, productImage, productDescription) {
        // Check if item already exists in cart
        const existingItemIndex = this.cart.findIndex(item => item.id === productId);
        
        if (existingItemIndex > -1) {
            // Update quantity
            this.cart[existingItemIndex].quantity += 1;
        } else {
            // Add new item
            this.cart.push({
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage,
                description: productDescription,
                quantity: 1
            });
        }
        
        this.saveCart();
        this.updateCartCount();
        this.updateCartTotals();
        
        // Show feedback
        this.showAddToCartFeedback(productName);
    }

    showAddToCartFeedback(productName) {
        // Create or show feedback toast
        let toast = document.getElementById('cart-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'cart-toast';
            toast.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: #28a745;
                color: white;
                padding: 12px 20px;
                border-radius: 5px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 1000;
                display: none;
                align-items: center;
                gap: 10px;
                font-family: Arial, sans-serif;
            `;
            document.body.appendChild(toast);
        }
        
        toast.innerHTML = `
            <i class="bx bx-check-circle" style="font-size: 1.2rem;"></i>
            <span>${productName} added to cart!</span>
        `;
        toast.style.display = 'flex';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    }

    toggleWishlist(productId) {
        const productRow = document.querySelector(`.row[data-id="${productId}"]`);
        if (!productRow) return;
        
        const productName = productRow.dataset.name || productRow.querySelector('h4').textContent;
        const productPriceText = productRow.querySelector('.price h4').textContent;
        const productPrice = extractPrice(productPriceText);
        const productImage = productRow.querySelector('img').src;
        const productDescription = productRow.querySelector('.price p').textContent;
        
        const itemIndex = this.wishlist.findIndex(item => item.id === productId);
        
        if (itemIndex > -1) {
            // Remove from wishlist
            this.wishlist.splice(itemIndex, 1);
            const heartIcon = productRow.querySelector('.heart-icon');
            if (heartIcon) {
                heartIcon.classList.remove('active');
                heartIcon.innerHTML = '<i class="bx bx-heart"></i>';
            }
        } else {
            // Add to wishlist
            this.wishlist.push({
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage,
                description: productDescription
            });
            const heartIcon = productRow.querySelector('.heart-icon');
            if (heartIcon) {
                heartIcon.classList.add('active');
                heartIcon.innerHTML = '<i class="bx bxs-heart"></i>';
            }
        }
        
        localStorage.setItem('wishlist', JSON.stringify(this.wishlist));
        this.updateWishlistCount();
    }

    toggleCartDropdown() {
        // Implement if you have a cart dropdown
        console.log('Cart dropdown toggled');
    }
}

// Checkout functionality
class Checkout {
    constructor() {
        this.checkoutModal = document.getElementById('checkout-modal');
        this.confirmationModal = document.getElementById('confirmation-modal');
        this.cart = JSON.parse(localStorage.getItem('cart')) || [];
        this.orderPlaced = false;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.calculateTotals();
    }

    setupEventListeners() {
        // Checkout button in cart page
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => this.openCheckoutModal());
        }

        // Close modal buttons
        const closeModal = document.querySelector('.close-modal');
        if (closeModal) {
            closeModal.addEventListener('click', () => this.closeCheckoutModal());
        }

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === this.checkoutModal) {
                this.closeCheckoutModal();
            }
            if (e.target === this.confirmationModal) {
                this.closeConfirmationModal();
            }
        });

        // Place order button
        const placeOrderBtn = document.getElementById('place-order-btn');
        if (placeOrderBtn) {
            placeOrderBtn.addEventListener('click', () => this.placeOrder());
        }

        // Close confirmation button
        const closeConfirmation = document.getElementById('close-confirmation');
        if (closeConfirmation) {
            closeConfirmation.addEventListener('click', () => this.closeConfirmationModal());
        }

        // Validate form fields on input
        this.setupFormValidation();
    }

    setupFormValidation() {
        const form = document.getElementById('checkout-form');
        if (!form) return;

        const fields = form.querySelectorAll('input[required], select[required]');
        fields.forEach(field => {
            field.addEventListener('blur', () => this.validateField(field));
            field.addEventListener('input', () => {
                field.style.borderColor = '';
                const errorSpan = field.parentElement.querySelector('.field-error');
                if (errorSpan) errorSpan.remove();
            });
        });

        // Email validation
        const emailField = document.getElementById('email');
        if (emailField) {
            emailField.addEventListener('blur', () => this.validateEmail(emailField));
        }

        // Phone validation
        const phoneField = document.getElementById('phone');
        if (phoneField) {
            phoneField.addEventListener('blur', () => this.validatePhone(phoneField));
        }
    }

    validateField(field) {
        if (!field.value.trim()) {
            field.style.borderColor = '#ff4d4d';
            this.showFieldError(field, 'This field is required');
            return false;
        }
        field.style.borderColor = '';
        this.removeFieldError(field);
        return true;
    }

    validateEmail(emailField) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailField.value.trim())) {
            emailField.style.borderColor = '#ff4d4d';
            this.showFieldError(emailField, 'Please enter a valid email address');
            return false;
        }
        emailField.style.borderColor = '';
        this.removeFieldError(emailField);
        return true;
    }

    validatePhone(phoneField) {
        const phoneRegex = /^(\+254|0)[17]\d{8}$/;
        const phoneNumber = phoneField.value.trim().replace(/\s/g, '');
        if (!phoneRegex.test(phoneNumber)) {
            phoneField.style.borderColor = '#ff4d4d';
            this.showFieldError(phoneField, 'Please enter a valid Kenyan phone number (e.g., 0712345678)');
            return false;
        }
        phoneField.style.borderColor = '';
        this.removeFieldError(phoneField);
        return true;
    }

    showFieldError(field, message) {
        this.removeFieldError(field);
        const errorSpan = document.createElement('span');
        errorSpan.className = 'field-error';
        errorSpan.style.cssText = `
            color: #ff4d4d;
            font-size: 0.8rem;
            display: block;
            margin-top: 5px;
        `;
        errorSpan.textContent = message;
        field.parentElement.appendChild(errorSpan);
    }

    removeFieldError(field) {
        const errorSpan = field.parentElement.querySelector('.field-error');
        if (errorSpan) {
            errorSpan.remove();
        }
    }

    openCheckoutModal() {
        if (this.cart.length === 0) {
            alert('Your cart is empty! Please add items before checkout.');
            return;
        }

        this.checkoutModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        this.displayOrderSummary();
    }

    closeCheckoutModal() {
        this.checkoutModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    closeConfirmationModal() {
        this.confirmationModal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Clear cart after successful order
        if (this.orderPlaced) {
            localStorage.removeItem('cart');
            if (window.cart) {
                window.cart.cart = [];
                window.cart.updateCartCount();
                window.cart.updateCartTotals();
                
                if (window.location.pathname.includes('cart.html')) {
                    window.cart.displayCartItems();
                }
            }
            
            this.orderPlaced = false;
        }
    }

    calculateTotals() {
        if (!this.cart || this.cart.length === 0) {
            this.updateSummary(0, 500, 0, 500);
            return;
        }

        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = 500;
        const tax = subtotal * 0.16;
        const total = subtotal + shipping + tax;

        this.updateSummary(subtotal, shipping, tax, total);
    }

    updateSummary(subtotal, shipping, tax, total) {
        const elements = {
            'subtotal': subtotal,
            'shipping': shipping,
            'tax': tax,
            'total': total,
            'order-subtotal': subtotal,
            'order-shipping': shipping,
            'order-tax': tax,
            'order-total': total
        };

        for (const [id, value] of Object.entries(elements)) {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = this.formatPrice(value);
            }
        }
    }

    displayOrderSummary() {
        const orderItemsContainer = document.getElementById('order-summary-items');
        if (!orderItemsContainer) return;

        let orderHTML = '';
        let subtotal = 0;

        this.cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;

            orderHTML += `
                <div class="order-item">
                    <div class="order-item-info">
                        <h4>${item.name} × ${item.quantity}</h4>
                        <p>${item.description}</p>
                    </div>
                    <div class="order-item-price">${this.formatPrice(itemTotal)}</div>
                </div>
            `;
        });

        orderItemsContainer.innerHTML = orderHTML;
        
        // Recalculate totals
        const shipping = 500;
        const tax = subtotal * 0.16;
        const total = subtotal + shipping + tax;
        
        this.updateSummary(subtotal, shipping, tax, total);
    }

    async placeOrder() {
        const form = document.getElementById('checkout-form');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        // Validate all fields
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');
        requiredFields.forEach(field => {
            if (!this.validateField(field)) isValid = false;
        });

        const emailField = document.getElementById('email');
        const phoneField = document.getElementById('phone');
        
        if (emailField && !this.validateEmail(emailField)) isValid = false;
        if (phoneField && !this.validatePhone(phoneField)) isValid = false;

        if (!isValid) {
            alert('Please correct the errors in the form before placing your order.');
            return;
        }

        // Get form data
        const orderData = {
            customer: {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                address: document.getElementById('address').value,
                city: document.getElementById('city').value,
                payment: document.getElementById('payment').value
            },
            items: this.cart,
            totals: {
                subtotal: this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
                shipping: 500,
                tax: this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 0.16
            }
        };

        // Simulate order processing
        this.showLoading(true);
        
        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Generate order ID
            const orderId = 'PH-' + Date.now().toString().slice(-6);
            document.getElementById('order-id').textContent = orderId;
            
            // Show confirmation modal
            this.closeCheckoutModal();
            this.showConfirmationModal();
            
            // Send confirmation email (simulated)
            this.sendConfirmationEmail(orderData.customer.email, orderId);
            
            this.orderPlaced = true;
            
        } catch (error) {
            console.error('Order processing failed:', error);
            alert('Order processing failed. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }

    showLoading(show) {
        const placeOrderBtn = document.getElementById('place-order-btn');
        if (placeOrderBtn) {
            if (show) {
                placeOrderBtn.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i> Processing...';
                placeOrderBtn.disabled = true;
            } else {
                placeOrderBtn.innerHTML = 'Place Order <i class="bx bx-check"></i>';
                placeOrderBtn.disabled = false;
            }
        }
    }

    showConfirmationModal() {
        this.confirmationModal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    sendConfirmationEmail(email, orderId) {
        console.log(`Confirmation email sent to ${email} for order ${orderId}`);
        
        const paymentMethod = document.getElementById('payment').value;
        if (paymentMethod === 'mpesa') {
            this.simulateMpesaPayment();
        }
    }

    simulateMpesaPayment() {
        console.log('Simulating M-Pesa payment request...');
        // In production, integrate with Safaricom Daraja API
    }

    formatPrice(price) {
        return `KSH ${price.toLocaleString()}`;
    }
}

// Helper functions
function extractPrice(priceText) {
    const matches = priceText.replace(/[^\d\-,\s]/g, '').match(/\d+/g);
    if (matches && matches.length > 0) {
        return parseInt(matches[0].replace(/,/g, ''));
    }
    return 0;
}

function simulateMpesaPayment(amount, phone) {
    console.log(`Sending STK Push to ${phone} for KSH ${amount}`);
    
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                transactionId: 'MPE' + Date.now(),
                message: 'Payment successful'
            });
        }, 2000);
    });
}

function initializeCart() {
    console.log('Initializing cart...');
    
    // Check if cart is already initialized
    if (!window.cart) {
        window.cart = new ShoppingCart();
        console.log('Cart initialized');
    }
    
    // Setup click handlers for Add to Cart buttons
    document.addEventListener('click', function(e) {
        // Handle Add to Cart button clicks
        if (e.target.classList.contains('add-to-cart') || e.target.closest('.add-to-cart')) {
            e.preventDefault();
            const button = e.target.classList.contains('add-to-cart') ? e.target : e.target.closest('.add-to-cart');
            const productRow = button.closest('.row');
            
            if (productRow && productRow.dataset.id) {
                const productId = parseInt(productRow.dataset.id);
                console.log('Adding to cart:', productId);
                
                // Get product details from data attributes
                const productName = productRow.dataset.name || productRow.querySelector('h4').textContent;
                const productPriceText = productRow.querySelector('.price h4').textContent;
                const productPrice = extractPrice(productPriceText);
                const productImage = productRow.querySelector('img').src;
                const productDescription = productRow.querySelector('.price p').textContent;
                
                // Add to cart
                if (window.cart) {
                    window.cart.addToCart(productId, productName, productPrice, productImage, productDescription);
                }
            }
        }
        
        // Handle heart icon clicks for wishlist
        if (e.target.classList.contains('heart-icon') || e.target.closest('.heart-icon')) {
            e.preventDefault();
            const heartIcon = e.target.classList.contains('heart-icon') ? e.target : e.target.closest('.heart-icon');
            const productRow = heartIcon.closest('.row');
            
            if (productRow && productRow.dataset.id) {
                const productId = parseInt(productRow.dataset.id);
                console.log('Toggling wishlist:', productId);
                if (window.cart) {
                    window.cart.toggleWishlist(productId);
                }
            }
        }
    });
    
    console.log('Cart initialization complete');
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize checkout
    const checkout = new Checkout();
    window.checkout = checkout;
    
    // Initialize cart
    initializeCart();
    
    // Make checkout functions available globally
    window.openCheckoutModal = function() {
        if (window.checkout) {
            window.checkout.openCheckoutModal();
        }
    };
});

// Also initialize if DOM is already loaded
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    setTimeout(() => {
        if (!window.cart) {
            const checkout = new Checkout();
            window.checkout = checkout;
            initializeCart();
        }
    }, 100);
}