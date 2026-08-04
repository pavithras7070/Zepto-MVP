// app.js - Zepto AI Shopping Assistant MVP Logic

// --- Mock Data ---
const CATALOG = [
    { id: 'p1', name: 'Milk (1L)', category: 'Dairy', price: 65, icon: '🥛', rating: 4.8, reviews: '12K', isBestSeller: true, acceptanceScore: 0.5 },
    { id: 'p2', name: 'Bread', category: 'Bakery', price: 40, icon: '🍞', rating: 4.6, reviews: '8K', isBestSeller: true, acceptanceScore: 0.5 },
    { id: 'p3', name: 'Eggs (6 pcs)', category: 'Dairy', price: 50, icon: '🥚', rating: 4.7, reviews: '10K', isBestSeller: false, acceptanceScore: 0.5 },
    { id: 'p4', name: 'Coffee', category: 'Beverages', price: 250, icon: '☕', rating: 4.9, reviews: '15K', isBestSeller: true, acceptanceScore: 0.5 },
    { id: 'p5', name: 'Fresh Apples', category: 'Fresh Produce', price: 120, icon: '🍎', rating: 4.5, reviews: '5K', isBestSeller: false, acceptanceScore: 0.5 },
    { id: 'p6', name: 'Potato Chips', category: 'Snacks', price: 20, icon: '🥔', rating: 4.4, reviews: '22K', isBestSeller: true, acceptanceScore: 0.5 },
    { id: 'p7', name: 'Cola (750ml)', category: 'Beverages', price: 40, icon: '🥤', rating: 4.3, reviews: '18K', isBestSeller: true, acceptanceScore: 0.5 },
    { id: 'p8', name: 'Kitchen Towel', category: 'Household', price: 80, icon: '🧻', rating: 4.8, reviews: '4K', isBestSeller: false, acceptanceScore: 0.5 },
    { id: 'p9', name: 'Honey', category: 'Pantry', price: 150, icon: '🍯', rating: 4.9, reviews: '9K', isBestSeller: true, acceptanceScore: 0.5 },
    { id: 'p10', name: 'Diapers', category: 'Baby Care', price: 450, icon: '👶', rating: 4.7, reviews: '6K', isBestSeller: true, acceptanceScore: 0.5 },
    { id: 'p11', name: 'Baby Wipes', category: 'Baby Care', price: 99, icon: '🧻', rating: 4.6, reviews: '3K', isBestSeller: false, acceptanceScore: 0.5 }
];

// --- Phase 2 & 3: Feedback & Persona Analytics ---
const FeedbackAnalytics = {
    log: function(event, detail, productIds = []) {
        const debugLogs = document.getElementById('debug-logs');
        if (!debugLogs) return;
        
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        
        let detailHtml = detail ? `<span class="log-detail"> - ${detail}</span>` : '';
        let scoreHtml = '';

        if (productIds.length > 0) {
            productIds.forEach(id => {
                const prod = CATALOG.find(p => p.id === id);
                if (prod && (event === 'ADD_REC' || event === 'ADD_ALL')) {
                    prod.acceptanceScore = parseFloat((prod.acceptanceScore + 0.15).toFixed(2));
                    scoreHtml += `<br><span class="log-score">↑ ${prod.name} score increased to ${prod.acceptanceScore}</span>`;
                }
            });
        }
        
        entry.innerHTML = `<span class="log-event">[${event}]</span>${detailHtml}${scoreHtml}`;
        debugLogs.prepend(entry);
    }
};

// --- State ---
let cart = []; // Array of cart items { product: Object, qty: Number }
let aiWidgetVisible = false;
let currentRecommendations = [];
const productGrid = document.getElementById('product-grid');
const cartItemsContainer = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const itemTotalEl = document.getElementById('item-total');
const grandTotalEl = document.getElementById('grand-total');
const navCartBadge = document.getElementById('nav-cart-badge');

