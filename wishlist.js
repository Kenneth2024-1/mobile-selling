// checklist.js

let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

function updateWishlistCount() {
    const wishlistCount = wishlist.length;
    document.querySelectorAll('.wishlist-count').forEach(span => {
        span.textContent = wishlistCount;
    });
}

function updateWishlistDisplay() {
    const wishlistContainer = document.getElementById('wishlist-items');
    const wishlistCountElement = document.getElementById('wishlist-count');

    if (wishlist.length === 0) {
        wishlistContainer.innerHTML = '<p>Your wishlist is empty.</p>';
        wishlistCountElement.textContent = '0';
        return;
    }

    let itemsHTML = '';

    wishlist.forEach(item => {
        itemsHTML += `
            <div class="wishlist-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <p>${item.description}</p>
                    <p class="price">KSH ${item.price.toLocaleString()}</p>
                </div>
                <button class="remove-wishlist-item" data-id="${item.id}">Remove</button>
            </div>
        `;
    });

    wishlistContainer.innerHTML = itemsHTML;
    wishlistCountElement.textContent = wishlist.length;

    // Attach event listeners to the remove buttons
    document.querySelectorAll('.remove-wishlist-item').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.target.dataset.id;
            removeWishlistItem(productId);
        });
    });
}

function removeWishlistItem(productId) {
    wishlist = wishlist.filter(item => item.id !== productId);
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    updateWishlistDisplay();
    updateWishlistCount();
}

// Initialize the wishlist display on page load
document.addEventListener('DOMContentLoaded', () => {
    updateWishlistDisplay();
    updateWishlistCount();
});