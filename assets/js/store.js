// Mock Database with localStorage - Core Data Store
class Store {
  constructor() {
    this.storeName = 'hotelManagementSystem';
    this.initializeData();
  }

  // Initialize default data if not present
  initializeData() {
    if (!this.getData('shops')) {
      this.setData('shops', this.getDefaultShops());
    }
    if (!this.getData('roomTypes')) {
      this.setData('roomTypes', this.getDefaultRoomTypes());
    }
    if (!this.getData('rooms')) {
      this.setData('rooms', this.getDefaultRooms());
    }
    if (!this.getData('guests')) {
      this.setData('guests', this.getDefaultGuests());
    }
    if (!this.getData('stays')) {
      this.setData('stays', this.getDefaultStays());
    }
    if (!this.getData('menuCategories')) {
      this.setData('menuCategories', this.getDefaultMenuCategories());
    }
    if (!this.getData('menuItems')) {
      this.setData('menuItems', this.getDefaultMenuItems());
    }
    if (!this.getData('orders')) {
      this.setData('orders', []);
    }
    if (!this.getData('payments')) {
      this.setData('payments', []);
    }
    if (!this.getData('users')) {
      this.setData('users', this.getDefaultUsers());
    }
    if (!this.getData('auditLog')) {
      this.setData('auditLog', []);
    }
    if (!this.getData('sequences')) {
      this.setData('sequences', { receiptNumber: 1001, orderNumber: 5001, stayId: 1001 });
    }
  }