const aiWidget = document.getElementById('ai-widget');
const aiMissionTitle = document.getElementById('ai-mission-title');
const aiRecommendationsContainer = document.getElementById('ai-recommendations');
const dismissAiBtn = document.getElementById('dismiss-ai-btn');
const addAllBtn = document.getElementById('add-all-btn');

// --- Initialization ---
function init() {
    renderCatalog();
    renderCart();

    dismissAiBtn.addEventListener('click', () => {
        FeedbackAnalytics.log('DISMISS_WIDGET', 'User ignored current recommendations');
        hideAiWidget();
    });

    addAllBtn.addEventListener('click', () => {
        const addedIds = currentRecommendations.map(rec => rec.product.id);
        FeedbackAnalytics.log('ADD_ALL', 'User added all AI suggestions', addedIds);
        currentRecommendations.forEach(rec => {
            addToCart(rec.product.id);
        });
        hideAiWidget();
    });
}

// --- AI Widget Add Hook ---
window.addRecommendation = function(productId) {
    FeedbackAnalytics.log('ADD_REC', 'User accepted single recommendation', [productId]);
    addToCart(productId);
};

// --- Tab Navigation (Phase 3 UI Refactor) ---
window.switchTab = function(tabName) {
    const homeView = document.getElementById('home-view');
    const cartView = document.getElementById('cart-view');
    const navHome = document.getElementById('nav-home');
    const bottomNav = document.querySelector('.bottom-nav');
    const floatingCart = document.getElementById('floating-cart-container');
    const headerTop = document.querySelector('.app-header');

    if (tabName === 'home') {
        homeView.classList.remove('hidden');
        cartView.classList.add('hidden');
        navHome.classList.add('active');
        bottomNav.classList.remove('hidden');
        headerTop.classList.remove('hidden');
        if (cart.length > 0) floatingCart.style.display = 'flex';
    } else if (tabName === 'cart') {
        homeView.classList.add('hidden');
        cartView.classList.remove('hidden');
        navHome.classList.remove('active');
        bottomNav.classList.add('hidden');
        headerTop.classList.add('hidden'); // Hide original header
        floatingCart.style.display = 'none';
    }
};

