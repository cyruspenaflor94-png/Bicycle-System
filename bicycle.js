// ===== GLOBAL DATA STORAGE WITH PERSISTENCE =====
let currentUser = null;
let currentRole = null;

// Load from localStorage or use defaults
let products = JSON.parse(localStorage.getItem('products')) || [
    { id: 1, name: 'Mountain Bike', brand: 'Trek', price: 599.99, quantity: 25, minStock: 5, sku: 'BIK-001' },
    { id: 2, name: 'Road Bike', brand: 'Giant', price: 799.99, quantity: 15, minStock: 5, sku: 'BIK-002' },
    { id: 3, name: 'Hybrid Bike', brand: 'Specialized', price: 449.99, quantity: 30, minStock: 5, sku: 'BIK-003' },
    { id: 4, name: 'BMX Bike', brand: 'Sunday', price: 249.99, quantity: 20, minStock: 5, sku: 'BIK-004' },
    { id: 5, name: 'E-Bike', brand: 'Trek', price: 1999.99, quantity: 8, minStock: 3, sku: 'BIK-005' }
];

let users = JSON.parse(localStorage.getItem('users')) || [
    { id: 1, username: 'admin', email: 'admin@ajbikes.com', role: 'manager', password: 'admin' },
    { id: 2, username: 'staff', email: 'staff@ajbikes.com', role: 'staff', password: 'staff' },
    { id: 3, username: 'john_staff', email: 'john@ajbikes.com', role: 'staff', password: 'john123' },
    { id: 4, username: 'jane_staff', email: 'jane@ajbikes.com', role: 'staff', password: 'jane123' }
];

let sales = JSON.parse(localStorage.getItem('sales')) || [];
let systemLogs = JSON.parse(localStorage.getItem('logs')) || [];
let backupHistory = JSON.parse(localStorage.getItem('backupHistory')) || [];
let cart = [];
let lastBackup = localStorage.getItem('lastBackup') || null;

// ===== UTILITY FUNCTIONS =====
function logActivity(activity) {
    const timestamp = new Date().toLocaleString();
    systemLogs.push({
        user: currentUser || 'System',
        activity: activity,
        timestamp: timestamp
    });
    localStorage.setItem('logs', JSON.stringify(systemLogs));
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ===== LOGIN HANDLER =====
function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    if (!username || !password || !role) {
        showToast('Please fill in all fields', 'warning');
        return;
    }
    
    // Handle customer role - accepts any username/password
    if (role === 'customer') {
        currentUser = username;
        currentRole = 'customer';
        logActivity(`${username} logged in as customer`);
        
        document.getElementById('loginPage').classList.remove('active');
        document.getElementById('customerPage').classList.add('active');
        document.getElementById('customerUsername').textContent = `Welcome, ${username}`;
        customerViewAllUsers();
        
        document.getElementById('loginForm').reset();
        showToast('Login successful!', 'success');
        return;
    }
    
    // Validate user credentials for manager and staff
    const user = users.find(u => u.username === username && u.password === password && u.role === role);
    
    if (!user) {
        showToast('Invalid username, password, or role', 'error');
        return;
    }
    
    currentUser = username;
    currentRole = role;
    logActivity(`${username} logged in as ${role}`);
    
    document.getElementById('loginPage').classList.remove('active');
    
    if (role === 'manager') {
        document.getElementById('managerPage').classList.add('active');
        document.getElementById('managerUsername').textContent = `Welcome, ${username}`;
        loadUsers();
    } else {
        document.getElementById('staffPage').classList.add('active');
        document.getElementById('staffUsername').textContent = `Welcome, ${username}`;
        loadProductsForCart();
    }
    
    document.getElementById('loginForm').reset();
    showToast('Login successful!', 'success');
}

// ===== LOGOUT HANDLER =====
function handleLogout() {
    logActivity(`${currentUser} logged out`);
    currentUser = null;
    currentRole = null;
    cart = [];
    
    document.getElementById('managerPage').classList.remove('active');
    document.getElementById('staffPage').classList.remove('active');
    document.getElementById('customerPage').classList.remove('active');
    document.getElementById('loginPage').classList.add('active');
    
    document.getElementById('loginForm').reset();
}

// ===== MANAGER MODULE NAVIGATION =====
function showManagerModule(moduleName) {
    const modules = document.querySelectorAll('#managerPage .module');
    modules.forEach(module => module.classList.remove('active'));
    
    const menuItems = document.querySelectorAll('#managerPage .menu-item');
    menuItems.forEach(item => item.classList.remove('active'));
    
    document.getElementById(moduleName).classList.add('active');
    
    event.target.classList.add('active');
}

// ===== STAFF MODULE NAVIGATION =====
function showStaffModule(moduleName) {
    const modules = document.querySelectorAll('#staffPage .module');
    modules.forEach(module => module.classList.remove('active'));
    
    const menuItems = document.querySelectorAll('#staffPage .menu-item');
    menuItems.forEach(item => item.classList.remove('active'));
    
    document.getElementById(moduleName).classList.add('active');
    
    event.target.classList.add('active');
}

