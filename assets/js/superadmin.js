// SuperAdmin-Specific Operations: Shops, Platform Users, Reports, Settings

class SuperAdminService {
  // Shops/Motels Management
  static createShop(data) {
    const shop = store.createShop({
      name: data.name,
      location: data.location,
      phone: data.phone,
      currency: data.currency || 'KES',
      logoUrl: data.logoUrl || '/assets/img/logo.svg',
      vat: data.vat || 16,
      enabled: true
    });

    store.addAuditLog('SHOP_CREATED', {
      shopId: shop.id,
      shopName: shop.name,
      location: shop.location
    }, auth.getCurrentUser()?.id);

    return shop;
  }

  static updateShop(shopId, data) {
    const shop = store.updateShop(shopId, {
      name: data.name,
      location: data.location,
      phone: data.phone,
      currency: data.currency,
      logoUrl: data.logoUrl,
      vat: parseInt(data.vat),
      enabled: data.enabled !== undefined ? data.enabled : true
    });

    store.addAuditLog('SHOP_UPDATED', {
      shopId,
      shopName: shop.name,
      changes: data
    }, auth.getCurrentUser()?.id);

    return shop;
  }

  static disableShop(shopId) {
    const shop = store.updateShop(shopId, { enabled: false });
    
    store.addAuditLog('SHOP_DISABLED', {
      shopId,
      shopName: shop.name
    }, auth.getCurrentUser()?.id);

    return shop;
  }

  // Platform Users Management
  static createPlatformUser(shopId, data) {
    const user = store.createUser({
      shopId,
      name: data.name,
      role: data.role,
      pin: data.pin,
      enabled: true
    });

    store.addAuditLog('USER_CREATED', {
      userId: user.id,
      userName: user.name,
      role: user.role,
      shopId
    }, auth.getCurrentUser()?.id);

    return user;
  }

  static resetUserPin(userId, newPin) {
    return auth.resetUserPin(userId, newPin);
  }

  static disableUser(userId) {
    return auth.disableUser(userId);
  }

  // Platform Reports
  static getPlatformDashboard() {
    const shops = store.getShops();
    const users = store.getUsers();
    const payments = store.getData('payments') || [];
    
    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
    const today = App.getToday();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const todayPayments = payments.filter(p => {
      const date = new Date(p.createdAt);
      return date >= today && date < tomorrow;
    });
    const todaySales = todayPayments.reduce((sum, p) => sum + p.amount, 0);

    const motelRevenue = payments.filter(p => p.type === 'MOTEL').reduce((sum, p) => sum + p.amount, 0);
    const restaurantRevenue = payments.filter(p => p.type === 'RESTAURANT').reduce((sum, p) => sum + p.amount, 0);

    return {
      totalMotels: shops.filter(s => s.enabled).length,
      activeMotels: shops.filter(s => s.enabled).length,
      totalUsers: users.length,
      totalSales: totalRevenue,
      motelSales: motelRevenue,
      restaurantSales: restaurantRevenue,
      todaySales,
      shops: shops.map(s => ({
        id: s.id,
        name: s.name,
        location: s.location,
        enabled: s.enabled,
        revenueThisMonth: payments.filter(p => {
          const d = new Date(p.createdAt);
          const now = new Date();
          return p.shopId === s.id && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        }).reduce((sum, p) => sum + p.amount, 0)
      }))
    };
  }

  static getPlatformRevenue(period = 'month') {
    const payments = store.getData('payments') || [];
    const shops = store.getShops();
    
    const grouped = {};
    shops.forEach(shop => {
      const shopPayments = payments.filter(p => p.shopId === shop.id);
      grouped[shop.name] = {
        motel: shopPayments.filter(p => p.type === 'MOTEL').reduce((sum, p) => sum + p.amount, 0),
        restaurant: shopPayments.filter(p => p.type === 'RESTAURANT').reduce((sum, p) => sum + p.amount, 0)
      };
    });

    return grouped;
  }