// --- Catalog Logic ---
function renderCatalog() {
    productGrid.innerHTML = '';
    CATALOG.forEach(product => {
        const existingItem = cart.find(item => item.product.id === product.id);
        const qty = existingItem ? existingItem.qty : 0;
        
        let btnHtml = '';
        if (qty > 0) {
            btnHtml = `
            <div class="qty-selector-btn">
                <button onclick="removeFromCart('${product.id}')">-</button>
                <span>${qty}</span>
                <button onclick="addToCart('${product.id}')">+</button>
            </div>
            `;
        } else {
            btnHtml = `<button class="add-btn" onclick="addToCart('${product.id}')">Add</button>`;
        }

        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="prod-icon">${product.icon}</div>
            <div class="prod-name">${product.name}</div>
            <div class="prod-price">₹${product.price}</div>
            ${btnHtml}
        `;
        productGrid.appendChild(card);
    });
}

// --- Cart Logic ---
window.addToCart = function(productId) {
    const product = CATALOG.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.product.id === productId);
    if (existingItem) {
        existingItem.qty += 1;
    } else {
        cart.push({ product, qty: 1 });
    }

    renderCart();
    renderCatalog();
    evaluateAiMission();
};

window.removeFromCart = function(productId) {
    const itemIndex = cart.findIndex(item => item.product.id === productId);
    if (itemIndex > -1) {
        cart[itemIndex].qty -= 1;
        if (cart[itemIndex].qty === 0) {
            cart.splice(itemIndex, 1);
        }
    }
    renderCart();
    renderCatalog();
    evaluateAiMission();
};

function renderCart() {
    let totalItems = 0;
    let totalPrice = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-msg" style="text-align:center; padding: 24px;">Your cart is empty.</p>';
    } else {
        cartItemsContainer.innerHTML = '';
        cart.forEach(item => {
            totalItems += item.qty;
            totalPrice += item.product.price * item.qty;

            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <div class="cart-item-info">
                    <span class="prod-icon">${item.product.icon}</span>
                    <div>
                        <div class="prod-name" style="font-weight:600; font-size:14px; color:#111;">${item.product.name}</div>
                        <div style="font-size:12px; color:#666;">200 - 250 g</div>
                    </div>
                </div>
                <div style="display:flex; flex-direction:column; align-items:flex-end;">
                    <div style="display:flex; align-items:center; border:1px solid #ff3366; border-radius:6px; margin-bottom:8px;">
                        <button style="background:white; color:#ff3366; border:none; padding:4px 8px; border-radius:6px; font-weight:bold; cursor:pointer;" onclick="removeFromCart('${item.product.id}')">-</button>
                        <span style="font-weight:700; color:#ff3366; font-size:14px; min-width:16px; text-align:center;">${item.qty}</span>
                        <button style="background:white; color:#ff3366; border:none; padding:4px 8px; border-radius:6px; font-weight:bold; cursor:pointer;" onclick="addToCart('${item.product.id}')">+</button>
                    </div>
                    <div style="display:flex; align-items:center; gap:4px;">
                        <span style="text-decoration:line-through; color:#999; font-size:12px;">₹${item.product.price + 10}</span>
                        <span style="font-weight:700; color:#1b5e20; font-size:14px;">₹${item.product.price}</span>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });
    }

    // Update new Cart UI bindings
    const fcBadge = document.getElementById('nav-cart-badge');
    const cartCountText = document.getElementById('cart-count-text');
    const itemTotalEl = document.getElementById('item-total');
    const grandTotalEl = document.getElementById('grand-total');
    const btnTotalEl = document.getElementById('btn-total');
    const floatingCartContainer = document.getElementById('floating-cart-container');
    const fcIconContainer = document.querySelector('.fc-icon');
    const isCartView = !document.getElementById('cart-view').classList.contains('hidden');

    if (fcBadge) fcBadge.textContent = totalItems;
    if (cartCountText) cartCountText.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
    if (fcIconContainer && cart.length > 0) {
        // Show the icon of the last item in the cart
        fcIconContainer.innerHTML = cart[cart.length - 1].product.icon;
    }
    
    if (itemTotalEl) itemTotalEl.textContent = `₹${totalPrice}`;
    let finalPay = totalPrice > 0 ? totalPrice + 30 : 0;
    if (grandTotalEl) grandTotalEl.textContent = `₹${finalPay}`;
    if (btnTotalEl) btnTotalEl.textContent = `₹${finalPay}`;

    if (floatingCartContainer) {
        if (totalItems > 0 && !isCartView) {
            floatingCartContainer.style.display = 'flex';
        } else {
            floatingCartContainer.style.display = 'none';
        }
    }
}

// --- AI Mission Engine (v2 - Phase 3) ---
function evaluateAiMission() {
    if (cart.length === 0) {
        hideAiWidget();
        return;
    }

    const cartProductIds = cart.map(item => item.product.id);
    let inferredMission = null;
    let rawRecommendations = [];

    // Phase 1/2 Standard Logic (Requires >= 2 items)
    if (cart.length >= 2) {
        if (cartProductIds.includes('p1') && (cartProductIds.includes('p2') || cartProductIds.includes('p3'))) {
            inferredMission = "🍳 Looks like you're preparing breakfast.";
            rawRecommendations = [
                { id: 'p4', explanation: 'Frequently purchased by customers preparing breakfast.' },
                { id: 'p5', explanation: 'Completes a healthy breakfast.' },
                { id: 'p9', explanation: 'Popular breakfast companion.' },
                { id: 'p8', explanation: 'Often purchased with weekly grocery shopping.' }
            ];
        }
        else if (cartProductIds.includes('p6') && cartProductIds.includes('p7')) {
            inferredMission = "🍿 Getting ready for movie night?";
            rawRecommendations = [
                { id: 'p4', explanation: 'Need energy for a late night?' },
                { id: 'p8', explanation: 'Don\'t forget napkins for those chips!' }
            ];
        }
        else {
            inferredMission = "🛒 Getting your daily essentials?";
            rawRecommendations = [
                { id: 'p4', explanation: 'Highly rated beverage.' },
                { id: 'p8', explanation: 'Top selling household item.' }
            ];
        }
    }

    // Hide if no mission triggered
    if (!inferredMission) {
        hideAiWidget();
        return;
    }

    // Filter out recommendations that are already in the cart
    const finalRecommendations = rawRecommendations
        .filter(rec => !cartProductIds.includes(rec.id))
        .map(rec => ({
            product: CATALOG.find(p => p.id === rec.id),
            explanation: rec.explanation
        }))
        .filter(rec => rec.product !== undefined) // Ensure product exists
        .sort((a, b) => b.product.acceptanceScore - a.product.acceptanceScore); // Rank by Phase 2 ML score

    if (finalRecommendations.length > 0) {
        currentRecommendations = finalRecommendations;
        FeedbackAnalytics.log('IMPRESSION', `Widget shown for mission: ${inferredMission.split(' ')[0]}`);
        showAiWidget(inferredMission, finalRecommendations);
    } else {
        hideAiWidget();
    }
}

function showAiWidget(title, recommendations) {
    aiMissionTitle.textContent = title;
    
    aiRecommendationsContainer.innerHTML = '';
    recommendations.forEach(rec => {
        const prod = rec.product;
        const badgeHtml = prod.isBestSeller ? `<span class="rec-badge">Best Seller</span>` : '';
        
        const card = document.createElement('div');
        card.className = 'ai-rec-card';
        card.innerHTML = `
            <div class="rec-header">
                <div>
                    <div class="prod-icon" style="font-size: 24px; text-align: left;">${prod.icon}</div>
                    <div class="prod-name">${prod.name}</div>
                    <div style="font-size: 10px; color: var(--text-muted); margin-top:2px;">${prod.category}</div>
                </div>
                <div style="text-align: right;">
                    ${badgeHtml}
                    <div class="rec-rating">⭐ ${prod.rating} (${prod.reviews})</div>
                </div>
            </div>
            <div class="ai-explanation">
                <div style="font-size: 10px; font-weight: 700; color: #ff3366; margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
                    <span style="font-size: 12px;">✨</span> Why this?
                </div>
                ${rec.explanation}
            </div>
            <div class="rec-footer">
                <span class="prod-price">₹${prod.price}</span>
                <button class="add-btn" onclick="addRecommendation('${prod.id}')">＋ Add</button>
            </div>
        `;
        aiRecommendationsContainer.appendChild(card);
    });

    aiWidget.classList.remove('hidden');
    aiWidgetVisible = true;
}

function hideAiWidget() {
    aiWidget.classList.add('hidden');
    aiWidgetVisible = false;
    currentRecommendations = [];
}

// Run init
init();

// Enable mouse drag-to-scroll for desktop testing
const aiScrollContainer = document.getElementById('ai-recommendations');
let isDown = false;
let startX;
let scrollLeft;

aiScrollContainer.addEventListener('mousedown', (e) => {
    isDown = true;
    aiScrollContainer.style.cursor = 'grabbing';
    startX = e.pageX - aiScrollContainer.offsetLeft;
    scrollLeft = aiScrollContainer.scrollLeft;
});
aiScrollContainer.addEventListener('mouseleave', () => {
    isDown = false;
    aiScrollContainer.style.cursor = 'auto';
});
aiScrollContainer.addEventListener('mouseup', () => {
    isDown = false;
    aiScrollContainer.style.cursor = 'auto';
});
aiScrollContainer.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - aiScrollContainer.offsetLeft;
    const walk = (x - startX) * 1.5; // Scroll speed
    aiScrollContainer.scrollLeft = scrollLeft - walk;
});
