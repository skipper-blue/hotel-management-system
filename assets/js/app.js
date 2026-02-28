// App Initialization & Common Utilities

class App {
  static init() {
    this.setupGlobalErrorHandler();
    this.setupNetworkDetection();
  }

  // Global error handler
  static setupGlobalErrorHandler() {
    window.addEventListener('error', (event) => {
      console.error('Global error:', event.error);
      UI.showAlert('An error occurred: ' + event.error.message, 'danger');
    });

    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled rejection:', event.reason);
      UI.showAlert('An error occurred: ' + event.reason, 'danger');
    });
  }

  // Network status detection
  static setupNetworkDetection() {
    const updateOnlineStatus = () => {
      if (!navigator.onLine) {
        UI.showAlert('You are offline. Some features may not work properly.', 'warning');
      }
    };

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
  }

  // Sanitize input
  static sanitizeInput(input) {
    const div = document.createElement('div');
    div.textContent = input;
    return div.innerHTML;
  }

  // Validate email
  static validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  // Validate phone
  static validatePhone(phone) {
    const re = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
    return re.test(phone);
  }

  // Generate unique ID
  static generateId(prefix = 'id') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Debounce function
  static debounce(func, delay) {
    let timeoutId;
    return function(...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  }

  // Throttle function
  static throttle(func, delay) {
    let lastCall = 0;
    return function(...args) {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        return func.apply(this, args);
      }
    };
  }

  // Calculate nights between dates
  static calculateNights(checkIn, checkOut) {
    const from = new Date(checkIn);
    const to = new Date(checkOut);
    const diffTime = Math.abs(to - from);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Apply VAT
  static applyVAT(amount, vatRate) {
    return amount * (1 + (vatRate / 100));
  }

  // Calculate VAT amount
  static calculateVAT(amount, vatRate) {
    return amount * (vatRate / 100);
  }

  // Search in array
  static search(items, query, fields) {
    if (!query) return items;
    const lowerQuery = query.toLowerCase();
    return items.filter(item => {
      return fields.some(field => {
        const value = item[field];
        return value && value.toString().toLowerCase().includes(lowerQuery);
      });
    });
  }

  // Filter object array
  static filter(items, filters) {
    return items.filter(item => {
      return Object.entries(filters).every(([key, value]) => {
        if (value === null || value === undefined || value === '') return true;
        return item[key] === value;
      });
    });
  }

  // Sort array
  static sort(items, field, order = 'asc') {
    return items.sort((a, b) => {
      if (a[field] < b[field]) return order === 'asc' ? -1 : 1;
      if (a[field] > b[field]) return order === 'asc' ? 1 : -1;
      return 0;
    });
  }

  // Paginate array
  static paginate(items, page = 1, perPage = 10) {
    const start = (page - 1) * perPage;
    const end = start + perPage;
    return {
      items: items.slice(start, end),
      total: items.length,
      pages: Math.ceil(items.length / perPage),
      currentPage: page
    };
  }

  // Calculate totals
  static calculateTotals(items, priceField = 'price', quantityField = 'quantity') {
    return items.reduce((sum, item) => {
      const qty = item[quantityField] || 1;
      const price = item[priceField] || 0;
      return sum + (price * qty);
    }, 0);
  }

  // Get today's date
  static getToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  }

  // Get date range for a period
  static getDateRange(period) {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const start = new Date();

    switch (period) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        break;
      case 'week':
        start.setDate(start.getDate() - 7);
        start.setHours(0, 0, 0, 0);
        break;
      case 'month':
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        break;
      case 'year':
        start.setMonth(0, 1);
        start.setHours(0, 0, 0, 0);
        break;
    }

    return { start, end };
  }

  // Format file size
  static formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  // Check if object is empty
  static isEmpty(obj) {
    return Object.keys(obj).length === 0;
  }

  // Deep clone object
  static deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Merge objects
  static merge(target, source) {
    return { ...target, ...source };
  }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
