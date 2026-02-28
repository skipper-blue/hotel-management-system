// Admin-Specific Operations: Room Management, Users, Settings

class AdminService {
  // Rooms Management
  static createRoomType(shopId, data) {
    const roomType = store.createRoomType({
      shopId,
      name: data.name,
      baseRate: parseFloat(data.baseRate),
      enabled: true
    });

    store.addAuditLog('ROOM_TYPE_CREATED', {
      roomTypeId: roomType.id,
      roomTypeName: roomType.name,
      baseRate: roomType.baseRate
    }, auth.getCurrentUser()?.id);

    return roomType;
  }

  static updateRoomType(roomTypeId, data) {
    const roomType = store.updateRoomType(roomTypeId, {
      name: data.name,
      baseRate: parseFloat(data.baseRate),
      enabled: data.enabled !== undefined ? data.enabled : true
    });

    store.addAuditLog('ROOM_TYPE_UPDATED', {
      roomTypeId,
      changes: data
    }, auth.getCurrentUser()?.id);

    return roomType;
  }

  static createRoom(shopId, data) {
    // Check if room number already exists
    if (store.getRoomByNumber(shopId, data.roomNumber)) {
      return null;
    }

    const room = store.createRoom({
      shopId,
      roomNumber: data.roomNumber,
      type: data.type,
      rate: data.rate ? parseFloat(data.rate) : 0,
      status: 'Available'
    });

    store.addAuditLog('ROOM_CREATED', {
      roomId: room.id,
      roomNumber: room.roomNumber,
      type: room.type
    }, auth.getCurrentUser()?.id);

    return room;
  }

  static updateRoom(roomId, data) {
    const room = store.updateRoom(roomId, {
      type: data.type || store.getRoom(roomId).type,
      rate: data.rate ? parseFloat(data.rate) : 0,
      status: data.status || store.getRoom(roomId).status
    });

    store.addAuditLog('ROOM_UPDATED', {
      roomId,
      roomNumber: room.roomNumber,
      changes: data
    }, auth.getCurrentUser()?.id);

    return room;
  }

  // Menu Management
  static createMenuCategory(shopId, data) {
    const category = store.createMenuCategory({
      shopId,
      name: data.name,
      priority: data.priority || 0,
      enabled: true
    });

    store.addAuditLog('MENU_CATEGORY_CREATED', {
      categoryId: category.id,
      categoryName: category.name
    }, auth.getCurrentUser()?.id);

    return category;
  }

  static updateMenuCategory(categoryId, data) {
    const category = store.updateMenuCategory(categoryId, {
      name: data.name,
      priority: data.priority,
      enabled: data.enabled !== undefined ? data.enabled : true
    });

    store.addAuditLog('MENU_CATEGORY_UPDATED', {
      categoryId,
      changes: data
    }, auth.getCurrentUser()?.id);

    return category;
  }

  static createMenuItem(shopId, data) {
    const item = store.createMenuItem({
      shopId,
      categoryId: data.categoryId,
      name: data.name,
      price: parseFloat(data.price),
      available: true
    });

    store.addAuditLog('MENU_ITEM_CREATED', {
      itemId: item.id,
      itemName: item.name,
      price: item.price
    }, auth.getCurrentUser()?.id);

    return item;
  }

  static updateMenuItem(itemId, data) {
    const item = store.updateMenuItem(itemId, {
      categoryId: data.categoryId,
      name: data.name,
      price: parseFloat(data.price),
      available: data.available !== undefined ? data.available : true
    });

    store.addAuditLog('MENU_ITEM_UPDATED', {
      itemId,
      itemName: item.name,
      changes: data
    }, auth.getCurrentUser()?.id);

    return item;
  }

  // Guests Management
  static createGuest(shopId, data) {
    const guest = store.createGuest({
      shopId,
      name: data.name,
      phone: data.phone,
      idType: data.idType,
      idNumber: data.idNumber,
      email: data.email
    });

    store.addAuditLog('GUEST_CREATED', {
      guestId: guest.id,
      guestName: guest.name,
      phone: guest.phone
    }, auth.getCurrentUser()?.id);

    return guest;
  }

