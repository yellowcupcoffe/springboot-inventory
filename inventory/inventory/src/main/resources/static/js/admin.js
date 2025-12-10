// Section Navigation
function showSection(sectionId) {
    document.getElementById('suppliers-section').style.display = 'none';
    document.getElementById('products-section').style.display = 'none';
    document.getElementById('orders-section').style.display = 'none';

    document.getElementById(`${sectionId}-section`).style.display = 'block';

    if (sectionId === 'suppliers') loadSuppliers();
    if (sectionId === 'products') loadProducts();
    if (sectionId === 'orders') loadOrders();
}

// Suppliers
async function loadSuppliers() {
    const suppliers = await fetchJson(`${API_BASE}/suppliers`);
    const tbody = document.getElementById('suppliers-table-body');
    tbody.innerHTML = suppliers.map(s => `
        <tr>
            <td>${s.supplierId}</td>
            <td>${s.supplierName}</td>
            <td>${s.email}</td>
            <td>${s.phone}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteSupplier(${s.supplierId})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function showAddSupplierModal() {
    new bootstrap.Modal(document.getElementById('addSupplierModal')).show();
}

async function saveSupplier() {
    const supplier = {
        supplierName: document.getElementById('supplier-name').value,
        email: document.getElementById('supplier-email').value,
        phone: document.getElementById('supplier-phone').value,
        address: document.getElementById('supplier-address').value
    };

    await fetchJson(`${API_BASE}/suppliers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplier)
    });

    bootstrap.Modal.getInstance(document.getElementById('addSupplierModal')).hide();
    loadSuppliers();
}

async function deleteSupplier(id) {
    if (confirm('Are you sure?')) {
        await fetch(`${API_BASE}/suppliers/${id}`, { method: 'DELETE' });
        loadSuppliers();
    }
}

// Products
async function loadProducts() {
    const products = await fetchJson(`${API_BASE}/products`);
    const tbody = document.getElementById('products-table-body');
    tbody.innerHTML = products.map(p => `
        <tr>
            <td>${p.productId}</td>
            <td>${p.productName}</td>
            <td>${p.category}</td>
            <td>$${p.price}</td>
            <td>${p.quantity}</td>
            <td>${p.supplier ? p.supplier.supplierName : 'N/A'}</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteProduct(${p.productId})">Delete</button>
            </td>
        </tr>
    `).join('');
}

async function showAddProductModal() {
    try {
        const suppliers = await fetchJson(`${API_BASE}/suppliers`);
        const select = document.getElementById('product-supplier');
        if (suppliers.length === 0) {
            select.innerHTML = '<option value="">No suppliers found. Add one first.</option>';
        } else {
            select.innerHTML = suppliers.map(s => `<option value="${s.supplierId}">${s.supplierName}</option>`).join('');
        }
        new bootstrap.Modal(document.getElementById('addProductModal')).show();
    } catch (error) {
        console.error("Error loading suppliers for product modal:", error);
        alert("Failed to load suppliers. Check console for details.");
    }
}

async function saveProduct() {
    const product = {
        productName: document.getElementById('product-name').value,
        category: document.getElementById('product-category').value,
        price: parseFloat(document.getElementById('product-price').value),
        quantity: parseInt(document.getElementById('product-quantity').value),
        supplier: { supplierId: parseInt(document.getElementById('product-supplier').value) }
    };

    await fetchJson(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
    });

    bootstrap.Modal.getInstance(document.getElementById('addProductModal')).hide();
    loadProducts();
}

async function deleteProduct(id) {
    if (confirm('Are you sure?')) {
        await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
        loadProducts();
    }
}

// Orders
async function loadOrders() {
    const orders = await fetchJson(`${API_BASE}/orders`);
    const tbody = document.getElementById('orders-table-body');
    tbody.innerHTML = orders.map(o => `
        <tr>
            <td>${o.orderId}</td>
            <td>${o.customer ? o.customer.customerName : 'Unknown'}</td>
            <td>${new Date(o.orderDate).toLocaleString()}</td>
            <td>$${o.totalAmount}</td>
            <td>
                <select onchange="updateOrderStatus(${o.orderId}, this.value)" class="form-select form-select-sm">
                    <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="Cancelled" ${o.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
            <td>
                <button class="btn btn-sm btn-info" onclick="viewOrderDetails(${o.orderId})">Details</button>
            </td>
        </tr>
    `).join('');
}

async function updateOrderStatus(id, status) {
    await fetch(`${API_BASE}/orders/${id}/status?status=${status}`, { method: 'PUT' });
    loadOrders();
}

async function viewOrderDetails(id) {
    try {
        const order = await fetchJson(`${API_BASE}/orders/${id}`);

        const infoDiv = document.getElementById('order-info');
        infoDiv.innerHTML = `
            <p><strong>Order ID:</strong> ${order.orderId}</p>
            <p><strong>Customer:</strong> ${order.customer ? order.customer.customerName : 'Unknown'}</p>
            <p><strong>Date:</strong> ${new Date(order.orderDate).toLocaleString()}</p>
            <p><strong>Status:</strong> ${order.status}</p>
        `;

        const tbody = document.getElementById('order-items-body');
        tbody.innerHTML = order.orderItems.map(item => `
            <tr>
                <td>${item.product ? item.product.productName : 'Unknown'}</td>
                <td>$${item.product ? item.product.price : 0}</td>
                <td>${item.quantity}</td>
                <td>$${item.subtotal}</td>
            </tr>
        `).join('');

        document.getElementById('order-total').textContent = order.totalAmount;

        new bootstrap.Modal(document.getElementById('orderDetailsModal')).show();
    } catch (error) {
        console.error("Error loading order details:", error);
        alert("Failed to load order details.");
    }
}

// Init
loadSuppliers();
