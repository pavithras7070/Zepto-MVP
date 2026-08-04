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

// --- Phase 2: Feedback Analytics ---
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

// --- DOM Elements ---
const productGrid = document.getElementById('product-grid');
const cartItemsContainer = document.getElementById('cart-items');
const cartCountEl = document.getElementById('cart-count');
const itemTotalEl = document.getElementById('item-total');
const grandTotalEl = document.getElementById('grand-total');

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

// --- Catalog Logic ---
function renderCatalog() {
    productGrid.innerHTML = '';
    CATALOG.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="prod-icon">${product.icon}</div>
            <div class="prod-name">${product.name}</div>
            <div class="prod-price">₹${product.price}</div>
            <button class="add-btn" onclick="addToCart('${product.id}')">Add</button>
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
    evaluateAiMission();
};

function renderCart() {
    let totalItems = 0;
    let totalPrice = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your cart is empty. Add items to get started!</p>';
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
                        <div class="prod-name">${item.product.name}</div>
                        <div class="prod-price">₹${item.product.price}</div>
                    </div>
                </div>
                <div class="cart-item-actions">
                    <button class="add-btn" style="padding:2px 8px; font-size:16px;" onclick="removeFromCart('${item.product.id}')">-</button>
                    <span class="cart-item-qty" style="margin: 0 8px;">${item.qty}</span>
                    <button class="add-btn" style="padding:2px 8px; font-size:16px;" onclick="addToCart('${item.product.id}')">+</button>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });
    }

    cartCountEl.textContent = totalItems;
    itemTotalEl.textContent = `₹${totalPrice}`;
    grandTotalEl.textContent = `₹${totalPrice > 0 ? totalPrice + 15 : 0}`;
}

// --- AI Mission Engine (Mock) ---
function evaluateAiMission() {
    // Only trigger if cart has >= 2 unique items
    if (cart.length < 2) {
        hideAiWidget();
        return;
    }

    const cartProductIds = cart.map(item => item.product.id);
    let inferredMission = null;
    let rawRecommendations = [];

    // Mock Rule 1: Breakfast Mission
    if (cartProductIds.includes('p1') && (cartProductIds.includes('p2') || cartProductIds.includes('p3'))) {
        inferredMission = "🍳 Looks like you're preparing breakfast.";
        rawRecommendations = [
            { id: 'p4', explanation: 'Frequently purchased by customers preparing breakfast.' },
            { id: 'p5', explanation: 'Completes a healthy breakfast.' },
            { id: 'p9', explanation: 'Popular breakfast companion.' },
            { id: 'p8', explanation: 'Often purchased with weekly grocery shopping.' }
        ];
    }
    // Mock Rule 2: Movie Night / Snacking
    else if (cartProductIds.includes('p6') && cartProductIds.includes('p7')) {
        inferredMission = "🍿 Getting ready for movie night?";
        rawRecommendations = [
            { id: 'p4', explanation: 'Need energy for a late night?' },
            { id: 'p8', explanation: 'Don\'t forget napkins for those chips!' }
        ];
    }
    // Mock Rule 3: Baby Care
    else if (cartProductIds.includes('p10') || cartProductIds.includes('p11')) {
        inferredMission = "👶 Stocking up for the little one?";
        rawRecommendations = [
            { id: 'p1', explanation: 'Dairy essentials for the household.' },
            { id: 'p8', explanation: 'Kitchen towels are always handy with kids.' }
        ];
    }
    // Fallback Mission
    else {
        inferredMission = "🛒 Getting your daily essentials?";
        rawRecommendations = [
            { id: 'p4', explanation: 'Highly rated beverage.' },
            { id: 'p8', explanation: 'Top selling household item.' }
        ];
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
