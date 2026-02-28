// Motel-Specific Operations: Check-in, Checkout, Rooms, Stays

class MotelService {
  // Check-in a guest
  static checkIn(shopId, guestId, roomId, checkInTime) {
    const room = store.getRoom(roomId);
    const guest = store.getGuest(guestId);
    const roomType = store.getRoomType(room.type);

    if (!room || !guest || !roomType) {
      return { success: false, message: 'Invalid room, guest, or room type' };
    }

    if (room.status !== 'Available') {
      return { success: false, message: 'Room is not available' };
    }

    const rate = room.rate || roomType.baseRate;
    const shop = store.getShop(shopId);

    // Create stay
    const stay = store.createStay({
      shopId,
      guestId,
      roomId,
      checkInTime,
      checkOutTime: null,
      nights: 0,
      ratePerNight: rate,
      subtotal: rate,
      vat: shop.vat ? Math.round(rate * (shop.vat / 100)) : 0,
      total: 0,
      paid: 0,
      balance: 0,
      paymentMethod: null,
      status: 'Active'
    });

    // Update room status
    store.updateRoom(roomId, { status: 'Occupied' });

    // Add to audit log
    store.addAuditLog('CHECKIN', {
      guestId,
      guestName: guest.name,
      roomNumber: room.roomNumber,
      stayId: stay.id
    }, auth.getCurrentUser()?.id);

    return { success: true, stay, room, guest };
  }

  // Check-out guest
  static checkOut(stayId, checkOutTime, paymentMethod, amount, forceAdmin = false) {
    const stay = store.getStay(stayId);
    if (!stay) {
      return { success: false, message: 'Stay not found' };
    }

    const room = store.getRoom(stay.roomId);
    const guest = store.getGuest(stay.guestId);

    // Calculate nights
    const nights = App.calculateNights(stay.checkInTime, checkOutTime);
    const subtotal = stay.ratePerNight * nights;
    const shop = store.getShop(stay.shopId);
    const vat = shop.vat ? Math.round(subtotal * (shop.vat / 100)) : 0;
    const total = subtotal + vat;
    const balance = total - amount;

    // Update stay
    store.updateStay(stayId, {
      checkOutTime,
      nights,
      subtotal,
      vat,
      total,
      paid: amount,
      balance,
      paymentMethod,
      status: 'Closed'
    });

    // Update room status to cleaning
    store.updateRoom(stay.roomId, { status: 'Cleaning' });

    // Create payment record
    const payment = store.createPayment({
      shopId: stay.shopId,
      type: 'MOTEL',
      referenceId: stayId,
      guestId: stay.guestId,
      guestName: guest.name,
      amount,
      method: paymentMethod,
      total,
      balance,
      userId: auth.getCurrentUser()?.id,
      userName: auth.getCurrentUser()?.name
    });

    store.addAuditLog('CHECKOUT', {
      guestId: stay.guestId,
      guestName: guest.name,
      roomNumber: room.roomNumber,
      nights,
      total,
      paid: amount,
      balance
    }, auth.getCurrentUser()?.id);

    return { 
      success: true, 
      stay: store.getStay(stayId), 
      payment,
      room, 
      guest 
    };
  }

  // Accept payment for a stay
  static acceptPayment(stayId, amount, method) {
    const stay = store.getStay(stayId);
    if (!stay) {
      return { success: false, message: 'Stay not found' };
    }

    const newPaid = stay.paid + amount;
    const newBalance = Math.max(0, stay.total - newPaid);

    store.updateStay(stayId, {
      paid: newPaid,
      balance: newBalance,
      paymentMethod: method,
      status: newBalance === 0 ? 'Paid' : 'PartiallyPaid'
    });

    const payment = store.createPayment({
      shopId: stay.shopId,
      type: 'MOTEL',
      referenceId: stayId,
      guestId: stay.guestId,
      guestName: store.getGuest(stay.guestId)?.name,
      amount,
      method,
      total: stay.total,
      balance: newBalance,
      userId: auth.getCurrentUser()?.id,
      userName: auth.getCurrentUser()?.name
    });

    store.addAuditLog('PAYMENT_ACCEPTED', {
      stayId,
      amount,
      method,
      newBalance
    }, auth.getCurrentUser()?.id);

    return { 
      success: true, 
      stay: store.getStay(stayId),
      payment
    };
  }

  // Force checkout (admin only)
  static forceCheckout(stayId, notes) {
    const stay = store.getStay(stayId);
    if (!stay) {
      return { success: false, message: 'Stay not found' };
    }

    store.updateStay(stayId, {
      checkOutTime: new Date().toISOString(),
      status: 'ForceClosed'
    });

    store.updateRoom(stay.roomId, { status: 'Cleaning' });

    store.addAuditLog('FORCE_CHECKOUT', {
      stayId,
      notes,
      guestId: stay.guestId
    }, auth.getCurrentUser()?.id);

    return { success: true, stay: store.getStay(stayId) };
  }

