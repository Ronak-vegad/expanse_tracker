// Expense Tracker JavaScript

class ExpenseTracker {
    constructor() {
        this.apiBaseUrl = '/api';
        this.token = localStorage.getItem('token');
        this.currentUser = null;
        this.currentPage = 1;
        this.totalPages = 1;
        this.filters = {};
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
    }

    setupEventListeners() {
        // Auth form events
        document.getElementById('loginFormElement').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerFormElement').addEventListener('submit', (e) => this.handleRegister(e));
        document.getElementById('showRegister').addEventListener('click', () => this.showRegisterForm());
        document.getElementById('showLogin').addEventListener('click', () => this.showLoginForm());
        document.getElementById('logoutBtn').addEventListener('click', () => this.handleLogout());

        // Expense form events
        document.getElementById('expenseForm').addEventListener('submit', (e) => this.handleExpenseSubmit(e));
        document.getElementById('addExpenseBtn').addEventListener('click', () => this.showExpenseModal());
        document.getElementById('closeModal').addEventListener('click', () => this.hideExpenseModal());
        document.getElementById('cancelExpense').addEventListener('click', () => this.hideExpenseModal());

        // Filter events
        document.getElementById('applyFiltersBtn').addEventListener('click', () => this.applyFilters());
        document.getElementById('exportCsvBtn').addEventListener('click', () => this.exportCsv());

        // Modal close on outside click
        document.getElementById('expenseModal').addEventListener('click', (e) => {
            if (e.target.id === 'expenseModal') {
                this.hideExpenseModal();
            }
        });
    }

    async checkAuthStatus() {
        if (this.token) {
            try {
                const response = await this.makeRequest('/auth/me', 'GET');
                if (response.success) {
                    this.currentUser = response.data.user;
                    this.showDashboard();
                    this.loadExpenses();
                } else {
                    this.logout();
                }
            } catch (error) {
                console.error('Auth check failed:', error);
                this.logout();
            }
        } else {
            this.showAuthSection();
        }
    }

    showAuthSection() {
        document.getElementById('authSection').classList.remove('hidden');
        document.getElementById('dashboardSection').classList.add('hidden');
    }

    showDashboard() {
        document.getElementById('authSection').classList.add('hidden');
        document.getElementById('dashboardSection').classList.remove('hidden');
        document.getElementById('userName').textContent = this.currentUser.name;
    }

    showLoginForm() {
        document.getElementById('loginForm').classList.remove('hidden');
        document.getElementById('registerForm').classList.add('hidden');
    }

    showRegisterForm() {
        document.getElementById('loginForm').classList.add('hidden');
        document.getElementById('registerForm').classList.remove('hidden');
    }