  static updateGuest(guestId, data) {
    const guest = store.updateGuest(guestId, {
      name: data.name,
      phone: data.phone,
      idType: data.idType,
      idNumber: data.idNumber,
      email: data.email
    });

    store.addAuditLog('GUEST_UPDATED', {
      guestId,
      guestName: guest.name,
      changes: data
    }, auth.getCurrentUser()?.id);

    return guest;
  }

  // Users Management
  static createUser(shopId, data) {
    const user = auth.createUser(shopId, data.name, data.role, data.pin);
    return user;
  }

  static resetUserPin(userId, newPin) {
    return auth.resetUserPin(userId, newPin);
  }

  static disableUser(userId) {
    return auth.disableUser(userId);
  }

  // Reports
  static getMotelReport(shopId, dateFrom, dateTo) {
    const stays = store.getStays(shopId).filter(s => {
      const date = new Date(s.createdAt);
      return date >= dateFrom && date <= dateTo;
    });

    const totalRevenue = stays.reduce((sum, s) => sum + s.total, 0);
    const totalStays = stays.length;
    const totalNights = stays.reduce((sum, s) => sum + s.nights, 0);
    const avgRevenue = totalStays > 0 ? totalRevenue / totalStays : 0;

    return {
      period: { from: dateFrom, to: dateTo },
      totalRevenue,
      totalStays,
      totalNights,
      avgRevenue,
      stays
    };
  }

  static getRestaurantReport(shopId, dateFrom, dateTo) {
    const orders = store.getOrders(shopId).filter(o => {
      const date = new Date(o.createdAt);
      return date >= dateFrom && date <= dateTo;
    });

    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const totalOrders = orders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const voidOrders = orders.filter(o => o.status === 'Void').length;

    return {
      period: { from: dateFrom, to: dateTo },
      totalRevenue,
      totalOrders,
      avgOrderValue,
      voidOrders,
      orders
    };
  }

  static getCombinedReport(shopId, dateFrom, dateTo) {
    const motelReport = this.getMotelReport(shopId, dateFrom, dateTo);
    const restaurantReport = this.getRestaurantReport(shopId, dateFrom, dateTo);

    return {
      period: { from: dateFrom, to: dateTo },
      motel: motelReport,
      restaurant: restaurantReport,
      combined: {
        totalRevenue: motelReport.totalRevenue + restaurantReport.totalRevenue,
        motelRevenue: motelReport.totalRevenue,
        restaurantRevenue: restaurantReport.totalRevenue
      }
    };
  }

  static getAuditLog(shopId) {
    const logs = store.getAuditLog();
    return logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // Settings Management
  static updateSettings(shopId, settings) {
    const shop = store.updateShop(shopId, {
      name: settings.name,
      logoUrl: settings.logoUrl,
      vat: parseInt(settings.vat)
    });

    store.addAuditLog('SETTINGS_UPDATED', {
      shopId,
      updates: settings
    }, auth.getCurrentUser()?.id);

    return shop;
  }

  // Analytics & KPIs
  static getDashboardKPIs(shopId) {
    const stats = MotelService.getRoomStats(shopId);
    const today = App.getToday();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayStays = store.getStays(shopId).filter(s => {
      const date = new Date(s.checkInTime);
      date.setHours(0, 0, 0, 0);
      return date.getTime() === today.getTime() && s.status === 'Active';
    });

    const payments = store.getPayments(shopId, today, tomorrow);
    const todaySales = payments.reduce((sum, p) => sum + p.amount, 0);

    return {
      occupiedRooms: stats.occupied,
      availableRooms: stats.available,
      occupancyRate: stats.occupancyRate,
      activeStays: store.getActiveStays(shopId).length,
      pendingBalance: store.getActiveStays(shopId).reduce((sum, s) => sum + s.balance, 0),
      todayCheckIns: todayStays.length,
      todaySales,
      totalSales: payments.reduce((sum, p) => sum + p.amount, 0),
      motelStats: stats
    };
  }
}