  // Get available rooms
  static getAvailableRooms(shopId) {
    return store.getRooms(shopId).filter(r => r.status === 'Available');
  }

  // Get occupied rooms
  static getOccupiedRooms(shopId) {
    return store.getRooms(shopId).filter(r => r.status === 'Occupied');
  }

  // Get room stats
  static getRoomStats(shopId) {
    const rooms = store.getRooms(shopId);
    const total = rooms.length;
    const available = rooms.filter(r => r.status === 'Available').length;
    const occupied = rooms.filter(r => r.status === 'Occupied').length;
    const cleaning = rooms.filter(r => r.status === 'Cleaning').length;
    const reserved = rooms.filter(r => r.status === 'Reserved').length;
    const maintenance = rooms.filter(r => r.status === 'Maintenance').length;

    return {
      total,
      available,
      occupied,
      cleaning,
      reserved,
      maintenance,
      occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0
    };
  }

  // Get today's check-ins
  static getTodayCheckIns(shopId) {
    const stays = store.getStays(shopId);
    const today = App.getToday();
    
    return stays.filter(s => {
      const checkInDate = new Date(s.checkInTime);
      checkInDate.setHours(0, 0, 0, 0);
      return checkInDate.getTime() === today.getTime();
    });
  }

  // Get today's check-outs
  static getTodayCheckOuts(shopId) {
    const stays = store.getActiveStays(shopId);
    const today = App.getToday();
    
    return stays.filter(s => {
      const expectedCheckOut = new Date(s.checkInTime);
      expectedCheckOut.setDate(expectedCheckOut.getDate() + s.nights);
      expectedCheckOut.setHours(0, 0, 0, 0);
      return expectedCheckOut.getTime() === today.getTime();
    });
  }

  // Get motel sales
  static getMotelSales(shopId, dateFrom, dateTo) {
    return store.getSalesReport(shopId, dateFrom, dateTo);
  }

  // Print motel receipt
  static generateReceiptHTML(payment, stay, guest, room, shop) {
    const roomType = store.getRoomType(store.getRoom(stay.roomId).type);
    
    return `
      <div class="receipt-container">
        <div class="receipt-header">
          <div class="receipt-business-name">${shop.name}</div>
          <div class="receipt-business-info">${shop.location}</div>
        </div>

        <div class="receipt-section">
          <div class="receipt-row">
            <span class="receipt-row-label">Receipt #:</span>
            <span class="receipt-row-value">${UI.formatReceiptNumber(payment.receiptNumber, 'MOT')}</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-row-label">Date:</span>
            <span class="receipt-row-value">${UI.formatDate(payment.createdAt, 'datetime')}</span>
          </div>
        </div>

        <div class="receipt-section">
          <div class="receipt-section-title">Guest Information</div>
          <div class="receipt-row">
            <span class="receipt-row-label">Guest Name:</span>
            <span class="receipt-row-value">${guest.name}</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-row-label">Room #:</span>
            <span class="receipt-row-value">${room.roomNumber}</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-row-label">Room Type:</span>
            <span class="receipt-row-value">${roomType?.name}</span>
          </div>
        </div>

        <div class="receipt-section">
          <div class="receipt-section-title">Stay Details</div>
          <div class="receipt-row">
            <span class="receipt-row-label">Check-in:</span>
            <span class="receipt-row-value">${UI.formatDate(stay.checkInTime)}</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-row-label">Check-out:</span>
            <span class="receipt-row-value">${UI.formatDate(stay.checkOutTime)}</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-row-label">Nights:</span>
            <span class="receipt-row-value">${stay.nights}</span>
          </div>
          <div class="receipt-row">
            <span class="receipt-row-label">Rate/Night:</span>
            <span class="receipt-row-value">${UI.formatCurrency(stay.ratePerNight, shop.currency)}</span>
          </div>
        </div>

        <div class="receipt-section">
          <div class="receipt-row">
            <span class="receipt-row-label">Subtotal:</span>
            <span class="receipt-row-value">${UI.formatCurrency(stay.subtotal, shop.currency)}</span>
          </div>
          ${stay.vat > 0 ? `
            <div class="receipt-row">
              <span class="receipt-row-label">VAT (${store.getShop(shop.id).vat}%):</span>
              <span class="receipt-row-value">${UI.formatCurrency(stay.vat, shop.currency)}</span>
            </div>
          ` : ''}
        </div>

        <div class="receipt-totals">
          <div class="receipt-total-row grand-total">
            <span>Total:</span>
            <span>${UI.formatCurrency(stay.total, shop.currency)}</span>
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
            Thank You!
          </div>
        </div>
      </div>
    `;
  }
}
