// Mobile menu toggle
const menuIcon = document.getElementById('menu-icon');
const navMenu = document.querySelector('.navmenu');

if (menuIcon) {
    menuIcon.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuIcon.classList.toggle('bx-x');
    });
}

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!menuIcon.contains(e.target) && !navMenu.contains(e.target)) {
        navMenu.classList.remove('active');
        menuIcon.classList.remove('bx-x');
    }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
            
            // Close mobile menu after clicking
            navMenu.classList.remove('active');
            menuIcon.classList.remove('bx-x');
        }
    });
});

// Search functionality (basic)
const searchIcon = document.querySelector('.bx-search');
if (searchIcon) {
    searchIcon.addEventListener('click', () => {
        const searchTerm = prompt("Enter product name to search:");
        if (searchTerm) {
            const products = document.querySelectorAll('.row');
            products.forEach(product => {
                const productName = product.querySelector('h4').textContent.toLowerCase();
                if (productName.includes(searchTerm.toLowerCase())) {
                    product.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    product.style.boxShadow = '0 0 0 3px #ff4d4d';
                    setTimeout(() => {
                        product.style.boxShadow = '';
                    }, 2000);
                }
            });
        }
    });
}

// Initialize all functionality when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('PhoneHub e-commerce store loaded successfully!');
});