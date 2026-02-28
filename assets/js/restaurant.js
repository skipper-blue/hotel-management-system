// Restaurant-Specific Operations: Orders, Menu, Payments

class RestaurantService {
  // Create order
  static createOrder(shopId, items, notes = '') {
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shop = store.getShop(shopId);
    const vat = shop.vat ? Math.round(subtotal * (shop.vat / 100)) : 0;
    const total = subtotal + vat;

    const order = store.createOrder({
      shopId,
      items: items.map(item => ({
        menuItemId: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity
      })),
      subtotal,
      vat,
      total,
      notes,
      status: 'Completed'
    });

    store.addAuditLog('ORDER_CREATED', {
      orderId: order.id,
      orderNumber: order.orderNumber,
      itemCount: items.length,
      total
    }, auth.getCurrentUser()?.id);

    return order;
  }

  // Accept order payment
  static acceptOrderPayment(orderId, method, amount) {
    const order = store.getOrder(orderId);
    if (!order) {
      return { success: false, message: 'Order not found' };
    }

    const payment = store.createPayment({
      shopId: order.shopId,
      type: 'RESTAURANT',
      referenceId: orderId,
      orderNumber: order.orderNumber,
      amount,
      method,
      total: order.total,
      balance: order.total - amount,
      userId: auth.getCurrentUser()?.id,
      userName: auth.getCurrentUser()?.name
    });

    store.updateOrder(orderId, {
      paid: amount,
      paymentMethod: method,
      status: amount >= order.total ? 'Paid' : 'PartiallyPaid'
    });

    store.addAuditLog('PAYMENT_ACCEPTED', {
      orderId,
      orderNumber: order.orderNumber,
      amount,
      method
    }, auth.getCurrentUser()?.id);

    return { success: true, order: store.getOrder(orderId), payment };
  }

  // Void order
  static voidOrder(orderId, reason) {
    const order = store.getOrder(orderId);
    if (!order) {
      return { success: false, message: 'Order not found' };
    }

    store.updateOrder(orderId, {
      status: 'Void',
      voidReason: reason
    });

    store.addAuditLog('ORDER_VOIDED', {
      orderId,
      orderNumber: order.orderNumber,
      reason,
      total: order.total
    }, auth.getCurrentUser()?.id);

    return { success: true, order: store.getOrder(orderId) };
  }

  // Refund payment
  static refundPayment(paymentId, reason) {
    const payment = store.getPayment(paymentId);
    if (!payment) {
      return { success: false, message: 'Payment not found' };
    }

    store.updateOrder(payment.referenceId, {
      status: 'Refunded'
    });

    store.addAuditLog('PAYMENT_REFUNDED', {
      paymentId,
      orderNumber: payment.orderNumber,
      amount: payment.amount,
      reason
    }, auth.getCurrentUser()?.id);

    return { success: true, payment };
  }

  // Get menu by category
  static getMenuByCategory(shopId) {
    const categories = store.getMenuCategories(shopId);
    const items = store.getMenuItems(shopId);

    return categories.map(cat => ({
      ...cat,
      items: items.filter(item => item.categoryId === cat.id && item.available)
    }));
  }

  // Get available menu items
  static getAvailableMenuItems(shopId) {
    return store.getMenuItems(shopId).filter(item => item.available);
  }

  // Get restaurant sales
  static getRestaurantSales(shopId, dateFrom, dateTo) {
    return store.getSalesReport(shopId, dateFrom, dateTo);
  }

  // Get today's orders
  static getTodayOrders(shopId) {
    const orders = store.getOrders(shopId);
    const today = App.getToday();
    
    return orders.filter(o => {
      const orderDate = new Date(o.createdAt);
      orderDate.setHours(0, 0, 0, 0);
      return orderDate.getTime() === today.getTime();
    });
  }

  // Get today's sales
  static getTodaySales(shopId) {
    const orders = this.getTodayOrders(shopId);
    return orders.reduce((sum, order) => sum + order.total, 0);
  }

  // Get today's order count
  static getTodayOrderCount(shopId) {
    return this.getTodayOrders(shopId).length;
  }

  // Get menu item statistics
  static getMenuStatistics(shopId) {
    const items = store.getMenuItems(shopId);
    const categories = store.getMenuCategories(shopId);

    return {
      totalItems: items.length,
      availableItems: items.filter(i => i.available).length,
      totalCategories: categories.length,
      itemsByCategory: categories.map(cat => ({
        categoryName: cat.name,
        itemCount: items.filter(i => i.categoryId === cat.id).length
      }))
    };
  }

  // Generate receipt
  static generateReceiptHTML(payment, order, shop) {
    return `
      <div class="receipt-container">
        <div class="receipt-header">
          <div class="receipt-business-name">${shop.name}</div>
          <div class="receipt-business-info">${shop.location}</div>
        </div>

        <div class="receipt-section">
          <div class="receipt-row">
            <span class="receipt-row-label">Receipt #:</span>
            <span class="receipt-row-value">${UI.formatReceiptNumber(payment.receiptNumber, 'RES')}</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-row-label">Order #:</span>
            <span class="receipt-row-value">${UI.formatReceiptNumber(order.orderNumber, 'ORD')}</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-row-label">Date & Time:</span>
            <span class="receipt-row-value">${UI.formatDate(payment.createdAt, 'datetime')}</span>
          </div>
        </div>

        <div class="receipt-section">
          <div class="receipt-section-title">Items</div>
          <div class="receipt-items">
            ${order.items.map(item => `
              <div class="receipt-item">
                <div class="receipt-item-name">${item.name}</div>
                <div class="receipt-item-qty">x${item.quantity}</div>
                <div class="receipt-item-price">${UI.formatCurrency(item.subtotal, shop.currency)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="receipt-section">
          <div class="receipt-row">
            <span class="receipt-row-label">Subtotal:</span>
            <span class="receipt-row-value">${UI.formatCurrency(order.subtotal, shop.currency)}</span>
          </div>
          ${order.vat > 0 ? `
            <div class="receipt-row">
              <span class="receipt-row-label">VAT (${store.getShop(shop.id).vat}%):</span>
              <span class="receipt-row-value">${UI.formatCurrency(order.vat, shop.currency)}</span>
            </div>
          ` : ''}
        </div>

        <div class="receipt-totals">
          <div class="receipt-total-row grand-total">
            <span>Total:</span>
            <span>${UI.formatCurrency(order.total, shop.currency)}</span>
          </div>
          <div class="receipt-total-row">
            <span>Paid:</span>
            <span>${UI.formatCurrency(payment.amount, shop.currency)}</span>
          </div>
          ${payment.balance > 0 ? `
            <div class="receipt-total-row">
              <span>Balance:</span>
              <span>${UI.formatCurrency(payment.balance, shop.currency)}</span>
            </div>
          ` : ''}
          <div class="receipt-total-row">
            <span>Method:</span>
            <span>${payment.method}</span>
          </div>
        </div>

        <div class="receipt-footer">
          <div class="receipt-timestamp">
            ${UI.formatDate(payment.createdAt, 'datetime')}
          </div>
          <div class="receipt-number">
            Cashier: ${payment.userName}
          </div>
          <div class="receipt-thank-you">
            Thank You!<br>
            ${order.notes ? 'Notes: ' + order.notes : ''}
          </div>
        </div>
      </div>
    `;
  }
}