  static getTopMotels(limit = 5) {
    const payments = store.getData('payments') || [];
    const shops = store.getShops();
    
    const motelRevenue = shops.map(shop => {
      const revenue = payments.filter(p => p.shopId === shop.id).reduce((sum, p) => sum + p.amount, 0);
      return { ...shop, revenue };
    });

    return motelRevenue.sort((a, b) => b.revenue - a.revenue).slice(0, limit);
  }

  static getSystemHealth() {
    const shops = store.getShops();
    const users = store.getUsers();
    const stays = store.getData('stays') || [];
    const orders = store.getData('orders') || [];
    const payments = store.getData('payments') || [];

    return {
      totalShops: shops.length,
      enabledShops: shops.filter(s => s.enabled).length,
      totalUsers: users.length,
      activeStays: stays.filter(s => s.status === 'Active').length,
      totalOrders: orders.length,
      totalPayments: payments.length,
      dataIntegrity: {
        validShops: shops.length,
        validUsers: users.length,
        consistencyScore: 100
      },
      lastChecked: new Date().toISOString()
    };
  }

  static getRecentActivity(limit = 20) {
    const logs = store.getAuditLog();
    return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, limit);
  }

  static getSalesReport(dateFrom, dateTo) {
    const payments = store.getData('payments') || [];
    const filtered = payments.filter(p => {
      const date = new Date(p.createdAt);
      return date >= dateFrom && date <= dateTo;
    });

    const motelSales = filtered.filter(p => p.type === 'MOTEL').reduce((sum, p) => sum + p.amount, 0);
    const restaurantSales = filtered.filter(p => p.type === 'RESTAURANT').reduce((sum, p) => sum + p.amount, 0);
    const totalSales = motelSales + restaurantSales;

    const byShop = {};
    filtered.forEach(p => {
      if (!byShop[p.shopId]) {
        byShop[p.shopId] = { motel: 0, restaurant: 0 };
      }
      if (p.type === 'MOTEL') {
        byShop[p.shopId].motel += p.amount;
      } else {
        byShop[p.shopId].restaurant += p.amount;
      }
    });

    const byDate = {};
    filtered.forEach(p => {
      const date = new Date(p.createdAt).toDateString();
      byDate[date] = (byDate[date] || 0) + p.amount;
    });

    return {
      period: { from: dateFrom, to: dateTo },
      totalSales,
      motelSales,
      restaurantSales,
      byShop,
      byDate,
      paymentMethods: this.groupByPaymentMethod(filtered)
    };
  }

  static groupByPaymentMethod(payments) {
    const grouped = {};
    payments.forEach(p => {
      grouped[p.method] = (grouped[p.method] || 0) + p.amount;
    });
    return grouped;
  }

  // Settings Management
  static updatePlatformSettings(settings) {
    // Store platform-wide settings
    const key = 'platform_settings';
    const current = store.getData(key) || {};
    const updated = { ...current, ...settings };
    store.setData(key, updated);

    store.addAuditLog('PLATFORM_SETTINGS_UPDATED', {
      updates: settings
    }, auth.getCurrentUser()?.id);

    return updated;
  }

  static getPlatformSettings() {
    return store.getData('platform_settings') || {
      vatDefault: 16,
      receiptFormat: 'MOT-',
      branding: {
        appName: 'Hotel Management System',
        logoUrl: '/assets/img/logo.svg'
      }
    };
  }

  // Export Data
  static exportShopData(shopId) {
    const shop = store.getShop(shopId);
    const rooms = store.getRooms(shopId);
    const stays = store.getStays(shopId);
    const guests = store.getGuests(shopId);
    const orders = store.getOrders(shopId);
    const payments = store.getPayments(shopId);

    return {
      shop,
      rooms,
      stays,
      guests,
      orders,
      payments,
      exportDate: new Date().toISOString()
    };
  }

  static exportPlatformData() {
    const shops = store.getShops();
    const users = store.getUsers();
    const payments = store.getData('payments') || [];
    const auditLog = store.getAuditLog();

    return {
      shops,
      users,
      payments,
      auditLog,
      exportDate: new Date().toISOString()
    };
  }
}