    async handleLogin(e) {
        e.preventDefault();
        this.showLoading(true);

        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const response = await this.makeRequest('/auth/login', 'POST', {
                email,
                password
            });

            if (response.success) {
                this.token = response.data.token;
                this.currentUser = response.data.user;
                localStorage.setItem('token', this.token);
                this.showToast('Login successful!', 'success');
                this.showDashboard();
                this.loadExpenses();
                document.getElementById('loginFormElement').reset();
            } else {
                this.showToast(response.message || 'Login failed', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showToast('Login failed. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        this.showLoading(true);

        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;

        try {
            const response = await this.makeRequest('/auth/register', 'POST', {
                name,
                email,
                password
            });

            if (response.success) {
                this.token = response.data.token;
                this.currentUser = response.data.user;
                localStorage.setItem('token', this.token);
                this.showToast('Registration successful!', 'success');
                this.showDashboard();
                this.loadExpenses();
                document.getElementById('registerFormElement').reset();
            } else {
                this.showToast(response.message || 'Registration failed', 'error');
            }
        } catch (error) {
            console.error('Registration error:', error);
            this.showToast('Registration failed. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    handleLogout() {
        this.logout();
    }

    logout() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('token');
        this.showAuthSection();
        this.showToast('Logged out successfully', 'info');
    }

    async loadExpenses() {
        this.showLoading(true);
        
        try {
            const queryParams = new URLSearchParams({
                page: this.currentPage,
                ...this.filters
            });

            const response = await this.makeRequest(`/expenses?${queryParams}`, 'GET');
            
            if (response.success) {
                this.displayExpenses(response.data.expenses);
                this.updateSummary(response.data.summary);
                this.updatePagination(response.data.pagination);
            } else {
                this.showToast('Failed to load expenses', 'error');
            }
        } catch (error) {
            console.error('Load expenses error:', error);
            this.showToast('Failed to load expenses', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    displayExpenses(expenses) {
        const tbody = document.getElementById('expensesTableBody');
        
        if (expenses.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="px-6 py-4 text-center text-gray-500">
                        <div class="empty-state">
                            <i class="fas fa-receipt"></i>
                            <p>No expenses found</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = expenses.map(expense => `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    ${this.escapeHtml(expense.title)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm ${expense.type === 'income' ? 'status-income' : 'status-expense'}">
                    ${expense.type === 'income' ? '+' : '-'}$${parseFloat(expense.amount).toFixed(2)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${this.escapeHtml(expense.category)}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${expense.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                        ${expense.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${new Date(expense.date).toLocaleDateString()}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="expenseTracker.editExpense(${expense.id})" class="text-blue-600 hover:text-blue-900 mr-3">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="expenseTracker.deleteExpense(${expense.id})" class="text-red-600 hover:text-red-900">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    updateSummary(summary) {
        document.getElementById('totalIncome').textContent = `$${summary.totalIncome.toFixed(2)}`;
        document.getElementById('totalExpense').textContent = `$${summary.totalExpense.toFixed(2)}`;
        
        const balance = summary.balance;
        const balanceElement = document.getElementById('balance');
        balanceElement.textContent = `$${balance.toFixed(2)}`;
        balanceElement.className = `text-lg font-medium ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`;
    }

    updatePagination(pagination) {
        const paginationContainer = document.getElementById('pagination');
        
        if (pagination.totalPages <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let paginationHtml = '<div class="pagination">';
        
        // Previous button
        paginationHtml += `
            <button ${pagination.currentPage === 1 ? 'disabled' : ''} 
                    onclick="expenseTracker.goToPage(${pagination.currentPage - 1})">
                <i class="fas fa-chevron-left"></i>
            </button>
        `;

        // Page numbers
        const startPage = Math.max(1, pagination.currentPage - 2);
        const endPage = Math.min(pagination.totalPages, pagination.currentPage + 2);

        for (let i = startPage; i <= endPage; i++) {
            paginationHtml += `
                <button class="${i === pagination.currentPage ? 'active' : ''}" 
                        onclick="expenseTracker.goToPage(${i})">
                    ${i}
                </button>
            `;
        }

        // Next button
        paginationHtml += `
            <button ${pagination.currentPage === pagination.totalPages ? 'disabled' : ''} 
                    onclick="expenseTracker.goToPage(${pagination.currentPage + 1})">
                <i class="fas fa-chevron-right"></i>
            </button>
        `;

        paginationHtml += '</div>';
        paginationContainer.innerHTML = paginationHtml;
    }

    goToPage(page) {
        if (page >= 1 && page <= this.totalPages) {
            this.currentPage = page;
            this.loadExpenses();
        }
    }

    showExpenseModal(expense = null) {
        const modal = document.getElementById('expenseModal');
        const form = document.getElementById('expenseForm');
        const title = document.getElementById('modalTitle');
        
        if (expense) {
            title.textContent = 'Edit Expense';
            document.getElementById('expenseId').value = expense.id;
            document.getElementById('expenseTitle').value = expense.title;
            document.getElementById('expenseAmount').value = expense.amount;
            document.getElementById('expenseCategory').value = expense.category;
            document.getElementById('expenseType').value = expense.type;
            document.getElementById('expenseDate').value = expense.date;
            document.getElementById('expenseNotes').value = expense.notes || '';
        } else {
            title.textContent = 'Add Expense';
            form.reset();
            document.getElementById('expenseId').value = '';
            document.getElementById('expenseDate').value = new Date().toISOString().split('T')[0];
        }
        
        modal.classList.remove('hidden');
    }

    hideExpenseModal() {
        document.getElementById('expenseModal').classList.add('hidden');
    }

    async handleExpenseSubmit(e) {
        e.preventDefault();
        this.showLoading(true);

        const formData = {
            title: document.getElementById('expenseTitle').value,
            amount: parseFloat(document.getElementById('expenseAmount').value),
            category: document.getElementById('expenseCategory').value,
            type: document.getElementById('expenseType').value,
            date: document.getElementById('expenseDate').value,
            notes: document.getElementById('expenseNotes').value
        };

        const expenseId = document.getElementById('expenseId').value;
        const isEdit = !!expenseId;

        try {
            let response;
            if (isEdit) {
                response = await this.makeRequest(`/expenses/${expenseId}`, 'PUT', formData);
            } else {
                response = await this.makeRequest('/expenses', 'POST', formData);
            }

            if (response.success) {
                this.showToast(`Expense ${isEdit ? 'updated' : 'created'} successfully!`, 'success');
                this.hideExpenseModal();
                this.loadExpenses();
            } else {
                this.showToast(response.message || `Failed to ${isEdit ? 'update' : 'create'} expense`, 'error');
            }
        } catch (error) {
            console.error('Expense submit error:', error);
            this.showToast(`Failed to ${isEdit ? 'update' : 'create'} expense`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async editExpense(id) {
        try {
            const response = await this.makeRequest(`/expenses/${id}`, 'GET');
            if (response.success) {
                this.showExpenseModal(response.data.expense);
            } else {
                this.showToast('Failed to load expense details', 'error');
            }
        } catch (error) {
            console.error('Edit expense error:', error);
            this.showToast('Failed to load expense details', 'error');
        }
    }

    async deleteExpense(id) {
        if (!confirm('Are you sure you want to delete this expense?')) {
            return;
        }

        this.showLoading(true);

        try {
            const response = await this.makeRequest(`/expenses/${id}`, 'DELETE');
            if (response.success) {
                this.showToast('Expense deleted successfully!', 'success');
                this.loadExpenses();
            } else {
                this.showToast(response.message || 'Failed to delete expense', 'error');
            }
        } catch (error) {
            console.error('Delete expense error:', error);
            this.showToast('Failed to delete expense', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    applyFilters() {
        this.filters = {
            category: document.getElementById('categoryFilter').value,
            type: document.getElementById('typeFilter').value,
            startDate: document.getElementById('startDateFilter').value,
            endDate: document.getElementById('endDateFilter').value
        };

        // Remove empty filters
        Object.keys(this.filters).forEach(key => {
            if (!this.filters[key]) {
                delete this.filters[key];
            }
        });

        this.currentPage = 1;
        this.loadExpenses();
    }

    async exportCsv() {
        this.showLoading(true);

        try {
            const queryParams = new URLSearchParams(this.filters);
            const response = await fetch(`${this.apiBaseUrl}/expenses/export/csv?${queryParams}`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'expenses.csv';
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                this.showToast('CSV exported successfully!', 'success');
            } else {
                this.showToast('Failed to export CSV', 'error');
            }
        } catch (error) {
            console.error('Export CSV error:', error);
            this.showToast('Failed to export CSV', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async makeRequest(endpoint, method = 'GET', data = null) {
        const url = `${this.apiBaseUrl}${endpoint}`;
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        if (this.token) {
            options.headers['Authorization'] = `Bearer ${this.token}`;
        }

        if (data) {
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Request failed');
        }

        return result;
    }

    showLoading(show) {
        const spinner = document.getElementById('loadingSpinner');
        if (show) {
            spinner.classList.remove('hidden');
        } else {
            spinner.classList.add('hidden');
        }
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} mr-2"></i>
                <span>${message}</span>
            </div>
        `;

        container.appendChild(toast);

        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 100);

        // Remove after 5 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => container.removeChild(toast), 300);
        }, 5000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the application
const expenseTracker = new ExpenseTracker();
