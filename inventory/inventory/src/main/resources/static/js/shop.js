let cart = [];

async function loadProducts() {
    const products = await fetchJson(`${API_BASE}/products`);
    const list = document.getElementById('products-list');
    list.innerHTML = products.map(p => `
        <div class="col-md-4 mb-4">
            <div class="card h-100">
                <div class="card-body">
                    <h5 class="card-title">${p.productName}</h5>
                    <p class="card-text text-muted">${p.category}</p>
                    <h4 class="card-text">$${p.price}</h4>
                    <p class="card-text">Stock: ${p.quantity}</p>
                    <button class="btn btn-primary w-100" onclick="addToCart(${p.productId}, '${p.productName}', ${p.price}, ${p.quantity})" ${p.quantity === 0 ? 'disabled' : ''}>
                        ${p.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function addToCart(id, name, price, maxQty) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
        if (existing.qty < maxQty) {
            existing.qty++;
        } else {
            alert('Max stock reached!');
        }
    } else {
        cart.push({ id, name, price, qty: 1, maxQty });
    }
    updateCartUI();
}

function updateCartUI() {
    document.getElementById('cart-count').innerText = cart.reduce((acc, item) => acc + item.qty, 0);
}

function showCart() {
    const tbody = document.getElementById('cart-table-body');
    let total = 0;

    tbody.innerHTML = cart.map((item, index) => {
        const itemTotal = item.price * item.qty;
        total += itemTotal;
        return `
            <tr>
                <td>${item.name}</td>
                <td>$${item.price}</td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="updateQty(${index}, -1)">-</button>
                    ${item.qty}
                    <button class="btn btn-sm btn-secondary" onclick="updateQty(${index}, 1)">+</button>
                </td>
                <td>$${itemTotal.toFixed(2)}</td>
                <td><button class="btn btn-sm btn-danger" onclick="removeFromCart(${index})">Remove</button></td>
            </tr>
        `;
    }).join('');

    document.getElementById('cart-total').innerText = total.toFixed(2);
    new bootstrap.Modal(document.getElementById('cartModal')).show();
}

function updateQty(index, change) {
    const item = cart[index];
    const newQty = item.qty + change;
    if (newQty > 0 && newQty <= item.maxQty) {
        item.qty = newQty;
        showCart(); // Refresh modal
        updateCartUI();
    }
}

function removeFromCart(index) {
    cart.splice(index, 1);
    showCart();
    updateCartUI();
}

async function placeOrder() {
    const customerName = document.getElementById('customer-name').value;
    if (!customerName) {
        alert('Please enter your name');
        return;
    }

    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }

    // First create/find customer (simplified: just create for now)
    const customer = await fetchJson(`${API_BASE}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerName, email: 'guest@example.com', phone: '0000000000', address: 'Guest Address' })
    });

    // Create Order
    const orderItems = cart.map(item => ({
        product: { productId: item.id },
        quantity: item.qty
    }));

    const order = {
        customer: { customerId: customer.customerId },
        orderItems: orderItems
    };

    try {
        await fetchJson(`${API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });

        alert('Order placed successfully!');
        cart = [];
        updateCartUI();
        bootstrap.Modal.getInstance(document.getElementById('cartModal')).hide();
        loadProducts(); // Refresh stock
    } catch (e) {
        alert('Error placing order: ' + e.message);
    }
}

loadProducts();
