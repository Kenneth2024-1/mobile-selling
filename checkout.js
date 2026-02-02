// Simplified Checkout Functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('Checkout initialized');
    
    // Setup checkout button if it exists
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Checkout clicked');
            openCheckoutModal();
        });
    }
    
    // Setup place order button
    const placeOrderBtn = document.getElementById('place-order-btn');
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Place order clicked');
            placeOrder();
        });
    }
    
    // Setup close buttons
    const closeModalBtn = document.querySelector('.close-modal');
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', function() {
            closeCheckoutModal();
        });
    }
    
    const closeConfirmationBtn = document.getElementById('close-confirmation');
    if (closeConfirmationBtn) {
        closeConfirmationBtn.addEventListener('click', function() {
            closeConfirmationModal();
        });
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('checkout-modal')) {
            closeCheckoutModal();
        }
        if (e.target.classList.contains('confirmation-modal')) {
            closeConfirmationModal();
        }
    });
});

function openCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    if (!modal) {
        console.error('Checkout modal not found');
        return;
    }
    
    // Check if cart is empty
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert('Your cart is empty! Please add items before checkout.');
        return;
    }
    
    // Calculate and display order summary
    updateOrderSummary();
    
    // Show modal
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    console.log('Checkout modal opened');
}

function closeCheckoutModal() {
    const modal = document.getElementById('checkout-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        console.log('Checkout modal closed');
    }
}

function closeConfirmationModal() {
    const modal = document.getElementById('confirmation-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        console.log('Confirmation modal closed');
        
        // Clear cart
        localStorage.removeItem('cart');
        
        // Update cart display
        if (window.cart) {
            window.cart.cart = [];
            window.cart.updateCartCount();
            if (window.cart.displayCartItems) {
                window.cart.displayCartItems();
            }
        }
    }
}

function updateOrderSummary() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Update order items
    const orderItemsContainer = document.getElementById('order-summary-items');
    if (orderItemsContainer) {
        let html = '';
        let subtotal = 0;
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            
            html += `
                <div class="order-item">
                    <div class="order-item-info">
                        <h4>${item.name} × ${item.quantity}</h4>
                        <p>${item.description || ''}</p>
                    </div>
                    <div class="order-item-price">KSH ${itemTotal.toLocaleString()}</div>
                </div>
            `;
        });
        
        orderItemsContainer.innerHTML = html;
        
        // Update totals
        const shipping = 500;
        const tax = subtotal * 0.16;
        const total = subtotal + shipping + tax;
        
        document.getElementById('order-subtotal').textContent = `KSH ${subtotal.toLocaleString()}`;
        document.getElementById('order-shipping').textContent = `KSH ${shipping.toLocaleString()}`;
        document.getElementById('order-tax').textContent = `KSH ${tax.toLocaleString()}`;
        document.getElementById('order-total').textContent = `KSH ${total.toLocaleString()}`;
    }
}

function placeOrder() {
    console.log('Placing order...');
    
    // Get form data
    const form = document.getElementById('checkout-form');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    // Show loading state
    const placeOrderBtn = document.getElementById('place-order-btn');
    if (placeOrderBtn) {
        placeOrderBtn.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i> Processing...';
        placeOrderBtn.disabled = true;
    }
    
    // Simulate order processing
    setTimeout(() => {
        // Generate order ID
        const orderId = 'PH-' + Math.floor(100000 + Math.random() * 900000);
        
        // Update order ID in confirmation modal
        const orderIdElement = document.getElementById('order-id');
        if (orderIdElement) {
            orderIdElement.textContent = orderId;
        }
        
        // Close checkout modal
        closeCheckoutModal();
        
        // Show confirmation modal
        const confirmationModal = document.getElementById('confirmation-modal');
        if (confirmationModal) {
            confirmationModal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
        
        // Reset button
        if (placeOrderBtn) {
            placeOrderBtn.innerHTML = 'Place Order <i class="bx bx-check"></i>';
            placeOrderBtn.disabled = false;
        }
        
        console.log('Order placed successfully:', orderId);
        
    }, 1500);
}