function toggleForm(formId) {
    const form = document.getElementById(formId);
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
    if (form.style.display === 'none') {
        form.reset?.();
    }
}
// ===== USER MANAGEMENT (Manager) =====
function loadUsers() {
    const usersList = document.getElementById('usersList');
    
    if (users.length === 0) {
        usersList.innerHTML = '<div class="empty-state">No users found</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead><tbody>';
    
    users.forEach(user => {
        const roleColor = user.role === 'manager' ? '#667eea' : '#3498db';
        html += `
            <tr>
                <td><strong>${user.username}</strong></td>
                <td>${user.email}</td>
                <td><span style="background: ${roleColor}; color: white; padding: 4px 10px; border-radius: 4px; font-size: 12px;">${user.role}</span></td>
                <td>
                    <div class="action-buttons-table">
                        <button class="btn btn-danger" onclick="deleteUser(${user.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    usersList.innerHTML = html;
}

function addUser() {
    const username = document.getElementById('newUsername').value;
    const email = document.getElementById('newEmail').value;
    const password = document.getElementById('newPassword').value;
    const role = document.getElementById('newRole').value;
    
    if (!username || !email || !password || !role) {
        alert('Please fill in all fields');
        return;
    }
    
    if (users.find(u => u.username === username)) {
        alert('Username already exists');
        return;
    }
    
    const newUser = {
        id: Math.max(...users.map(u => u.id), 0) + 1,
        username: username,
        email: email,
        role: role,
        password: password
    };
    
    users.push(newUser);
    logActivity(`Added new user: ${username} (${role})`);
    
    alert(`User ${username} created successfully!`);
    toggleForm('addUserForm');
    document.getElementById('addUserForm').reset();
    loadUsers();
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex > -1) {
            const username = users[userIndex].username;
            users.splice(userIndex, 1);
            logActivity(`Deleted user: ${username}`);
            loadUsers();
        }
    }
}

// ===== PRODUCT MANAGEMENT (Manager) =====
function loadProducts() {
    const productsList = document.getElementById('productsList');
    
    if (products.length === 0) {
        productsList.innerHTML = '<div class="empty-state">No products found</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>Name</th><th>Brand</th><th>Price</th><th>Stock</th><th>Min Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>';
    
    products.forEach(product => {
        const stockStatus = product.quantity <= product.minStock ? 
            '<span style="color: #e74c3c;">🔴 Low</span>' : 
            '<span style="color: #27ae60;">🟢 Normal</span>';
        
        html += `
            <tr>
                <td><strong>${product.name}</strong></td>
                <td>${product.brand}</td>
                <td>₱${product.price.toFixed(2)}</td>
                <td>${product.quantity}</td>
                <td>${product.minStock}</td>
                <td>${stockStatus}</td>
                <td>
                    <div class="action-buttons-table">
                        <button class="btn btn-danger" onclick="deleteProduct(${product.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    productsList.innerHTML = html;
}

function addProduct() {
    const name = document.getElementById('productName').value;
    const brand = document.getElementById('productBrand').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const minStock = parseInt(document.getElementById('productMinStock').value);
    const sku = document.getElementById('productSKU').value;
    
    if (!name || !brand || !price || !quantity || !minStock) {
        alert('Please fill in all required fields');
        return;
    }
    
    const newProduct = {
        id: Math.max(...products.map(p => p.id), 0) + 1,
        name: name,
        brand: brand,
        price: price,
        quantity: quantity,
        minStock: minStock,
        sku: sku || `BIK-${String(Math.max(...products.map(p => p.id), 0) + 1).padStart(3, '0')}`
    };
    
    products.push(newProduct);
    logActivity(`Added new product: ${name} by ${brand}`);
    
    alert(`Product ${name} added successfully!`);
    toggleForm('addProductForm');
    document.getElementById('addProductForm').reset();
    loadProducts();
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        const productIndex = products.findIndex(p => p.id === productId);
        if (productIndex > -1) {
            const productName = products[productIndex].name;
            products.splice(productIndex, 1);
            logActivity(`Deleted product: ${productName}`);
            loadProducts();
        }
    }
}

function filterProductsList() {
    const searchTerm = document.getElementById('productSearch').value.toLowerCase();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || 
        p.brand.toLowerCase().includes(searchTerm)
    );
    
    const productsList = document.getElementById('productsList');
    if (filtered.length === 0) {
        productsList.innerHTML = '<div class="empty-state">No products found</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>Name</th><th>Brand</th><th>Price</th><th>Stock</th><th>Min Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>';
    
    filtered.forEach(product => {
        const stockStatus = product.quantity <= product.minStock ? 
            '<span style="color: #e74c3c;">🔴 Low</span>' : 
            '<span style="color: #27ae60;">🟢 Normal</span>';
        
        html += `
            <tr>
                <td><strong>${product.name}</strong></td>
                <td>${product.brand}</td>
                <td>₱${product.price.toFixed(2)}</td>
                <td>${product.quantity}</td>
                <td>${product.minStock}</td>
                <td>${stockStatus}</td>
                <td>
                    <div class="action-buttons-table">
                        <button class="btn btn-danger" onclick="deleteProduct(${product.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    productsList.innerHTML = html;
}

// ===== SALES MONITORING (Manager) =====
function loadSales() {
    const salesList = document.getElementById('salesList');
    
    if (sales.length === 0) {
        salesList.innerHTML = '<div class="empty-state">No sales transactions recorded yet</div>';
        updateSalesStats();
        return;
    }
    
    let html = '<table><thead><tr><th>ID</th><th>Date/Time</th><th>Staff</th><th>Products</th><th>Total</th></tr></thead><tbody>';
    
    sales.forEach(sale => {
        const productList = sale.items.map(item => `${item.name} (x${item.quantity})`).join(', ');
        html += `
            <tr>
                <td><strong>#${sale.id}</strong></td>
                <td>${sale.timestamp}</td>
                <td>${sale.staff}</td>
                <td>${productList}</td>
                <td><strong>₱${sale.total.toFixed(2)}</strong></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    salesList.innerHTML = html;
    updateSalesStats();
}

function updateSalesStats() {
    const totalCount = sales.length;
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const avgTransaction = totalCount > 0 ? totalRevenue / totalCount : 0;
    
    document.getElementById('totalSalesCount').textContent = totalCount;
    document.getElementById('totalRevenue').textContent = '₱' + totalRevenue.toFixed(2);
    document.getElementById('avgTransaction').textContent = '₱' + avgTransaction.toFixed(2);
}

function filterSalesByDate() {
    const dateFilter = document.getElementById('dateFilter').value;
    if (!dateFilter) {
        loadSales();
        return;
    }
    
    const filtered = sales.filter(s => s.timestamp.includes(dateFilter));
    const salesList = document.getElementById('salesList');
    
    if (filtered.length === 0) {
        salesList.innerHTML = '<div class="empty-state">No sales found on this date</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>ID</th><th>Date/Time</th><th>Staff</th><th>Products</th><th>Total</th></tr></thead><tbody>';
    
    filtered.forEach(sale => {
        const productList = sale.items.map(item => `${item.name} (x${item.quantity})`).join(', ');
        html += `
            <tr>
                <td><strong>#${sale.id}</strong></td>
                <td>${sale.timestamp}</td>
                <td>${sale.staff}</td>
                <td>${productList}</td>
                <td><strong>₱${sale.total.toFixed(2)}</strong></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    salesList.innerHTML = html;
}

function toggleFilter(filterId) {
    const filter = document.getElementById(filterId);
    filter.style.display = filter.style.display === 'none' ? 'block' : 'none';
}

// ===== REPORT GENERATION (Manager) =====
function generateInventoryReport() {
    const reportOutput = document.getElementById('reportOutput');
    
    let totalValue = 0;
    let html = '<table><thead><tr><th>Product</th><th>Brand</th><th>Price</th><th>Stock</th><th>Value</th><th>Status</th></tr></thead><tbody>';
    
    products.forEach(product => {
        const value = product.price * product.quantity;
        totalValue += value;
        const status = product.quantity <= product.minStock ? '<span style="color: #e74c3c;">⚠️ LOW</span>' : '<span style="color: #27ae60;">✓ OK</span>';
        
        html += `
            <tr>
                <td><strong>${product.name}</strong></td>
                <td>${product.brand}</td>
                <td>₱${product.price.toFixed(2)}</td>
                <td>${product.quantity}</td>
                <td>₱${value.toFixed(2)}</td>
                <td>${status}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    html = `<div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3>Inventory Summary</h3>
        <p><strong>Total Products:</strong> ${products.length}</p>
        <p><strong>Total Inventory Value:</strong> ₱${totalValue.toFixed(2)}</p>
    </div>` + html;
    
    reportOutput.innerHTML = html;
    logActivity('Generated Inventory Report');
}

function generateSalesReport() {
    const reportOutput = document.getElementById('reportOutput');
    
    if (sales.length === 0) {
        reportOutput.innerHTML = '<div class="empty-state">No sales data available</div>';
        return;
    }
    
    const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0);
    
    let html = `<div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3>Sales Summary</h3>
        <p><strong>Total Transactions:</strong> ${sales.length}</p>
        <p><strong>Total Revenue:</strong> ₱${totalSales.toFixed(2)}</p>
        <p><strong>Average Sale:</strong> ₱${(totalSales / sales.length).toFixed(2)}</p>
    </div>`;
    
    html += '<table><thead><tr><th>ID</th><th>Date/Time</th><th>Staff</th><th>Items</th><th>Total</th></tr></thead><tbody>';
    
    sales.forEach(sale => {
        html += `
            <tr>
                <td><strong>#${sale.id}</strong></td>
                <td>${sale.timestamp}</td>
                <td>${sale.staff}</td>
                <td>${sale.items.length}</td>
                <td>₱${sale.total.toFixed(2)}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    reportOutput.innerHTML = html;
    logActivity('Generated Sales Report');
}

function generateRestockingReport() {
    const reportOutput = document.getElementById('reportOutput');
    const lowStockItems = products.filter(p => p.quantity <= p.minStock);
    
    if (lowStockItems.length === 0) {
        reportOutput.innerHTML = '<div class="alert alert-success">✓ All products have sufficient stock</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>Product</th><th>Current</th><th>Minimum</th><th>Shortage</th><th>Order Qty</th></tr></thead><tbody>';
    
    lowStockItems.forEach(product => {
        const shortage = product.minStock - product.quantity;
        const orderQty = product.minStock * 2 - product.quantity;
        
        html += `
            <tr>
                <td><strong>${product.name} (${product.brand})</strong></td>
                <td><span style="color: #e74c3c;">${product.quantity}</span></td>
                <td>${product.minStock}</td>
                <td><span style="color: #f39c12;">-${shortage}</span></td>
                <td><strong>${orderQty}</strong></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    reportOutput.innerHTML = html;
    logActivity('Generated Restocking Report');
}

function generateRevenueAnalysis() {
    const reportOutput = document.getElementById('reportOutput');
    
    if (sales.length === 0) {
        reportOutput.innerHTML = '<div class="empty-state">No sales data</div>';
        return;
    }
    
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const avgTransaction = totalRevenue / sales.length;
    const maxSale = Math.max(...sales.map(s => s.total));
    const minSale = Math.min(...sales.map(s => s.total));
    
    let html = `<div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3>Revenue Analysis</h3>
        <p><strong>Total Revenue:</strong> ₱${totalRevenue.toFixed(2)}</p>
        <p><strong>Average:</strong> ₱${avgTransaction.toFixed(2)} | <strong>High:</strong> ₱${maxSale.toFixed(2)} | <strong>Low:</strong> ₱${minSale.toFixed(2)}</p>
    </div>`;
    
    reportOutput.innerHTML = html;
    logActivity('Generated Revenue Analysis');
}

// ===== SYSTEM LOGS (Manager) =====
function loadSystemLogs() {
    const logsList = document.getElementById('logsList');
    
    if (systemLogs.length === 0) {
        logsList.innerHTML = '<div class="empty-state">No logs available</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>User</th><th>Activity</th><th>Date/Time</th></tr></thead><tbody>';
    
    [...systemLogs].reverse().forEach(log => {
        html += `<tr><td><strong>${log.user}</strong></td><td>${log.activity}</td><td>${log.timestamp}</td></tr>`;
    });
    
    html += '</tbody></table>';
    logsList.innerHTML = html;
}

function filterLogs() {
    const searchTerm = document.getElementById('logSearch').value.toLowerCase();
    const filtered = systemLogs.filter(log => 
        log.user.toLowerCase().includes(searchTerm) ||
        log.activity.toLowerCase().includes(searchTerm)
    );
    
    const logsList = document.getElementById('logsList');
    if (filtered.length === 0) {
        logsList.innerHTML = '<div class="empty-state">No logs found</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>User</th><th>Activity</th><th>Date/Time</th></tr></thead><tbody>';
    
    [...filtered].reverse().forEach(log => {
        html += `<tr><td><strong>${log.user}</strong></td><td>${log.activity}</td><td>${log.timestamp}</td></tr>`;
    });
    
    html += '</tbody></table>';
    logsList.innerHTML = html;
}

function exportLogs() {
    const csv = ['User,Activity,Date/Time', ...systemLogs.map(log => `"${log.user}","${log.activity}","${log.timestamp}"`)].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `logs_${Date.now()}.csv`;
    a.click();
    alert('Logs exported successfully!');
}

// ===== DATA BACKUP (Manager) =====
function performBackup() {
    const timestamp = new Date().toLocaleString();
    lastBackup = timestamp;
    
    const backup = {
        products: products,
        users: users,
        sales: sales,
        timestamp: timestamp,
        recordCount: products.length + users.length + sales.length
    };
    
    backupHistory.push(backup);
    localStorage.setItem('lastBackup', timestamp);
    localStorage.setItem('backupHistory', JSON.stringify(backupHistory));
    
    logActivity('Performed manual backup');
    alert(`Backup completed at ${timestamp}`);
    document.getElementById('lastBackup').textContent = timestamp;
    document.getElementById('totalRecords').textContent = backup.recordCount;
    loadBackupHistory();
}

function loadBackupHistory() {
    const backupHistory_el = document.getElementById('backupHistory');
    
    if (backupHistory.length === 0) {
        backupHistory_el.innerHTML = '<div class="empty-state">No backups yet</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>Date/Time</th><th>Records</th><th>Status</th></tr></thead><tbody>';
    
    [...backupHistory].reverse().forEach(backup => {
        html += `<tr><td>${backup.timestamp}</td><td>${backup.recordCount}</td><td>✓ Success</td></tr>`;
    });
    
    html += '</tbody></table>';
    backupHistory_el.innerHTML = html;
}

function downloadBackup() {
    const data = JSON.stringify({products, users, sales, systemLogs}, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_${Date.now()}.json`;
    a.click();
    alert('Backup downloaded!');
}

// ===== STAFF: SALES RECORDING =====
function addToCart() {
    const productId = document.getElementById('selectProduct').value;
    const quantity = parseInt(document.getElementById('saleQuantity').value);
    
    if (!productId) {
        alert('Please select a product');
        return;
    }
    
    const product = products.find(p => p.id == productId);
    if (!product || product.quantity < quantity) {
        alert('Insufficient stock');
        return;
    }
    
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({id: product.id, name: product.name, price: product.price, quantity: quantity});
    }
    
    document.getElementById('cartSection').style.display = 'block';
    updateCartDisplay();
    document.getElementById('selectProduct').value = '';
    document.getElementById('saleQuantity').value = '1';
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
    if (cart.length === 0) document.getElementById('cartSection').style.display = 'none';
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    let html = '';
    
    if (cart.length === 0) {
        document.getElementById('cartSection').style.display = 'none';
        return;
    }
    
    cart.forEach((item, index) => {
        const total = item.price * item.quantity;
        html += `
            <div class="cart-item">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-qty">₱${item.price.toFixed(2)} × ${item.quantity}</div>
                </div>
                <div class="cart-item-price">₱${total.toFixed(2)}</div>
                <button class="btn btn-danger" onclick="removeFromCart(${index})" style="padding: 5px 10px; font-size: 11px;">Remove</button>
            </div>
        `;
    });
    
    cartItems.innerHTML = html;
    calculateCartTotal();
}

function calculateCartTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.12;
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('tax').textContent = tax.toFixed(2);
    document.getElementById('total').textContent = total.toFixed(2);
    calculateChange();
}

function calculateChange() {
    const total = parseFloat(document.getElementById('total').textContent);
    const amountPaid = parseFloat(document.getElementById('amountPaid').value) || 0;
    const change = amountPaid - total;
    document.getElementById('changeAmount').value = change >= 0 ? '₱' + change.toFixed(2) : '₱0.00';
}

function completeSale() {
    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }
    
    const total = parseFloat(document.getElementById('total').textContent);
    const amountPaid = parseFloat(document.getElementById('amountPaid').value);
    
    if (amountPaid < total) {
        alert('Insufficient payment');
        return;
    }
    
    const subtotal = total / 1.12;
    const sale = {
        id: sales.length + 1,
        staff: currentUser,
        items: [...cart],
        subtotal: subtotal,
        tax: total - subtotal,
        total: total,
        timestamp: new Date().toLocaleString()
    };
    
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) product.quantity -= item.quantity;
    });
    
    sales.push(sale);
    logActivity(`Completed sale #${sale.id} - ₱${total.toFixed(2)}`);
    
    alert(`Sale completed! Total: ₱${total.toFixed(2)}`);
    cancelSale();
    loadProductsForCart();
}

function cancelSale() {
    cart = [];
    document.getElementById('cartSection').style.display = 'none';
    document.getElementById('selectProduct').value = '';
    document.getElementById('saleQuantity').value = '1';
    document.getElementById('amountPaid').value = '';
    document.getElementById('subtotal').textContent = '0.00';
    document.getElementById('tax').textContent = '0.00';
    document.getElementById('total').textContent = '0.00';
    document.getElementById('changeAmount').value = '₱0.00';
}

function loadProductsForCart() {
    const select = document.getElementById('selectProduct');
    select.innerHTML = '<option value="">-- Choose product --</option>';
    products.forEach(p => {
        if (p.quantity > 0) {
            select.innerHTML += `<option value="${p.id}">${p.name} - ₱${p.price.toFixed(2)}</option>`;
        }
    });
}

// ===== STAFF: STOCK UPDATE =====
function loadCurrentStock() {
    const stockTable = document.getElementById('stockTable');
    let html = '<table><thead><tr><th>Product</th><th>Brand</th><th>Stock</th><th>Min</th><th>Status</th><th>Action</th></tr></thead><tbody>';
    
    products.forEach(product => {
        const status = product.quantity <= product.minStock ? 
            '<span style="color: #e74c3c;">⚠️ LOW</span>' : '<span style="color: #27ae60;">✓ OK</span>';
        
        html += `<tr>
            <td><strong>${product.name}</strong></td>
            <td>${product.brand}</td>
            <td>${product.quantity}</td>
            <td>${product.minStock}</td>
            <td>${status}</td>
            <td><button class="btn btn-info" onclick="updateStockForm(${product.id})">Update</button></td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    stockTable.innerHTML = html;
}

function updateStockForm(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const newQty = prompt(`Update stock for ${product.name}\nCurrent: ${product.quantity}`, product.quantity);
    if (newQty !== null && !isNaN(newQty)) {
        const oldQty = product.quantity;
        product.quantity = parseInt(newQty);
        logActivity(`Updated ${product.name} stock from ${oldQty} to ${newQty}`);
        loadCurrentStock();
    }
}

function filterStockList() {
    const term = document.getElementById('stockSearch').value.toLowerCase();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term)
    );
    
    const stockTable = document.getElementById('stockTable');
    if (filtered.length === 0) {
        stockTable.innerHTML = '<div class="empty-state">No products found</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>Product</th><th>Brand</th><th>Stock</th><th>Min</th><th>Status</th><th>Action</th></tr></thead><tbody>';
    
    filtered.forEach(product => {
        const status = product.quantity <= product.minStock ? 
            '<span style="color: #e74c3c;">⚠️ LOW</span>' : '<span style="color: #27ae60;">✓ OK</span>';
        
        html += `<tr>
            <td><strong>${product.name}</strong></td>
            <td>${product.brand}</td>
            <td>${product.quantity}</td>
            <td>${product.minStock}</td>
            <td>${status}</td>
            <td><button class="btn btn-info" onclick="updateStockForm(${product.id})">Update</button></td>
        </tr>`;
    });
    
    html += '</tbody></table>';
    stockTable.innerHTML = html;
}

// ===== STAFF: PRODUCT INFORMATION =====
function loadAllProductsStaff() {
    displayProductsStaff(products);
}

function filterProductsBySearch() {
    const term = document.getElementById('searchProduct').value.toLowerCase();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(term) || p.brand.toLowerCase().includes(term)
    );
    displayProductsStaff(filtered);
}

function displayProductsStaff(prods) {
    const productDisplay = document.getElementById('productDisplay');
    
    if (prods.length === 0) {
        productDisplay.innerHTML = '<div class="empty-state">No products found</div>';
        return;
    }
    
    let html = '';
    prods.forEach(product => {
        const status = product.quantity > 0 ? 
            `<span style="color: #27ae60;">✓ In Stock (${product.quantity})</span>` :
            `<span style="color: #e74c3c;">✕ Out of Stock</span>`;
        
        const alert = product.quantity <= product.minStock && product.quantity > 0 ? 
            '<div style="color: #f39c12; font-weight: bold; margin-top: 10px;">⚠️ Low stock</div>' : '';
        
        html += `
            <div class="product-card">
                <h3>${product.name}</h3>
                <p><strong>Brand:</strong> ${product.brand}</p>
                <div class="product-price">₱${product.price.toFixed(2)}</div>
                <div class="product-stock">${status}</div>
                ${alert}
            </div>
        `;
    });
    
    productDisplay.innerHTML = html;
}

// ===== STAFF: LOW STOCK ALERTS =====
function loadLowStockItems() {
    const alertsList = document.getElementById('alertsList');
    const lowStockItems = products.filter(p => p.quantity <= p.minStock);
    
    if (lowStockItems.length === 0) {
        alertsList.innerHTML = '<div class="alert alert-success">✓ All products have sufficient stock</div>';
        return;
    }
    
    let html = '';
    lowStockItems.forEach(product => {
        const shortage = product.minStock - product.quantity;
        html += `
            <div class="alert alert-warning">
                <strong>⚠️ ${product.name} (${product.brand})</strong><br>
                Current: <strong>${product.quantity}</strong> | Min: <strong>${product.minStock}</strong><br>
                Shortage: <span style="color: #e74c3c;">-${shortage}</span> units
            </div>
        `;
    });
    
    alertsList.innerHTML = html;
}

// ===== STAFF: REPORT VIEWING =====
function viewDailySalesReport() {
    const output = document.getElementById('staffReportOutput');
    
    if (sales.length === 0) {
        output.innerHTML = '<div class="empty-state">No sales data</div>';
        return;
    }
    
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    
    let html = `<div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3>Daily Sales</h3>
        <p><strong>Total Transactions:</strong> ${sales.length} | <strong>Revenue:</strong> ₱${totalRevenue.toFixed(2)}</p>
    </div>`;
    
    html += '<table><thead><tr><th>ID</th><th>Date/Time</th><th>Items</th><th>Total</th></tr></thead><tbody>';
    
    sales.forEach(sale => {
        const itemList = sale.items.map(i => `${i.name} (x${i.quantity})`).join(', ');
        html += `<tr><td>#${sale.id}</td><td>${sale.timestamp}</td><td>${itemList}</td><td>₱${sale.total.toFixed(2)}</td></tr>`;
    });
    
    html += '</tbody></table>';
    output.innerHTML = html;
}

function viewStockLevelsReport() {
    const output = document.getElementById('staffReportOutput');
    
    let html = '<table><thead><tr><th>Product</th><th>Brand</th><th>Stock</th><th>Min</th><th>Status</th></tr></thead><tbody>';
    
    products.forEach(product => {
        const status = product.quantity <= product.minStock ? 
            '<span style="color: #e74c3c;">⚠️ LOW</span>' : '<span style="color: #27ae60;">✓ OK</span>';
        
        html += `<tr><td><strong>${product.name}</strong></td><td>${product.brand}</td><td>${product.quantity}</td><td>${product.minStock}</td><td>${status}</td></tr>`;
    });
    
    html += '</tbody></table>';
    output.innerHTML = html;
}

function viewMyTransactions() {
    const output = document.getElementById('staffReportOutput');
    const myTransactions = sales.filter(s => s.staff === currentUser);
    
    if (myTransactions.length === 0) {
        output.innerHTML = '<div class="empty-state">No transactions yet</div>';
        return;
    }
    
    const total = myTransactions.reduce((sum, s) => sum + s.total, 0);
    
    let html = `<div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
        <h3>Your Transactions</h3>
        <p><strong>Total:</strong> ${myTransactions.length} | <strong>Revenue:</strong> ₱${total.toFixed(2)}</p>
    </div>`;
    
    html += '<table><thead><tr><th>ID</th><th>Date/Time</th><th>Items</th><th>Total</th></tr></thead><tbody>';
    
    myTransactions.forEach(sale => {
        const itemList = sale.items.map(i => `${i.name} (x${i.quantity})`).join(', ');
        html += `<tr><td>#${sale.id}</td><td>${sale.timestamp}</td><td>${itemList}</td><td>₱${sale.total.toFixed(2)}</td></tr>`;
    });
    
    html += '</tbody></table>';
    output.innerHTML = html;
}

// ===== UTILITY FUNCTIONS =====
function updateSystemTime() {
    const now = new Date().toLocaleTimeString();
    document.querySelectorAll('.system-time').forEach(el => el.textContent = now);
}

function saveData() {
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('sales', JSON.stringify(sales));
    localStorage.setItem('logs', JSON.stringify(systemLogs));
}

// ===== FORM HANDLERS =====
function showForm(formId) {
    document.getElementById(formId).style.display = 'block';
}

function hideForm(formId) {
    document.getElementById(formId).style.display = 'none';
}

// ===== USER MANAGEMENT =====
function listUsers() {
    const usersList = document.getElementById('usersList');
    
    if (users.length === 0) {
        usersList.innerHTML = '<p class="empty-state">No users found</p>';
        return;
    }
    
    let html = '<table><thead><tr><th>Username</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead><tbody>';
    
    users.forEach(user => {
        html += `
            <tr>
                <td>${user.username}</td>
                <td>${user.email}</td>
                <td><span style="background: ${user.role === 'staff' ? '#3498db' : '#667eea'}; color: white; padding: 5px 10px; border-radius: 3px; font-size: 12px;">${user.role}</span></td>
                <td>
                    <div class="action-buttons-table">
                        <button class="btn btn-info" onclick="editUser(${user.id})">Edit</button>
                        <button class="btn btn-danger" onclick="deleteUser(${user.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    usersList.innerHTML = html;
}

function addUser() {
    const username = document.getElementById('newUsername').value;
    const email = document.getElementById('newEmail').value;
    const password = document.getElementById('newPassword').value;
    const role = document.getElementById('newRole').value;
    
    if (!username || !email || !password || !role) {
        alert('Please fill in all fields');
        return;
    }
    
    const newUser = {
        id: users.length + 1,
        username: username,
        email: email,
        role: role
    };
    
    users.push(newUser);
    logActivity(`Added new user: ${username} (${role})`);
    
    alert(`User ${username} created successfully!`);
    hideForm('addUserForm');
    document.getElementById('addUserForm').reset();
    listUsers();
}

function editUser(userId) {
    alert(`Edit functionality for user ${userId} would be implemented here`);
}

function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex > -1) {
            const username = users[userIndex].username;
            users.splice(userIndex, 1);
            logActivity(`Deleted user: ${username}`);
            listUsers();
        }
    }
}

// ===== PRODUCT MANAGEMENT =====
function listProducts() {
    const productsList = document.getElementById('productsList');
    
    if (products.length === 0) {
        productsList.innerHTML = '<p class="empty-state">No products found</p>';
        return;
    }
    
    let html = '<table><thead><tr><th>Product Name</th><th>Brand</th><th>Price</th><th>Quantity</th><th>Min Stock</th><th>Actions</th></tr></thead><tbody>';
    
    products.forEach(product => {
        const stockStatus = product.quantity <= product.minStock ? '<span style="color: #e74c3c;">Low Stock</span>' : '<span style="color: #27ae60;">In Stock</span>';
        html += `
            <tr>
                <td>${product.name}</td>
                <td>${product.brand}</td>
                <td>₱${product.price.toFixed(2)}</td>
                <td>${product.quantity}</td>
                <td>${product.minStock} ${stockStatus}</td>
                <td>
                    <div class="action-buttons-table">
                        <button class="btn btn-info" onclick="editProduct(${product.id})">Edit</button>
                        <button class="btn btn-danger" onclick="deleteProduct(${product.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    productsList.innerHTML = html;
}

function addProduct() {
    const name = document.getElementById('productName').value;
    const brand = document.getElementById('productBrand').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const minStock = parseInt(document.getElementById('productMinStock').value);
    
    if (!name || !brand || !price || !quantity || !minStock) {
        alert('Please fill in all fields');
        return;
    }
    
    const newProduct = {
        id: Math.max(...products.map(p => p.id), 0) + 1,
        name: name,
        brand: brand,
        price: price,
        quantity: quantity,
        minStock: minStock
    };
    
    products.push(newProduct);
    logActivity(`Added new product: ${name} by ${brand}`);
    
    alert(`Product ${name} added successfully!`);
    hideForm('addProductForm');
    document.getElementById('addProductForm').reset();
    listProducts();
}

function editProduct(productId) {
    alert(`Edit functionality for product ${productId} would be implemented here`);
}

function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product?')) {
        const productIndex = products.findIndex(p => p.id === productId);
        if (productIndex > -1) {
            const productName = products[productIndex].name;
            products.splice(productIndex, 1);
            logActivity(`Deleted product: ${productName}`);
            listProducts();
        }
    }
}

// ===== SALES MONITORING =====
function viewAllSales() {
    const salesList = document.getElementById('salesList');
    
    if (sales.length === 0) {
        salesList.innerHTML = '<p class="empty-state">No sales transactions recorded yet</p>';
        return;
    }
    
    let html = '<table><thead><tr><th>Transaction ID</th><th>Date/Time</th><th>Staff Member</th><th>Products</th><th>Total Amount</th></tr></thead><tbody>';
    
    sales.forEach(sale => {
        const productList = sale.items.map(item => `${item.name} (x${item.quantity})`).join(', ');
        html += `
            <tr>
                <td>#${sale.id}</td>
                <td>${sale.timestamp}</td>
                <td>${sale.staff}</td>
                <td>${productList}</td>
                <td>₱${sale.total.toFixed(2)}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    salesList.innerHTML = html;
}

function filterSalesByDate() {
    alert('Date filtering functionality would be implemented here');
}

// ===== REPORT GENERATION =====
function generateInventoryReport() {
    const reportOutput = document.getElementById('reportOutput');
    
    let html = '<table><thead><tr><th>Product Name</th><th>Brand</th><th>Price</th><th>Current Stock</th><th>Min Stock</th><th>Status</th></tr></thead><tbody>';
    
    products.forEach(product => {
        const status = product.quantity <= product.minStock ? '<span style="color: #e74c3c;">LOW STOCK ⚠️</span>' : '<span style="color: #27ae60;">OK</span>';
        html += `
            <tr>
                <td>${product.name}</td>
                <td>${product.brand}</td>
                <td>₱${product.price.toFixed(2)}</td>
                <td>${product.quantity}</td>
                <td>${product.minStock}</td>
                <td>${status}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    reportOutput.innerHTML = html;
    logActivity('Generated Inventory Report');
}

function generateSalesReport() {
    const reportOutput = document.getElementById('reportOutput');
    
    if (sales.length === 0) {
        reportOutput.innerHTML = '<p class="empty-state">No sales data available</p>';
        return;
    }
    
    const totalSales = sales.reduce((sum, sale) => sum + sale.total, 0);
    const totalTransactions = sales.length;
    
    let html = `
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3>Sales Summary</h3>
            <p><strong>Total Transactions:</strong> ${totalTransactions}</p>
            <p><strong>Total Revenue:</strong> ₱${totalSales.toFixed(2)}</p>
            <p><strong>Average Transaction:</strong> ₱${(totalSales / totalTransactions).toFixed(2)}</p>
        </div>
    `;
    
    html += '<table><thead><tr><th>Transaction ID</th><th>Date/Time</th><th>Products Sold</th><th>Amount</th></tr></thead><tbody>';
    
    sales.forEach(sale => {
        const productList = sale.items.map(item => `${item.name} (x${item.quantity})`).join(', ');
        html += `
            <tr>
                <td>#${sale.id}</td>
                <td>${sale.timestamp}</td>
                <td>${productList}</td>
                <td>₱${sale.total.toFixed(2)}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    reportOutput.innerHTML = html;
    logActivity('Generated Sales Report');
}

function generateRestockingReport() {
    const reportOutput = document.getElementById('reportOutput');
    
    const lowStockItems = products.filter(p => p.quantity <= p.minStock);
    
    if (lowStockItems.length === 0) {
        reportOutput.innerHTML = '<div class="alert alert-success">All products have sufficient stock levels</div>';
        return;
    }
    
    let html = '<table><thead><tr><th>Product Name</th><th>Brand</th><th>Current Stock</th><th>Min Stock</th><th>Reorder Quantity</th></tr></thead><tbody>';
    
    lowStockItems.forEach(product => {
        const reorderQty = product.minStock * 2 - product.quantity;
        html += `
            <tr>
                <td>${product.name}</td>
                <td>${product.brand}</td>
                <td><strong style="color: #e74c3c;">${product.quantity}</strong></td>
                <td>${product.minStock}</td>
                <td><strong>${reorderQty}</strong></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    reportOutput.innerHTML = html;
    logActivity('Generated Restocking Report');
}

// ===== SYSTEM LOGS =====
function viewSystemLogs() {
    const logsList = document.getElementById('logsList');
    
    if (systemLogs.length === 0) {
        logsList.innerHTML = '<p class="empty-state">No system logs available</p>';
        return;
    }
    
    let html = '<table><thead><tr><th>User</th><th>Activity</th><th>Date/Time</th></tr></thead><tbody>';
    
    // Show logs in reverse order (newest first)
    [...systemLogs].reverse().forEach(log => {
        html += `
            <tr>
                <td>${log.user}</td>
                <td>${log.activity}</td>
                <td>${log.timestamp}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    logsList.innerHTML = html;
}

function filterLogsByUser() {
    alert('User filtering functionality would be implemented here');
}

// ===== DATA BACKUP =====
function performBackup() {
    const timestamp = new Date().toLocaleString();
    lastBackup = timestamp;
    localStorage.setItem('lastBackup', timestamp);
    
    const backupData = {
        products: products,
        users: users,
        sales: sales,
        timestamp: timestamp
    };
    
    localStorage.setItem('backupData', JSON.stringify(backupData));
    
    logActivity('Performed manual data backup');
    alert(`Backup completed successfully at ${timestamp}`);
    document.getElementById('lastBackup').textContent = timestamp;
    viewBackupHistory();
}

function viewBackupHistory() {
    const backupHistory = document.getElementById('backupHistory');
    
    if (!lastBackup) {
        backupHistory.innerHTML = '<p class="empty-state">No backups performed yet</p>';
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr><th>Backup Timestamp</th><th>Status</th><th>Size</th></tr>
            </thead>
            <tbody>
                <tr>
                    <td>${lastBackup}</td>
                    <td><span style="color: #27ae60;">✓ Successful</span></td>
                    <td>~${Math.random().toFixed(2)} MB</td>
                </tr>
            </tbody>
        </table>
    `;
    
    backupHistory.innerHTML = html;
}

// ===== STAFF MODULE: SALES RECORDING =====
function addProductToCart() {
    const selectProduct = document.getElementById('selectProduct').value;
    const quantity = parseInt(document.getElementById('productQuantity').value);
    
    if (!selectProduct) {
        alert('Please select a product');
        return;
    }
    
    const product = products.find(p => p.id == selectProduct);
    
    if (product.quantity < quantity) {
        alert(`Insufficient stock. Only ${product.quantity} items available.`);
        return;
    }
    
    const cartItem = {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity
    };
    
    cart.push(cartItem);
    document.getElementById('cartContainer').style.display = 'block';
    updateCartDisplay();
    
    // Reset selectors
    document.getElementById('selectProduct').value = '';
    document.getElementById('productQuantity').value = '1';
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    let html = '';
    
    if (cart.length === 0) {
        document.getElementById('cartContainer').style.display = 'none';
        return;
    }
    
    cart.forEach((item, index) => {
        html += `
            <div class="cart-item">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div style="font-size: 12px; color: #7f8c8d;">Quantity: ${item.quantity}</div>
                </div>
                <div>
                    <div class="cart-item-price">₱${(item.price * item.quantity).toFixed(2)}</div>
                    <div class="cart-item-action"><button class="btn btn-danger" onclick="removeFromCart(${index})">Remove</button></div>
                </div>
            </div>
        `;
    });
    
    cartItems.innerHTML = html;
    calculateCartTotal();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
}

function calculateCartTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.12; // 12% tax
    const total = subtotal + tax;
    
    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('tax').textContent = tax.toFixed(2);
    document.getElementById('total').textContent = total.toFixed(2);
    
    // Update change calculation
    const amountPaid = parseFloat(document.getElementById('amountPaid').value) || 0;
    const change = amountPaid - total;
    document.getElementById('change').textContent = change >= 0 ? change.toFixed(2) : '0.00';
}

document.addEventListener('input', function(e) {
    if (e.target.id === 'amountPaid') {
        calculateCartTotal();
    }
});

function completeSale() {
    if (cart.length === 0) {
        alert('Cart is empty');
        return;
    }
    
    const amountPaid = parseFloat(document.getElementById('amountPaid').value);
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 1.12;
    
    if (amountPaid < total) {
        alert('Insufficient payment amount');
        return;
    }
    
    // Create sale record
    const sale = {
        id: sales.length + 1,
        staff: currentUser,
        items: cart,
        subtotal: total / 1.12,
        tax: (total / 1.12) * 0.12,
        total: total,
        timestamp: new Date().toLocaleString()
    };
    
    // Update inventory
    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) {
            product.quantity -= item.quantity;
        }
    });
    
    sales.push(sale);
    logActivity(`Completed sale: ${sale.items.map(i => i.name).join(', ')}`);
    
    alert(`Sale completed successfully!\nTotal: ₱${total.toFixed(2)}\nTransaction #${sale.id}`);
    cancelSale();
}

function cancelSale() {
    cart = [];
    document.getElementById('cartContainer').style.display = 'none';
    document.getElementById('cartItems').innerHTML = '';
    document.getElementById('selectProduct').value = '';
    document.getElementById('productQuantity').value = '1';
    document.getElementById('amountPaid').value = '';
    document.getElementById('subtotal').textContent = '0.00';
    document.getElementById('tax').textContent = '0.00';
    document.getElementById('total').textContent = '0.00';
    document.getElementById('change').textContent = '0.00';
}

// ===== STAFF MODULE: STOCK UPDATE =====
function viewCurrentStock() {
    const stockTable = document.getElementById('stockTable');
    
    let html = '<table><thead><tr><th>Product Name</th><th>Brand</th><th>Current Stock</th><th>Min Stock</th><th>Status</th><th>Action</th></tr></thead><tbody>';
    
    products.forEach(product => {
        const status = product.quantity <= product.minStock ? '<span style="color: #e74c3c;">LOW STOCK</span>' : '<span style="color: #27ae60;">NORMAL</span>';
        html += `
            <tr>
                <td>${product.name}</td>
                <td>${product.brand}</td>
                <td>${product.quantity}</td>
                <td>${product.minStock}</td>
                <td>${status}</td>
                <td><button class="btn btn-info" onclick="updateStock(${product.id})">Update</button></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    stockTable.innerHTML = html;
}

function updateStock(productId) {
    const newQuantity = prompt('Enter new stock quantity:');
    if (newQuantity !== null) {
        const product = products.find(p => p.id === productId);
        if (product) {
            const oldQty = product.quantity;
            product.quantity = parseInt(newQuantity);
            logActivity(`Updated ${product.name} stock from ${oldQty} to ${product.quantity}`);
            viewCurrentStock();
        }
    }
}

// ===== STAFF MODULE: PRODUCT INFORMATION =====
function viewAllProductsStaff() {
    displayProducts(products);
}

function searchProducts() {
    const searchTerm = document.getElementById('searchProduct').value.toLowerCase();
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || 
        p.brand.toLowerCase().includes(searchTerm)
    );
    displayProducts(filtered);
}

function displayProducts(productsToDisplay) {
    const productDisplay = document.getElementById('productDisplay');
    
    if (productsToDisplay.length === 0) {
        productDisplay.innerHTML = '<p class="empty-state">No products found</p>';
        return;
    }
    
    let html = '';
    productsToDisplay.forEach(product => {
        html += `
            <div class="product-card">
                <h3>${product.name}</h3>
                <p><strong>Brand:</strong> ${product.brand}</p>
                <div class="product-price">₱${product.price.toFixed(2)}</div>
                <div class="product-stock">Stock: ${product.quantity} units</div>
                ${product.quantity <= product.minStock ? '<div class="alert alert-warning">Low Stock Alert!</div>' : ''}
                <button class="btn btn-primary" onclick="alert('Add to cart functionality available in Sales Recording module')">View Details</button>
            </div>
        `;
    });
    
    productDisplay.innerHTML = html;
}

// ===== STAFF MODULE: LOW STOCK ALERTS =====
function viewLowStockItems() {
    const alertsList = document.getElementById('alertsList');
    
    const lowStockItems = products.filter(p => p.quantity <= p.minStock);
    
    if (lowStockItems.length === 0) {
        alertsList.innerHTML = '<div class="alert alert-success">All products have sufficient stock levels</div>';
        return;
    }
    
    let html = '';
    lowStockItems.forEach(product => {
        const shortage = product.minStock - product.quantity;
        html += `
            <div class="alert alert-warning">
                <strong>${product.name}</strong> (${product.brand})<br>
                Current Stock: ${product.quantity} | Minimum Required: ${product.minStock} | Shortage: ${shortage} units
            </div>
        `;
    });
    
    alertsList.innerHTML = html;
}

// ===== STAFF MODULE: REPORT VIEWING =====
function viewDailySalesReport() {
    const staffReportOutput = document.getElementById('staffReportOutput');
    
    if (sales.length === 0) {
        staffReportOutput.innerHTML = '<p class="empty-state">No sales data available</p>';
        return;
    }
    
    const todaysSales = sales.filter(s => s.timestamp.includes(new Date().toLocaleDateString()));
    const totalToday = todaysSales.reduce((sum, sale) => sum + sale.total, 0);
    
    let html = `
        <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3>Today's Sales Summary</h3>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
            <p><strong>Total Transactions:</strong> ${todaysSales.length}</p>
            <p><strong>Total Revenue:</strong> ₱${totalToday.toFixed(2)}</p>
        </div>
    `;
    
    if (sales.length > 0) {
        html += '<table><thead><tr><th>Transaction ID</th><th>Time</th><th>Items Sold</th><th>Amount</th></tr></thead><tbody>';
        sales.forEach(sale => {
            const itemList = sale.items.map(i => `${i.name} (x${i.quantity})`).join(', ');
            html += `
                <tr>
                    <td>#${sale.id}</td>
                    <td>${sale.timestamp}</td>
                    <td>${itemList}</td>
                    <td>₱${sale.total.toFixed(2)}</td>
                </tr>
            `;
        });
        html += '</tbody></table>';
    }
    
    staffReportOutput.innerHTML = html;
}

function viewStockLevelsReport() {
    const staffReportOutput = document.getElementById('staffReportOutput');
    
    let html = '<table><thead><tr><th>Product Name</th><th>Brand</th><th>Current Stock</th><th>Min Stock</th><th>Status</th></tr></thead><tbody>';
    
    products.forEach(product => {
        const status = product.quantity <= product.minStock ? '<span style="color: #e74c3c;">LOW ⚠️</span>' : '<span style="color: #27ae60;">OK</span>';
        html += `
            <tr>
                <td>${product.name}</td>
                <td>${product.brand}</td>
                <td>${product.quantity}</td>
                <td>${product.minStock}</td>
                <td>${status}</td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    staffReportOutput.innerHTML = html;
}

// ===== CUSTOMER SHOPPING FUNCTIONS =====
let customerOrder = [];

function customerLoadProducts() {
    const productsDisplay = document.getElementById('customerProductsDisplay');
    
    if (products.length === 0) {
        productsDisplay.innerHTML = '<div class="empty-state">No products available</div>';
        return;
    }
    
    let html = '';
    products.forEach(product => {
        const inStock = product.quantity > 0;
        const stockStatus = inStock ? 
            `<span style="color: #27ae60;">✓ In Stock (${product.quantity})</span>` :
            `<span style="color: #e74c3c;">✕ Out of Stock</span>`;
        
        html += `
            <div class="product-card" style="border: 1px solid #ddd; padding: 15px; border-radius: 8px; background: white; text-align: center;">
                <h3>${product.name}</h3>
                <p><strong>Brand:</strong> ${product.brand}</p>
                <div style="font-size: 24px; color: #667eea; margin: 10px 0;"><strong>₱${product.price.toFixed(2)}</strong></div>
                <p>${stockStatus}</p>
                ${inStock ? `
                    <div style="margin: 10px 0;">
                        <input type="number" id="qty_${product.id}" min="1" max="${product.quantity}" value="1" style="width: 60px; padding: 5px;">
                        <button class="btn btn-success" style="margin-left: 10px;" onclick="customerAddToOrder(${product.id})">🛒 Add to Order</button>
                    </div>
                ` : `
                    <button class="btn btn-danger" disabled style="width: 100%;">Out of Stock</button>
                `}
            </div>
        `;
    });
    
    productsDisplay.innerHTML = html;
}

function customerAddToOrder(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const qty = parseInt(document.getElementById(`qty_${productId}`).value) || 1;
    
    if (qty > product.quantity) {
        showToast('Quantity exceeds available stock', 'error');
        return;
    }
    
    const existing = customerOrder.find(item => item.id === productId);
    if (existing) {
        existing.quantity += qty;
    } else {
        customerOrder.push({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity: qty
        });
    }
    
    showToast(`${product.name} added to order!`, 'success');
    customerDisplayOrder();
}

function customerFilterProducts() {
    const searchTerm = document.getElementById('customerProductSearch').value.toLowerCase();
    if (!searchTerm) {
        customerLoadProducts();
        return;
    }
    
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) || 
        p.brand.toLowerCase().includes(searchTerm)
    );
    
    const productsDisplay = document.getElementById('customerProductsDisplay');
    if (filtered.length === 0) {
        productsDisplay.innerHTML = '<div class="empty-state">No products found matching your search</div>';
        return;
    }
    
    let html = '';
    filtered.forEach(product => {
        const inStock = product.quantity > 0;
        const stockStatus = inStock ? 
            `<span style="color: #27ae60;">✓ In Stock (${product.quantity})</span>` :
            `<span style="color: #e74c3c;">✕ Out of Stock</span>`;
        
        html += `
            <div class="product-card" style="border: 1px solid #ddd; padding: 15px; border-radius: 8px; background: white; text-align: center;">
                <h3>${product.name}</h3>
                <p><strong>Brand:</strong> ${product.brand}</p>
                <div style="font-size: 24px; color: #667eea; margin: 10px 0;"><strong>₱${product.price.toFixed(2)}</strong></div>
                <p>${stockStatus}</p>
                ${inStock ? `
                    <div style="margin: 10px 0;">
                        <input type="number" id="qty_${product.id}" min="1" max="${product.quantity}" value="1" style="width: 60px; padding: 5px;">
                        <button class="btn btn-success" style="margin-left: 10px;" onclick="customerAddToOrder(${product.id})">🛒 Add to Order</button>
                    </div>
                ` : `
                    <button class="btn btn-danger" disabled style="width: 100%;">Out of Stock</button>
                `}
            </div>
        `;
    });
    
    productsDisplay.innerHTML = html;
}

function customerDisplayOrder() {
    if (customerOrder.length === 0) {
        document.getElementById('customerOrderSection').style.display = 'none';
        return;
    }
    
    document.getElementById('customerOrderSection').style.display = 'block';
    
    let html = '';
    customerOrder.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        html += `
            <div style="display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid #eee; align-items: center;">
                <div>
                    <strong>${item.name}</strong><br>
                    ₱${item.price.toFixed(2)} × ${item.quantity} = ₱${itemTotal.toFixed(2)}
                </div>
                <button class="btn btn-danger" style="padding: 5px 10px;" onclick="customerRemoveFromOrder(${index})">Remove</button>
            </div>
        `;
    });
    
    document.getElementById('customerOrderItems').innerHTML = html;
    customerCalculateTotal();
}

function customerRemoveFromOrder(index) {
    customerOrder.splice(index, 1);
    customerDisplayOrder();
    showToast('Item removed from order', 'info');
}

function customerCalculateTotal() {
    const subtotal = customerOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.12;
    const total = subtotal + tax;
    
    document.getElementById('customerSubtotal').textContent = subtotal.toFixed(2);
    document.getElementById('customerTax').textContent = tax.toFixed(2);
    document.getElementById('customerTotal').textContent = total.toFixed(2);
}

function customerCheckout() {
    if (customerOrder.length === 0) {
        showToast('Your order is empty', 'warning');
        return;
    }
    
    const subtotal = customerOrder.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.12;
    const total = subtotal + tax;
    
    // Create sale record
    const sale = {
        id: sales.length + 1,
        staff: 'customer-' + currentUser,
        items: [...customerOrder],
        subtotal: subtotal,
        tax: tax,
        total: total,
        timestamp: new Date().toLocaleString()
    };
    
    // Update inventory
    customerOrder.forEach(item => {
        const product = products.find(p => p.id === item.id);
        if (product) product.quantity -= item.quantity;
    });
    
    sales.push(sale);
    logActivity(`Customer ${currentUser} placed order #${sale.id} - ₱${total.toFixed(2)}`);
    
    showToast(`Order #${sale.id} placed successfully! Total: ₱${total.toFixed(2)}`, 'success');
    customerOrder = [];
    customerDisplayOrder();
    customerLoadProducts();
}

function customerClearOrder() {
    customerOrder = [];
    customerDisplayOrder();
    showToast('Order cleared', 'info');
}


// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    setInterval(updateSystemTime, 1000);
    updateSystemTime();
    
    // Initialize event listeners for module navigation
    const managerMenuItems = document.querySelectorAll('#managerPage .menu-item');
    managerMenuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            const module = this.getAttribute('onclick').match(/'([^']*)'/)[1];
            managerMenuItems.forEach(m => m.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    const staffMenuItems = document.querySelectorAll('#staffPage .menu-item');
    staffMenuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            const module = this.getAttribute('onclick').match(/'([^']*)'/)[1];
            staffMenuItems.forEach(m => m.classList.remove('active'));
            this.classList.add('active');
            
            // Load data when entering specific modules
            if (module === 'salesRecording') {
                loadProductsForCart();
            }
        });
    });
});
