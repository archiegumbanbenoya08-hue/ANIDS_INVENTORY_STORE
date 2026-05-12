// Main Application Logic
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    if (!token || !user) {
        window.location.href = 'welcome.html';
        return;
    }

    // Set user info in navbar
    document.getElementById('user-name').textContent = user.name;
    document.getElementById('user-role').textContent = user.role;

    // Role-based UI restrictions
    if (user.role === 'Staff') {
        document.querySelectorAll('.admin-only, .manager-only').forEach(el => el.style.display = 'none');
    } else if (user.role === 'Manager') {
        document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
    }

    // Sidebar Toggle
    document.getElementById('toggle-sidebar').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('active');
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'welcome.html';
    });

    // Navigation
    const navLinks = document.querySelectorAll('.nav-links li a');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.parentElement.classList.remove('active'));
            link.parentElement.classList.add('active');
            loadView(link.id);
        });
    });

    // Health Check
    checkHealth();
    setInterval(checkHealth, 30000); // Every 30 seconds

    // Initial View
    loadDashboard();
});

async function checkHealth() {
    const dbStatus = document.getElementById('db-status');
    const apiLatency = document.getElementById('api-latency');
    
    try {
        const start = Date.now();
        const response = await axios.get('/api/health');
        const latency = Date.now() - start;
        
        dbStatus.textContent = response.data.status;
        dbStatus.className = response.data.status === 'Connected' ? 'status-online' : 'status-offline';
        apiLatency.textContent = `${latency}ms`;
    } catch (error) {
        dbStatus.textContent = 'Disconnected';
        dbStatus.className = 'status-offline';
        apiLatency.textContent = '--';
    }
}

// View Loader
async function loadView(navId) {
    const contentArea = document.getElementById('content-area');
    contentArea.innerHTML = '<div class="loading-spinner"><i class="fas fa-circle-notch fa-spin"></i> Loading...</div>';

    switch(navId) {
        case 'nav-dashboard':
            loadDashboard();
            break;
        case 'nav-inventory':
            loadInventory();
            break;
        case 'nav-transactions':
            loadTransactions();
            break;
        case 'nav-reports':
            loadReports();
            break;
        default:
            loadDashboard();
    }
}

