// ← ТВОИ ДАННЫЕ БОТА (замени!)
const BOT_TOKEN = '8235090821:AAFRoieMAgoA2ytq8CHt88I2FozsoFvWulc';  // ТВОЙ ТОКЕН от @BotFather
const CHAT_ID = '@uzbek_ozero?direct';  // ТВОЙ ЧАТ: @username или ID группы

const menuItems = [
    { id: 1, name: 'Узбекский плов', price: 800, img: 'https://images.unsplash.com/photo-1579586140626-717340640187?w=400', desc: 'Классический плов из элитного риса с бараниной и специями' },
    { id: 2, name: 'Манты с бараниной', price: 550, img: 'https://images.unsplash.com/photo-1621996346565-e3adc590e5f7?w=400', desc: 'Паровые манты с сочной бараниной, луком и специями' },
    { id: 3, name: 'Шашлык из баранины', price: 650, img: 'https://images.unsplash.com/photo-1612366454071-72e8e25024de?w=400', desc: 'Сочный шашлык маринованный в горных травах' },
    { id: 4, name: 'Лагман по-узбекски', price: 450, img: 'https://images.unsplash.com/photo-1603048297194-9ce268efe1e8?w=400', desc: 'Потягучие лапши с говядиной и овощами' },
    { id: 5, name: 'Самса с тыквой', price: 250, img: 'https://images.unsplash.com/photo-1579586140626-717340640187?w=400', desc: 'Хрустящая самса с ароматной тыквой' },
    { id: 6, name: 'Шурпа', price: 400, img: 'https://images.unsplash.com/photo-1621996346565-e3adc590e5f7?w=400', desc: 'Питательный суп с бараниной и свежими овощами' }
];

let cart = [];
let currentDish = null;

document.addEventListener('DOMContentLoaded', function() {
    loadMenu();
    updateCartCount();
});

// ← ВСЕ ОСТАЛЬНЫЕ ФУНКЦИИ ОСТАЮТСЯ БЕЗ ИЗМЕНЕНИЙ
function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
}

function toggleMenu() {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.classList.toggle('active');
}

function loadMenu() {
    const menuGrid = document.getElementById('menu-grid');
    menuGrid.innerHTML = menuItems.map(item => `
        <div class="menu-item" onclick="openDishModal(${item.id})">
            <img src="${item.img}" alt="${item.name}" loading="lazy">
            <div class="menu-item-content">
                <h3>${item.name}</h3>
                <p>${item.desc}</p>
                <div class="price">${item.price} ₽</div>
            </div>
        </div>
    `).join('');
}

function openDishModal(id) {
    currentDish = menuItems.find(item => item.id === id);
    document.getElementById('dish-title').textContent = currentDish.name;
    document.getElementById('dish-image').src = currentDish.img;
    document.getElementById('dish-description').textContent = currentDish.desc;
    document.getElementById('dish-price').textContent = `${currentDish.price} ₽`;
    document.getElementById('quantity').value = 1;
    document.getElementById('dish-modal').style.display = 'block';
}

function closeDishModal() {
    document.getElementById('dish-modal').style.display = 'none';
}

function changeQuantity(delta) {
    const qtyInput = document.getElementById('quantity');
    let qty = parseInt(qtyInput.value);
    qty = Math.max(1, Math.min(10, qty + delta));
    qtyInput.value = qty;
}

document.getElementById('add-to-cart-btn').addEventListener('click', function() {
    const qty = parseInt(document.getElementById('quantity').value);
    const existingItem = cart.find(item => item.id === currentDish.id);
    if (existingItem) {
        existingItem.quantity += qty;
    } else {
        cart.push({ ...currentDish, quantity: qty });
    }
    updateCart();
    closeDishModal();
    showNotification('Добавлено в корзину!');
});

function toggleCart() {
    const modal = document.getElementById('cart-modal');
    modal.style.display = modal.style.display === 'block' ? 'none' : 'block';
}

function updateCart() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const cartCount = document.getElementById('cart-count');

    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; padding: 2rem;">Корзина пуста</p>';
        cartTotal.textContent = '0';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.price * item.quantity} ₽</p>
                    <small>×${item.quantity}</small>
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})">Удалить</button>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        cartTotal.textContent = total;
    }

    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

// ← НОВАЯ ФУНКЦИЯ ОТПРАВКИ В TELEGRAM
async function placeOrder() {
    if (cart.length === 0) return;

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const orderText = `
🛒 <b>Новый заказ из сайта!</b>

🍽️ <b>Блюда:</b>
${cart.map(item => `• ${item.name} ×${item.quantity} = ${item.price * item.quantity}₽`).join('\n')}

💰 <b>Итого: ${total}₽</b>
⏰ Время: ${new Date().toLocaleString('ru-RU')}

🌐 Сайт: Восточный уют у озера
📍 Челябинск, у озера Шершни
    `.trim();

    try {
        const response = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: CHAT_ID,
                text: orderText,
                parse_mode: 'HTML'
            })
        });

        const result = await response.json();

        if (result.ok) {
            showNotification('✅ Заказ отправлен в Telegram!');
            cart = [];
            updateCart();
            toggleCart();
        } else {
            throw new Error(result.description);
        }
    } catch (error) {
        console.error('Ошибка отправки:', error);
        alert('Ошибка отправки заказа. Проверь токен бота и chat_id.\n' + error.message);
    }
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: var(--primary-gold);
        color: #000;
        padding: 1rem 2rem;
        border-radius: 10px;
        z-index: 3000;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);
