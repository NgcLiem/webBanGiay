document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerOffset = 80; // chiều cao header hoặc số px muốn offset
            const elementPosition = target.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = elementPosition - headerOffset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Add scroll effect to header
window.addEventListener('scroll', function () {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.background = 'rgba(255, 255, 255, 0.95)';
        header.style.backdropFilter = 'blur(10px)';
    } else {
        header.style.background = 'white';
        header.style.backdropFilter = 'none';
    }
});

// Add click animations to product cards
document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', function () {
        this.style.transform = 'scale(0.98)';
        setTimeout(() => {
            this.style.transform = 'translateY(-5px)';
        }, 150);
    });
});

document.querySelectorAll('.product-card-hot').forEach(card => {
    card.addEventListener('click', function () {
        // Add ripple effect
        const ripple = document.createElement('div');
        ripple.style.cssText = `
                    position: absolute;
                    border-radius: 50%;
                    background: rgba(0, 184, 148, 0.3);
                    transform: scale(0);
                    animation: ripple 0.6s linear;
                    pointer-events: none;
                    top: 50%;
                    left: 50%;
                    width: 100px;
                    height: 100px;
                    margin-left: -50px;
                    margin-top: -50px;
                `;

        this.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// Add CSS for ripple animation
const style = document.createElement('style');
style.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
document.head.appendChild(style);

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all product cards
document.querySelectorAll('.product-card-hot').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});

// Add hover sound effect (optional)
document.querySelectorAll('.product-card-hot').forEach(card => {
    card.addEventListener('mouseenter', () => {
        // You can add sound effects here if needed
        card.style.transform = 'translateY(-8px) scale(1.02)';
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) scale(1)';
    });
});

let cart = [];
let isCartOpen = false;

// DOM elements
const cartButton = document.getElementById('cartButton');
const cartBadge = document.getElementById('cartBadge');
const cartDropdown = document.getElementById('cartDropdown');


cartButton.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleCart();
});

// Close cart when clicking outside
document.addEventListener('click', () => {
    if (isCartOpen) {
        closeCart();
    }
});

// Prevent dropdown from closing when clicking inside
cartDropdown.addEventListener('click', (e) => {
    e.stopPropagation();
});

function toggleCart() {
    isCartOpen = !isCartOpen;
    cartDropdown.classList.toggle('show', isCartOpen);
}

function closeCart() {
    isCartOpen = false;
    cartDropdown.classList.remove('show');
}

function addToCart(id, name, price, icon) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id,
            name,
            price,
            icon,
            quantity: 1
        });
    }

    updateCart();
    showNotification(`Đã thêm ${name} vào giỏ hàng!`);

    // Add bounce animation to cart button
    cartButton.style.transform = 'scale(1.1)';
    setTimeout(() => {
        cartButton.style.transform = 'scale(1)';
    }, 200);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
    showNotification('Đã xóa sản phẩm khỏi giỏ hàng!');
}

function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            updateCart();
        }
    }
}

function updateCart() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Update badge
    cartBadge.textContent = totalItems;
    cartBadge.classList.toggle('show', totalItems > 0);

    // Update cart items display
    if (cart.length === 0) {
        cartItems.innerHTML = `
                    <div class="empty-cart">
                        <div class="empty-cart-icon">🛒</div>
                        <p>Giỏ hàng trống</p>
                    </div>
                `;
        cartFooter.style.display = 'none';
    } else {
        cartItems.innerHTML = cart.map(item => `
                    <div class="cart-item">
                        <div class="item-image">${item.icon}</div>
                        <div class="item-details">
                            <div class="item-name">${item.name}</div>
                            <div class="item-price">${formatPrice(item.price)}</div>
                            <div class="item-quantity">
                                <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                                <span class="qty-number">${item.quantity}</span>
                                <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                                <button class="remove-btn" onclick="removeFromCart(${item.id})">Xóa</button>
                            </div>
                        </div>
                    </div>
                `).join('');

        cartFooter.style.display = 'block';
        cartTotal.textContent = formatPrice(totalPrice);
    }
}

function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(price);
}

function showNotification(message) {
    notification.textContent = message;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function checkout() {
    if (cart.length === 0) return;

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    showNotification(`Thanh toán thành công! Tổng: ${formatPrice(total)}`);

    // Clear cart
    cart = [];
    updateCart();
    closeCart();
}        