// Dashboard View
async function loadDashboard() {
    try {
        const response = await axios.get('/api/stock/summary', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        const summary = response.data;

        const contentArea = document.getElementById('content-area');
        contentArea.innerHTML = `
            <div class="view-header">
                <h2>Dashboard Overview</h2>
                <p class="text-muted">Welcome back! Here's what's happening today.</p>
            </div>
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon" style="background: rgba(59, 130, 246, 0.1); color: #3b82f6;">
                        <i class="fas fa-box"></i>
                    </div>
                    <div class="stat-info">
                        <h3>${summary.totalItems}</h3>
                        <p>Total Items</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: rgba(245, 158, 11, 0.1); color: #f59e0b;">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="stat-info">
                        <h3>${summary.lowStock}</h3>
                        <p>Low Stock</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: rgba(239, 68, 68, 0.1); color: #ef4444;">
                        <i class="fas fa-times-circle"></i>
                    </div>
                    <div class="stat-info">
                        <h3>${summary.outOfStock}</h3>
                        <p>Out of Stock</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon" style="background: rgba(16, 185, 129, 0.1); color: #10b981;">
                        <i class="fas fa-exchange-alt"></i>
                    </div>
                    <div class="stat-info">
                        <h3>${summary.recentTransactions}</h3>
                        <p>Recent Transactions</p>
                    </div>
                </div>
            </div>
            <div class="dashboard-charts">
                <div class="chart-card">
                    <div class="chart-header">
                        <h3>Stock Distribution</h3>
                        <i class="fas fa-chart-pie text-muted"></i>
                    </div>
                    <canvas id="stockChart"></canvas>
                </div>
            </div>
        `;

        // Initialize Chart.js
        const ctx = document.getElementById('stockChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Total Items', 'Low Stock', 'Out of Stock'],
                datasets: [{
                    label: 'Count',
                    data: [summary.totalItems, summary.lowStock, summary.outOfStock],
                    backgroundColor: ['#3b82f6', '#f59e0b', '#ef4444'],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true, grid: { display: false } },
                    x: { grid: { display: false } }
                }
            }
        });
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Inventory View
async function loadInventory() {
    try {
        const response = await axios.get('/api/items', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        const items = response.data;

        const contentArea = document.getElementById('content-area');
        let html = `
            <div class="view-header">
                <div>
                    <h2>Inventory Management</h2>
                    <p class="text-muted">Manage your store items and stock levels.</p>
                </div>
                <div class="actions">
                    <div class="search-wrapper">
                        <i class="fas fa-search"></i>
                        <input type="text" id="search-inventory" placeholder="Search items..." onkeyup="filterInventory()">
                    </div>
                    <button class="btn-primary admin-only manager-only" onclick="showAddItemModal()">
                        <i class="fas fa-plus"></i> Add Item
                    </button>
                </div>
            </div>
            <div class="table-container">
                <table class="data-table" id="inventory-table">
                    <thead>
                        <tr>
                            <th onclick="sortInventory(0)">ID <i class="fas fa-sort"></i></th>
                            <th onclick="sortInventory(1)">Item Name <i class="fas fa-sort"></i></th>
                            <th onclick="sortInventory(2)">Category <i class="fas fa-sort"></i></th>
                            <th onclick="sortInventory(3)">Quantity <i class="fas fa-sort"></i></th>
                            <th onclick="sortInventory(4)">Min Level <i class="fas fa-sort"></i></th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        items.forEach(item => {
            let statusClass = 'badge-success';
            let statusText = 'In Stock';
            if (item.quantity === 0) {
                statusClass = 'badge-danger';
                statusText = 'Out of Stock';
            } else if (item.quantity <= item.min_stock_level) {
                statusClass = 'badge-warning';
                statusText = 'Low Stock';
            }

            html += `
                <tr>
                    <td><span class="text-muted">#${item.id}</span></td>
                    <td><strong>${item.item_name}</strong></td>
                    <td><span class="category-tag">${item.category || 'Uncategorized'}</span></td>
                    <td>${item.quantity}</td>
                    <td>${item.min_stock_level}</td>
                    <td><span class="badge ${statusClass}">${statusText}</span></td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon btn-success" onclick="showStockInModal(${item.id}, '${item.item_name}')" title="Stock IN">
                                <i class="fas fa-arrow-down"></i>
                            </button>
                            <button class="btn-icon btn-danger" onclick="showStockOutModal(${item.id}, '${item.item_name}')" title="Stock OUT">
                                <i class="fas fa-arrow-up"></i>
                            </button>
                            <button class="btn-icon btn-primary admin-only manager-only" onclick="showEditItemModal(${JSON.stringify(item).replace(/"/g, '&quot;')})" title="Edit">
                                <i class="fas fa-edit"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });

        html += '</tbody></table></div>';
        contentArea.innerHTML = html;
        
        // Re-apply role restrictions
        const user = JSON.parse(localStorage.getItem('user'));
        if (user.role === 'Staff') {
            document.querySelectorAll('.admin-only, .manager-only').forEach(el => el.style.display = 'none');
        } else if (user.role === 'Manager') {
            document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'none');
        }
    } catch (error) {
        console.error('Error loading inventory:', error);
    }
}