  // Generic data operations
  getData(key) {
    try {
      const data = localStorage.getItem(`${this.storeName}_${key}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return null;
    }
  }

  setData(key, value) {
    try {
      localStorage.setItem(`${this.storeName}_${key}`, JSON.stringify(value));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  }

  // Sequences for unique IDs
  getNextSequence(type) {
    const sequences = this.getData('sequences') || {};
    sequences[type] = (sequences[type] || 1000) + 1;
    this.setData('sequences', sequences);
    return sequences[type];
  }

  // Audit Log
  addAuditLog(action, details, userId) {
    const logs = this.getData('auditLog') || [];
    logs.push({
      id: this.getNextSequence('auditLog'),
      timestamp: new Date().toISOString(),
      action,
      details,
      userId
    });
    this.setData('auditLog', logs);
  }

  getAuditLog() {
    return this.getData('auditLog') || [];
  }

  // --- Shops/Motels ---
  getDefaultShops() {
    return [
      {
        id: 'shop_1',
        name: 'Grand Plaza Hotel',
        location: 'Downtown',
        phone: '+254 712 345 678',
        currency: 'KES',
        logoUrl: '/assets/img/logo.svg',
        vat: 16,
        enabled: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'shop_2',
        name: 'Seaside Resort',
        location: 'Mombasa',
        phone: '+254 712 345 679',
        currency: 'KES',
        logoUrl: '/assets/img/logo.svg',
        vat: 16,
        enabled: true,
        createdAt: new Date().toISOString()
      }
    ];
  }

  getShops() {
    return this.getData('shops') || [];
  }

  getShop(shopId) {
    return this.getShops().find(s => s.id === shopId);
  }

  createShop(shop) {
    const shops = this.getShops();
    shop.id = 'shop_' + Date.now();
    shop.createdAt = new Date().toISOString();
    shops.push(shop);
    this.setData('shops', shops);
    return shop;
  }

  updateShop(shopId, updates) {
    const shops = this.getShops();
    const shop = shops.find(s => s.id === shopId);
    if (shop) {
      Object.assign(shop, updates);
      this.setData('shops', shops);
    }
    return shop;
  }

  // --- Room Types ---
  getDefaultRoomTypes() {
    return [
      { id: 'rt_1', shopId: 'shop_1', name: 'Single Room', baseRate: 2500, enabled: true },
      { id: 'rt_2', shopId: 'shop_1', name: 'Double Room', baseRate: 3500, enabled: true },
      { id: 'rt_3', shopId: 'shop_1', name: 'Suite', baseRate: 5500, enabled: true },
      { id: 'rt_4', shopId: 'shop_1', name: 'Deluxe', baseRate: 7500, enabled: true }
    ];
  }

  getRoomTypes(shopId) {
    return this.getData('roomTypes').filter(rt => rt.shopId === shopId);
  }

  getRoomType(id) {
    return this.getData('roomTypes').find(rt => rt.id === id);
  }

  createRoomType(roomType) {
    const roomTypes = this.getData('roomTypes');
    roomType.id = 'rt_' + Date.now();
    roomTypes.push(roomType);
    this.setData('roomTypes', roomTypes);
    return roomType;
  }

  updateRoomType(id, updates) {
    const roomTypes = this.getData('roomTypes');
    const rt = roomTypes.find(r => r.id === id);
    if (rt) Object.assign(rt, updates);
    this.setData('roomTypes', roomTypes);
    return rt;
  }

  // --- Rooms ---
  getDefaultRooms() {
    const rooms = [];
    const roomNumbers = ['101', '102', '103', '104', '201', '202', '203', '204', '301', '302'];
    const types = ['rt_1', 'rt_2', 'rt_3', 'rt_4'];
    
    roomNumbers.forEach((num, idx) => {
      rooms.push({
        id: 'room_' + num,
        shopId: 'shop_1',
        roomNumber: num,
        type: types[idx % types.length],
        rate: 0, // 0 means use type rate
        status: idx < 7 ? 'Available' : 'Occupied',
        createdAt: new Date().toISOString()
      });
    });
    return rooms;
  }

  getRooms(shopId) {
    return this.getData('rooms').filter(r => r.shopId === shopId);
  }

  getRoom(id) {
    return this.getData('rooms').find(r => r.id === id);
  }

  getRoomByNumber(shopId, roomNumber) {
    return this.getData('rooms').find(r => r.shopId === shopId && r.roomNumber === roomNumber);
  }

  createRoom(room) {
    const rooms = this.getData('rooms');
    room.id = 'room_' + room.roomNumber;
    room.createdAt = new Date().toISOString();
    rooms.push(room);
    this.setData('rooms', rooms);
    return room;
  }

  updateRoom(id, updates) {
    const rooms = this.getData('rooms');
    const room = rooms.find(r => r.id === id);
    if (room) Object.assign(room, updates);
    this.setData('rooms', rooms);
    return room;
  }

  // --- Guests ---
  getDefaultGuests() {
    return [
      {
        id: 'guest_1',
        shopId: 'shop_1',
        name: 'John Doe',
        phone: '+254 712 123 456',
        idType: 'Passport',
        idNumber: 'A12345678',
        email: 'john@example.com',
        createdAt: new Date().toISOString()
      },
      {
        id: 'guest_2',
        shopId: 'shop_1',
        name: 'Jane Smith',
        phone: '+254 712 234 567',
        idType: 'ID Card',
        idNumber: '12345678',
        email: 'jane@example.com',
        createdAt: new Date().toISOString()
      }
    ];
  }

  getGuests(shopId) {
    return this.getData('guests').filter(g => g.shopId === shopId);
  }

  getGuest(id) {
    return this.getData('guests').find(g => g.id === id);
  }

  createGuest(guest) {
    const guests = this.getData('guests');
    guest.id = 'guest_' + Date.now();
    guest.createdAt = new Date().toISOString();
    guests.push(guest);
    this.setData('guests', guests);
    return guest;
  }

  updateGuest(id, updates) {
    const guests = this.getData('guests');
    const guest = guests.find(g => g.id === id);
    if (guest) Object.assign(guest, updates);
    this.setData('guests', guests);
    return guest;
  }

  // --- Stays (Check-ins/Checkouts) ---
  getDefaultStays() {
    return [
      {
        id: 'stay_1',
        shopId: 'shop_1',
        guestId: 'guest_1',
        roomId: 'room_201',
        checkInTime: new Date(Date.now() - 24*60*60*1000).toISOString(),
        checkOutTime: null,
        nights: 0,
        ratePerNight: 3500,
        subtotal: 3500,
        vat: 560,
        total: 4060,
        paid: 0,
        balance: 4060,
        paymentMethod: null,
        status: 'Active',
        createdAt: new Date(Date.now() - 24*60*60*1000).toISOString()
      }
    ];
  }

  getStays(shopId) {
    return this.getData('stays').filter(s => s.shopId === shopId);
  }

  getActiveStays(shopId) {
    return this.getStays(shopId).filter(s => s.status === 'Active');
  }

  getStay(id) {
    return this.getData('stays').find(s => s.id === id);
  }

  createStay(stay) {
    const stays = this.getData('stays');
    stay.id = 'stay_' + Date.now();
    stay.createdAt = new Date().toISOString();
    stay.status = 'Active';
    stays.push(stay);
    this.setData('stays', stays);
    return stay;
  }

  updateStay(id, updates) {
    const stays = this.getData('stays');
    const stay = stays.find(s => s.id === id);
    if (stay) Object.assign(stay, updates);
    this.setData('stays', stays);
    return stay;
  }

  // --- Menu Categories ---
  getDefaultMenuCategories() {
    return [
      { id: 'cat_1', shopId: 'shop_1', name: 'Appetizers', priority: 1, enabled: true },
      { id: 'cat_2', shopId: 'shop_1', name: 'Main Courses', priority: 2, enabled: true },
      { id: 'cat_3', shopId: 'shop_1', name: 'Seafood', priority: 3, enabled: true },
      { id: 'cat_4', shopId: 'shop_1', name: 'Drinks', priority: 4, enabled: true },
      { id: 'cat_5', shopId: 'shop_1', name: 'Desserts', priority: 5, enabled: true }
    ];
  }

  getMenuCategories(shopId) {
    return this.getData('menuCategories').filter(c => c.shopId === shopId).sort((a, b) => a.priority - b.priority);
  }

  getMenuCategory(id) {
    return this.getData('menuCategories').find(c => c.id === id);
  }

  createMenuCategory(category) {
    const categories = this.getData('menuCategories');
    category.id = 'cat_' + Date.now();
    categories.push(category);
    this.setData('menuCategories', categories);
    return category;
  }

  updateMenuCategory(id, updates) {
    const categories = this.getData('menuCategories');
    const cat = categories.find(c => c.id === id);
    if (cat) Object.assign(cat, updates);
    this.setData('menuCategories', categories);
    return cat;
  }

  // --- Menu Items ---
  getDefaultMenuItems() {
    return [
      // Appetizers
      { id: 'item_1', shopId: 'shop_1', categoryId: 'cat_1', name: 'Samosas (4 pieces)', price: 450, available: true },
      { id: 'item_2', shopId: 'shop_1', categoryId: 'cat_1', name: 'Spring Rolls', price: 500, available: true },
      { id: 'item_3', shopId: 'shop_1', categoryId: 'cat_1', name: 'Prawn Crisps', price: 650, available: true },
      // Main Courses
      { id: 'item_4', shopId: 'shop_1', categoryId: 'cat_2', name: 'Chicken Biryani', price: 1200, available: true },
      { id: 'item_5', shopId: 'shop_1', categoryId: 'cat_2', name: 'Beef Stew with Rice', price: 1400, available: true },
      { id: 'item_6', shopId: 'shop_1', categoryId: 'cat_2', name: 'Vegetable Curry', price: 800, available: true },
      { id: 'item_7', shopId: 'shop_1', categoryId: 'cat_2', name: 'Beef Shawarma', price: 900, available: true },
      // Seafood
      { id: 'item_8', shopId: 'shop_1', categoryId: 'cat_3', name: 'Grilled Fish', price: 1500, available: true },
      { id: 'item_9', shopId: 'shop_1', categoryId: 'cat_3', name: 'Prawn Biryani', price: 1800, available: true },
      { id: 'item_10', shopId: 'shop_1', categoryId: 'cat_3', name: 'Calamari Fry', price: 1200, available: true },
      // Drinks
      { id: 'item_11', shopId: 'shop_1', categoryId: 'cat_4', name: 'Fresh Juice', price: 300, available: true },
      { id: 'item_12', shopId: 'shop_1', categoryId: 'cat_4', name: 'Soft Drink', price: 200, available: true },
      { id: 'item_13', shopId: 'shop_1', categoryId: 'cat_4', name: 'Coffee', price: 250, available: true },
      { id: 'item_14', shopId: 'shop_1', categoryId: 'cat_4', name: 'Bottled Water', price: 100, available: true },
      // Desserts
      { id: 'item_15', shopId: 'shop_1', categoryId: 'cat_5', name: 'Chocolate Cake', price: 400, available: true },
      { id: 'item_16', shopId: 'shop_1', categoryId: 'cat_5', name: 'Fruit Salad', price: 350, available: true },
      { id: 'item_17', shopId: 'shop_1', categoryId: 'cat_5', name: 'Ice Cream', price: 300, available: true }
    ];
  }

  getMenuItems(shopId, categoryId = null) {
    let items = this.getData('menuItems').filter(i => i.shopId === shopId);
    if (categoryId) {
      items = items.filter(i => i.categoryId === categoryId);
    }
    return items;
  }

  getMenuItem(id) {
    return this.getData('menuItems').find(i => i.id === id);
  }

  createMenuItem(item) {
    const items = this.getData('menuItems');
    item.id = 'item_' + Date.now();
    items.push(item);
    this.setData('menuItems', items);
    return item;
  }

  updateMenuItem(id, updates) {
    const items = this.getData('menuItems');
    const item = items.find(i => i.id === id);
    if (item) Object.assign(item, updates);
    this.setData('menuItems', items);
    return item;
  }

  // --- Orders ---
  getOrders(shopId, dateFrom = null, dateTo = null) {
    let orders = this.getData('orders').filter(o => o.shopId === shopId);
    if (dateFrom && dateTo) {
      orders = orders.filter(o => {
        const date = new Date(o.createdAt);
        return date >= dateFrom && date <= dateTo;
      });
    }
    return orders;
  }

  getOrder(id) {
    return this.getData('orders').find(o => o.id === id);
  }

  createOrder(order) {
    const orders = this.getData('orders');
    order.id = 'order_' + Date.now();
    order.orderNumber = this.getNextSequence('orderNumber');
    order.createdAt = new Date().toISOString();
    order.status = 'Completed';
    orders.push(order);
    this.setData('orders', orders);
    return order;
  }

  updateOrder(id, updates) {
    const orders = this.getData('orders');
    const order = orders.find(o => o.id === id);
    if (order) Object.assign(order, updates);
    this.setData('orders', orders);
    return order;
  }

  // --- Payments ---
  getPayments(shopId, dateFrom = null, dateTo = null) {
    let payments = this.getData('payments').filter(p => p.shopId === shopId);
    if (dateFrom && dateTo) {
      payments = payments.filter(p => {
        const date = new Date(p.createdAt);
        return date >= dateFrom && date <= dateTo;
      });
    }
    return payments;
  }

  getPayment(id) {
    return this.getData('payments').find(p => p.id === id);
  }

  createPayment(payment) {
    const payments = this.getData('payments');
    payment.id = 'payment_' + Date.now();
    payment.receiptNumber = this.getNextSequence('receiptNumber');
    payment.createdAt = new Date().toISOString();
    payments.push(payment);
    this.setData('payments', payments);
    return payment;
  }

  // --- Users ---
  getDefaultUsers() {
    return [
      {
        id: 'user_1',
        shopId: 'shop_1',
        name: 'Admin User',
        role: 'ADMIN',
        pin: '1234',
        enabled: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_2',
        shopId: 'shop_1',
        name: 'Motel Cashier',
        role: 'MOTEL_CASHIER',
        pin: '2345',
        enabled: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_3',
        shopId: 'shop_1',
        name: 'Restaurant Cashier',
        role: 'RESTAURANT_CASHIER',
        pin: '3456',
        enabled: true,
        createdAt: new Date().toISOString()
      },
      {
        id: 'user_superadmin',
        shopId: null,
        name: 'Super Admin',
        role: 'SUPER_ADMIN',
        pin: '0000',
        enabled: true,
        createdAt: new Date().toISOString()
      }
    ];
  }

  getUsers(shopId = null) {
    let users = this.getData('users');
    if (shopId) {
      users = users.filter(u => u.shopId === shopId);
    }
    return users;
  }

  getUser(id) {
    return this.getData('users').find(u => u.id === id);
  }

  getUserByRole(shopId, role) {
    return this.getUsers(shopId).find(u => u.role === role);
  }

  createUser(user) {
    const users = this.getData('users');
    user.id = 'user_' + Date.now();
    user.createdAt = new Date().toISOString();
    users.push(user);
    this.setData('users', users);
    return user;
  }

  updateUser(id, updates) {
    const users = this.getData('users');
    const user = users.find(u => u.id === id);
    if (user) Object.assign(user, updates);
    this.setData('users', users);
    return user;
  }

  // --- Reports ---
  getSalesReport(shopId, dateFrom, dateTo) {
    const payments = this.getPayments(shopId, dateFrom, dateTo);
    const orders = this.getOrders(shopId, dateFrom, dateTo);
    
    return {
      totalSales: payments.reduce((sum, p) => sum + p.amount, 0),
      orderCount: orders.length,
      paymentMethods: this.groupByPaymentMethod(payments),
      dailySales: this.groupByDate(payments)
    };
  }

  groupByPaymentMethod(payments) {
    const grouped = {};
    payments.forEach(p => {
      grouped[p.method] = (grouped[p.method] || 0) + p.amount;
    });
    return grouped;
  }

  groupByDate(items) {
    const grouped = {};
    items.forEach(item => {
      const date = new Date(item.createdAt).toDateString();
      grouped[date] = (grouped[date] || 0) + (item.amount || item.total);
    });
    return grouped;
  }
}

// Create global instance
const store = new Store();
