// Authentication & Session Management

class Auth {
  constructor() {
    this.sessionKey = 'hotelMgmt_session';
    this.validateSession();
  }

  // Check if user is logged in
  isLoggedIn() {
    return this.getSession() !== null;
  }

  // Get current session
  getSession() {
    try {
      const session = localStorage.getItem(this.sessionKey);
      return session ? JSON.parse(session) : null;
    } catch {
      return null;
    }
  }

  // Get current user
  getCurrentUser() {
    const session = this.getSession();
    return session ? session.user : null;
  }

  // Get current shop
  getCurrentShop() {
    const session = this.getSession();
    return session ? session.shop : null;
  }

  // Get current user role
  getCurrentRole() {
    const user = this.getCurrentUser();
    return user ? user.role : null;
  }

  // Login with PIN. Accepts optional expectedRole to ensure correct role selection on login.
  login(shopId, pin, expectedRole = null) {
    let user = null;
    let shop = null;

    // Super admin login (no shop required)
    // Super admin login (no shop required)
    if (!shopId || shopId === 'superadmin') {
      user = store.getUsers().find(u => u.role === 'SUPER_ADMIN' && u.pin === pin && u.enabled);
      if (user) {
        // If an expectedRole was provided, ensure it matches
        if (expectedRole && expectedRole !== 'SUPER_ADMIN') {
          return { success: false, message: 'Selected role does not match credentials' };
        }
        this.createSession(user, null);
        return { success: true, user, shop: null };
      }
    } else {
      // Regular user login (shop-scoped)
      user = store.getUsers(shopId).find(u => u.pin === pin && u.enabled);
      if (user) {
        // If expectedRole provided ensure the user has that role
        if (expectedRole && user.role !== expectedRole) {
          return { success: false, message: 'Selected role does not match credentials' };
        }
        shop = store.getShop(shopId);
        if (shop && shop.enabled) {
          this.createSession(user, shop);
          return { success: true, user, shop };
        }
      }
    }

    return { success: false, message: 'Invalid shop, PIN, or user is disabled' };
  }

  // Create session
  createSession(user, shop) {
    const session = {
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        shopId: user.shopId
      },
      shop: shop ? {
        id: shop.id,
        name: shop.name,
        currency: shop.currency
      } : null,
      loginTime: new Date().toISOString()
    };
    localStorage.setItem(this.sessionKey, JSON.stringify(session));
  }

  // Logout
  logout() {
    localStorage.removeItem(this.sessionKey);
    window.location.href = '/index.html';
  }

  // Check if user has a specific role
  hasRole(role) {
    const currentRole = this.getCurrentRole();
    if (Array.isArray(role)) {
      return role.includes(currentRole);
    }
    return currentRole === role;
  }

  // Get dashboard URL based on role
  getDashboardUrl(role = null) {
    role = role || this.getCurrentRole();
    switch (role) {
      case 'SUPER_ADMIN':
        return '/superadmin/dashboard.html';
      case 'ADMIN':
        return '/admin/dashboard.html';
      case 'MOTEL_CASHIER':
        return '/cashier-motel/dashboard.html';
      case 'RESTAURANT_CASHIER':
        return '/cashier-restaurant/dashboard.html';
      default:
        return '/index.html';
    }
  }

  // Require authentication
  requireLogin() {
    if (!this.isLoggedIn()) {
      window.location.href = '/index.html';
      return false;
    }
    return true;
  }

  // Require specific role
  requireRole(...roles) {
    if (!this.isLoggedIn()) {
      window.location.href = '/index.html';
      return false;
    }
    if (!this.hasRole(roles)) {
      window.location.href = this.getDashboardUrl();
      return false;
    }
    return true;
  }

  // Validate current session
  validateSession() {
    if (!this.isLoggedIn()) return;
    
    const session = this.getSession();
    if (!session) return;

    // Check if user still exists and is enabled
    const user = store.getUser(session.user.id);
    if (!user || !user.enabled) {
      this.logout();
    }
  }

  // Reset PIN
  resetUserPin(userId, newPin) {
    const user = store.getUser(userId);
    if (user) {
      store.updateUser(userId, { pin: newPin });
      store.addAuditLog('PIN_RESET', { userId, userName: user.name }, this.getCurrentUser()?.id);
      return true;
    }
    return false;
  }

  // Disable user
  disableUser(userId) {
    const user = store.getUser(userId);
    if (user) {
      store.updateUser(userId, { enabled: false });
      store.addAuditLog('USER_DISABLED', { userId, userName: user.name }, this.getCurrentUser()?.id);
      return true;
    }
    return false;
  }

  // Create user
  createUser(shopId, name, role, pin) {
    const user = store.createUser({
      shopId,
      name,
      role,
      pin,
      enabled: true
    });
    store.addAuditLog('USER_CREATED', { userId: user.id, userName: name, role }, this.getCurrentUser()?.id);
    return user;
  }
}

// Create global instance
const auth = new Auth();

// Protect pages on load
document.addEventListener('DOMContentLoaded', function() {
  const path = window.location.pathname;
  
  // Check if current page requires authentication
  if (path !== '/index.html' && !path.includes('index.html')) {
    if (!auth.isLoggedIn()) {
      window.location.href = '/index.html';
    }
  }
});