// Transactions View
async function loadTransactions() {
    try {
        const response = await axios.get('/api/stock/history', {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        const transactions = response.data;

        const contentArea = document.getElementById('content-area');
        let html = `
            <div class="view-header">
                <div>
                    <h2>Transaction History</h2>
                    <p class="text-muted">Audit trail of all stock movements.</p>
                </div>
            </div>
            <div class="table-container">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Date & Time</th>
                            <th>Item Name</th>
                            <th>Type</th>
                            <th>Quantity</th>
                            <th>Processed By</th>
                        </tr>
                    </thead>
                    <tbody>`;
        
        transactions.forEach(t => {
            const date = new Date(t.transaction_date);
            html += `
                <tr>
                    <td>
                        <div class="date-cell">
                            <span>${date.toLocaleDateString()}</span>
                            <small class="text-muted">${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</small>
                        </div>
                    </td>
                    <td><strong>${t.item_name}</strong></td>
                    <td>
                        <span class="badge ${t.transaction_type === 'IN' ? 'badge-success' : 'badge-danger'}">
                            <i class="fas ${t.transaction_type === 'IN' ? 'fa-plus-circle' : 'fa-minus-circle'}"></i> ${t.transaction_type}
                        </span>
                    </td>
                    <td><span class="qty-text">${t.quantity}</span></td>
                    <td>
                        <div class="user-cell">
                            <div class="avatar-sm">${t.processor_name.charAt(0)}</div>
                            <span>${t.processor_name}</span>
                        </div>
                    </td>
                </tr>
            `;
        });
        html += '</tbody></table></div>';
        contentArea.innerHTML = html;
    } catch (error) {
        console.error('Error loading transactions:', error);
    }
}

// Reports View
async function loadReports() {
    const contentArea = document.getElementById('content-area');
    contentArea.innerHTML = `
        <div class="view-header">
            <div>
                <h2>Reports & Analytics</h2>
                <p class="text-muted">Generate and export inventory data.</p>
            </div>
        </div>
        <div class="reports-grid">
            <div class="report-card-premium">
                <div class="report-icon" style="background: #eff6ff; color: #3b82f6;">
                    <i class="fas fa-file-invoice"></i>
                </div>
                <div class="report-content">
                    <h3>Daily Stock Report</h3>
                    <p>Comprehensive overview of current inventory status and stock levels across all categories.</p>
                    <div class="report-actions">
                        <button class="btn-primary-soft" onclick="generateReport('daily', 'pdf')">
                            <i class="fas fa-file-pdf"></i> PDF
                        </button>
                        <button class="btn-success-soft" onclick="generateReport('daily', 'excel')">
                            <i class="fas fa-file-excel"></i> Excel
                        </button>
                    </div>
                </div>
            </div>
            <div class="report-card-premium">
                <div class="report-icon" style="background: #fffbeb; color: #f59e0b;">
                    <i class="fas fa-exclamation-circle"></i>
                </div>
                <div class="report-content">
                    <h3>Low Stock Alert</h3>
                    <p>Identify items that are below their minimum threshold and need immediate replenishment.</p>
                    <div class="report-actions">
                        <button class="btn-primary-soft" onclick="generateReport('low', 'pdf')">
                            <i class="fas fa-file-pdf"></i> PDF
                        </button>
                        <button class="btn-success-soft" onclick="generateReport('low', 'excel')">
                            <i class="fas fa-file-excel"></i> Excel
                        </button>
                    </div>
                </div>
            </div>
            <div class="report-card-premium">
                <div class="report-icon" style="background: #f0fdf4; color: #10b981;">
                    <i class="fas fa-history"></i>
                </div>
                <div class="report-content">
                    <h3>Transaction Audit</h3>
                    <p>Complete history of stock movements including IN/OUT transactions and processor details.</p>
                    <div class="report-actions">
                        <button class="btn-primary-soft" onclick="generateReport('history', 'pdf')">
                            <i class="fas fa-file-pdf"></i> PDF
                        </button>
                        <button class="btn-success-soft" onclick="generateReport('history', 'excel')">
                            <i class="fas fa-file-excel"></i> Excel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

async function generateReport(type, format) {
    try {
        let data = [];
        let filename = `report_${type}_${new Date().toISOString().split('T')[0]}`;
        
        if (type === 'daily' || type === 'low') {
            const res = await axios.get('/api/items', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            data = res.data;
            if (type === 'low') {
                data = data.filter(item => item.quantity <= item.min_stock_level);
            }
        } else if (type === 'history') {
            const res = await axios.get('/api/stock/history', {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            data = res.data;
        }

        if (format === 'pdf') {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            doc.setFont("helvetica", "bold");
            doc.text(`ANIDS Inventory - ${type.toUpperCase()} REPORT`, 14, 15);
            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);
            
            const headers = data.length > 0 ? Object.keys(data[0]) : [];
            const rows = data.map(obj => Object.values(obj));
            
            doc.autoTable({
                head: [headers],
                body: rows,
                startY: 30,
                theme: 'striped',
                headStyles: { fillColor: [15, 23, 42] }
            });
            doc.save(`${filename}.pdf`);
        } else {
            const ws = XLSX.utils.json_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, "Report");
            XLSX.writeFile(wb, `${filename}.xlsx`);
        }
    } catch (error) {
        alert('Error generating report');
    }
}

// Modal Logic
const modal = document.getElementById('modal-container');
const modalBody = document.getElementById('modal-body');
const closeBtn = document.querySelector('.close-btn');

if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
window.onclick = (event) => { if (event.target == modal) modal.style.display = 'none'; };

function showAddItemModal() {
    modalBody.innerHTML = `
        <div class="modal-header">
            <h3>Add New Item</h3>
            <p class="text-muted">Enter item details to add to inventory.</p>
        </div>
        <form id="add-item-form" class="premium-form">
            <div class="form-group">
                <label>Item Name</label>
                <input type="text" id="item_name" placeholder="e.g. Wireless Mouse" required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Category</label>
                    <input type="text" id="category" placeholder="e.g. Electronics">
                </div>
                <div class="form-group">
                    <label>Min Stock Level</label>
                    <input type="number" id="min_stock_level" value="5">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea id="description" rows="3" placeholder="Optional item description..."></textarea>
            </div>
            <button type="submit" class="btn-primary btn-block">
                <i class="fas fa-save"></i> Save Item
            </button>
        </form>
    `;
    modal.style.display = 'block';

    document.getElementById('add-item-form').onsubmit = async (e) => {
        e.preventDefault();
        const data = {
            item_name: document.getElementById('item_name').value,
            category: document.getElementById('category').value,
            description: document.getElementById('description').value,
            min_stock_level: document.getElementById('min_stock_level').value
        };
        try {
            await axios.post('/api/items', data, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            modal.style.display = 'none';
            loadInventory();
        } catch (error) { alert(error.response?.data?.errors?.[0]?.msg || 'Error adding item'); }
    };
}

function showStockInModal(id, name) {
    modalBody.innerHTML = `
        <div class="modal-header">
            <h3>Stock IN</h3>
            <p class="text-muted">Adding stock for: <strong>${name}</strong></p>
        </div>
        <form id="stock-in-form" class="premium-form">
            <div class="form-group">
                <label>Quantity to Add</label>
                <input type="number" id="stock_qty" min="1" placeholder="Enter quantity" required>
            </div>
            <button type="submit" class="btn-success btn-block">
                <i class="fas fa-plus-circle"></i> Confirm Stock IN
            </button>
        </form>
    `;
    modal.style.display = 'block';

    document.getElementById('stock-in-form').onsubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/stock/in', {
                item_id: id,
                quantity: document.getElementById('stock_qty').value
            }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            modal.style.display = 'none';
            loadInventory();
        } catch (error) { alert(error.response?.data?.errors?.[0]?.msg || 'Error recording transaction'); }
    };
}

function showStockOutModal(id, name) {
    modalBody.innerHTML = `
        <div class="modal-header">
            <h3>Stock OUT</h3>
            <p class="text-muted">Removing stock for: <strong>${name}</strong></p>
        </div>
        <form id="stock-out-form" class="premium-form">
            <div class="form-group">
                <label>Quantity to Remove</label>
                <input type="number" id="stock_qty" min="1" placeholder="Enter quantity" required>
            </div>
            <button type="submit" class="btn-danger btn-block">
                <i class="fas fa-minus-circle"></i> Confirm Stock OUT
            </button>
        </form>
    `;
    modal.style.display = 'block';

    document.getElementById('stock-out-form').onsubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/stock/out', {
                item_id: id,
                quantity: document.getElementById('stock_qty').value
            }, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            modal.style.display = 'none';
            loadInventory();
        } catch (error) { alert(error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || 'Error recording transaction'); }
    };
}

function showEditItemModal(item) {
    modalBody.innerHTML = `
        <div class="modal-header">
            <h3>Edit Item</h3>
            <p class="text-muted">Updating: <strong>${item.item_name}</strong></p>
        </div>
        <form id="edit-item-form" class="premium-form">
            <div class="form-group">
                <label>Item Name</label>
                <input type="text" id="edit_item_name" value="${item.item_name}" required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Category</label>
                    <input type="text" id="edit_category" value="${item.category || ''}">
                </div>
                <div class="form-group">
                    <label>Min Stock Level</label>
                    <input type="number" id="edit_min_stock_level" value="${item.min_stock_level}">
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea id="edit_description" rows="3">${item.description || ''}</textarea>
            </div>
            <button type="submit" class="btn-primary btn-block">
                <i class="fas fa-sync"></i> Update Item
            </button>
        </form>
    `;
    modal.style.display = 'block';

    document.getElementById('edit-item-form').onsubmit = async (e) => {
        e.preventDefault();
        const data = {
            item_name: document.getElementById('edit_item_name').value,
            category: document.getElementById('edit_category').value,
            description: document.getElementById('edit_description').value,
            min_stock_level: document.getElementById('edit_min_stock_level').value
        };
        try {
            await axios.put(`/api/items/${item.id}`, data, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            modal.style.display = 'none';
            loadInventory();
        } catch (error) { alert(error.response?.data?.errors?.[0]?.msg || 'Error updating item'); }
    };
}

// Search and Sort
function filterInventory() {
    const input = document.getElementById('search-inventory');
    const filter = input.value.toUpperCase();
    const table = document.getElementById('inventory-table');
    const tr = table.getElementsByTagName('tr');

    for (let i = 1; i < tr.length; i++) {
        let found = false;
        const td = tr[i].getElementsByTagName('td');
        for (let j = 0; j < td.length - 1; j++) {
            if (td[j].innerText.toUpperCase().indexOf(filter) > -1) {
                found = true;
                break;
            }
        }
        tr[i].style.display = found ? "" : "none";
    }
}

function sortInventory(n) {
    const table = document.getElementById('inventory-table');
    let switching = true, i, x, y, shouldSwitch, dir = "asc", switchcount = 0;
    while (switching) {
        switching = false;
        const rows = table.rows;
        for (i = 1; i < (rows.length - 1); i++) {
            shouldSwitch = false;
            x = rows[i].getElementsByTagName("TD")[n];
            y = rows[i + 1].getElementsByTagName("TD")[n];
            if (dir == "asc") {
                if (x.innerText.toLowerCase() > y.innerText.toLowerCase()) {
                    shouldSwitch = true; break;
                }
            } else if (dir == "desc") {
                if (x.innerText.toLowerCase() < y.innerText.toLowerCase()) {
                    shouldSwitch = true; break;
                }
            }
        }
        if (shouldSwitch) {
            rows[i].parentNode.insertBefore(rows[i + 1], rows[i]);
            switching = true;
            switchcount ++;
        } else {
            if (switchcount == 0 && dir == "asc") {
                dir = "desc"; switching = true;
            }
        }
    }
}
