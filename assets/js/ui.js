// UI Utilities & Helpers

class UI {
  // Render sidebar based on role
  static renderSidebar() {
    const user = auth.getCurrentUser();
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar || !user) return;

    let html = `
      <div class="sidebar-header">
        <div class="user-avatar" style="width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; font-weight: bold;">
          ${user.name.charAt(0)}
        </div>
        <div>
          <div class="user-name">${user.name}</div>
          <div class="user-role">${this.formatRole(user.role)}</div>
        </div>
      </div>
      <nav class="sidebar-menu">
    `;

    const links = this.getSidebarLinks(user.role);
    links.forEach(link => {
      const isActive = window.location.pathname.includes(link.href.split('/').pop().split('.')[0]);
      html += `
        <a href="${link.href}" class="${isActive ? 'active' : ''}">
          <i class="bi ${link.icon}"></i>
          <span>${link.label}</span>
        </a>
      `;
    });

    html += `
      </nav>
      <div class="sidebar-footer">
        <button onclick="auth.logout()" class="w-full">
          <i class="bi bi-box-arrow-right"></i> Logout
        </button>
      </div>
    `;

    sidebar.innerHTML = html;
  }

  // Get sidebar links based on role
  static getSidebarLinks(role) {
    const links = {
      'SUPER_ADMIN': [
        { href: '/superadmin/dashboard.html', label: 'Dashboard', icon: 'bi-speedometer2' },
        { href: '/superadmin/shops.html', label: 'Motels', icon: 'bi-building' },
        { href: '/superadmin/users.html', label: 'Users', icon: 'bi-people' },
        { href: '/superadmin/reports.html', label: 'Reports', icon: 'bi-graph-up' },
        { href: '/superadmin/settings.html', label: 'Settings', icon: 'bi-gear' }
      ],
      'ADMIN': [
        { href: '/admin/dashboard.html', label: 'Dashboard', icon: 'bi-speedometer2' },
        { href: '/admin/rooms.html', label: 'Rooms', icon: 'bi-door-closed' },
        { href: '/admin/guests.html', label: 'Guests', icon: 'bi-person-badge' },
        { href: '/admin/stays.html', label: 'Stays', icon: 'bi-calendar-check' },
        { href: '/admin/menu.html', label: 'Menu', icon: 'bi-utensils' },
        { href: '/admin/users.html', label: 'Users', icon: 'bi-people' },
        { href: '/admin/reports.html', label: 'Reports', icon: 'bi-graph-up' },
        { href: '/admin/settings.html', label: 'Settings', icon: 'bi-gear' }
      ],
      'MOTEL_CASHIER': [
        { href: '/cashier-motel/dashboard.html', label: 'Dashboard', icon: 'bi-speedometer2' },
        { href: '/cashier-motel/checkin.html', label: 'Check In', icon: 'bi-box-arrow-in-right' },
        { href: '/cashier-motel/checkout.html', label: 'Check Out', icon: 'bi-box-arrow-right' },
        { href: '/cashier-motel/payments.html', label: 'Payments', icon: 'bi-cash-coin' }
      ],
      'RESTAURANT_CASHIER': [
        { href: '/cashier-restaurant/dashboard.html', label: 'Dashboard', icon: 'bi-speedometer2' },
        { href: '/cashier-restaurant/orders.html', label: 'Orders', icon: 'bi-list-check' },
        { href: '/cashier-restaurant/payments.html', label: 'Payments', icon: 'bi-cash-coin' }
      ]
    };
    return links[role] || [];
  }

  // Format role name
  static formatRole(role) {
    const names = {
      'SUPER_ADMIN': 'Super Admin',
      'ADMIN': 'Admin',
      'MOTEL_CASHIER': 'Motel Cashier',
      'RESTAURANT_CASHIER': 'Restaurant Cashier'
    };
    return names[role] || role;
  }

  // Initialize topbar user info
  static initializeTopbar() {
    const user = auth.getCurrentUser();
    const topbarUser = document.querySelector('.topbar-user-info');
    if (topbarUser && user) {
      topbarUser.innerHTML = `
        <div class="user-name">${user.name}</div>
        <div class="user-role">${this.formatRole(user.role)}</div>
      `;
    }

    // Add toggle button for cashiers to switch sections
    if (user && (user.role === 'MOTEL_CASHIER' || user.role === 'RESTAURANT_CASHIER')) {
      const left = document.querySelector('.topbar-left');
      if (left) {
        const btn = document.createElement('button');
        btn.className = 'btn btn-ghost btn-sm';
        btn.style.marginLeft = '1rem';
        if (user.role === 'MOTEL_CASHIER') {
          btn.textContent = 'Restaurant';
          btn.title = 'Switch to Restaurant POS';
          btn.addEventListener('click', () => {
            window.location.href = '/cashier-restaurant/dashboard.html';
          });
        } else {
          btn.textContent = 'Motel';
          btn.title = 'Switch to Motel POS';
          btn.addEventListener('click', () => {
            window.location.href = '/cashier-motel/dashboard.html';
          });
        }
        left.appendChild(btn);
      }
    }

    // Setup sidebar toggle
    const toggleBtn = document.querySelector('.topbar-menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.querySelector('.sidebar-overlay');

    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        overlay?.classList.toggle('active');
      });
    }

    if (overlay) {
      overlay.addEventListener('click', () => {
        sidebar?.classList.remove('open');
        overlay.classList.remove('active');
      });
    }
  }

  // Show alert message
  static showAlert(message, type = 'info') {
    const alertHtml = `
      <div class="alert alert-${type}" style="margin-bottom: var(--spacing-lg);">
        <div style="flex: 1;">${message}</div>
        <button class="alert-close" onclick="this.parentElement.remove()">
          <i class="bi bi-x"></i>
        </button>
      </div>
    `;

    const alertContainer = document.querySelector('.alerts-container') || document.querySelector('.page-wrapper');
    if (alertContainer) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = alertHtml;
      alertContainer.insertBefore(wrapper.firstElementChild, alertContainer.firstChild);

      setTimeout(() => {
        document.querySelector('.alert')?.remove();
      }, 5000);
    }
  }

  // Show modal
  static showModal(modalId, show = true) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.toggle('active', show);
    }
  }

  // Close modal on escape
  static setupModalClose(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        this.showModal(modalId, false);
      }
    });

    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.showModal(modalId, false));
    }

    // Close on outside click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.showModal(modalId, false);
      }
    });
  }

  // Format currency
  static formatCurrency(amount, currency = 'KES') {
    const symbols = {
      'KES': 'KSh ',
      'USD': '$',
      'EUR': '€',
      'GBP': '£'
    };
    
    return (symbols[currency] || currency + ' ') + parseFloat(amount).toLocaleString('en-KE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  // Format date
  static formatDate(date, format = 'short') {
    if (!date) return '';
    const d = new Date(date);
    
    if (format === 'short') {
      return d.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' });
    } else if (format === 'datetime') {
      return d.toLocaleString('en-KE', { 
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    }
    return d.toLocaleDateString('en-KE');
  }

  // Format time
  static formatTime(date) {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' });
  }

  // Render table from data
  static renderTable(containerId, data, columns, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let html = '<table class="table ' + (options.compact ? 'table-compact' : '') + '"><thead><tr>';
    
    columns.forEach(col => {
      html += `<th>${col.label}</th>`;
    });

    if (options.actions) {
      html += '<th style="text-align: center;">Actions</th>';
    }

    html += '</tr></thead><tbody>';

    if (data.length === 0) {
      html += `<tr><td colspan="${columns.length + (options.actions ? 1 : 0)}" style="text-align: center; padding: 2rem;">
        <div class="empty-state-icon">📭</div>
        <div class="empty-state-title">No data found</div>
      </td></tr>`;
    } else {
      data.forEach(row => {
        html += '<tr>';
        columns.forEach(col => {
          let value = row[col.field];
          if (col.render) {
            value = col.render(row);
          } else if (col.type === 'currency') {
            value = this.formatCurrency(value);
          } else if (col.type === 'date') {
            value = this.formatDate(value);
          } else if (col.type === 'badge') {
            const badgeClass = this.getBadgeClass(value);
            value = `<span class="badge ${badgeClass}">${value}</span>`;
          }
          html += `<td>${value || '-'}</td>`;
        });

        if (options.actions) {
          html += '<td style="text-align: center;"><div class="table-actions">';
          options.actions.forEach(action => {
            let actionHtml = `<button class="btn btn-xs btn-${action.style || 'ghost'}" 
              onclick="${action.onClick ? action.onClick + '(' + JSON.stringify(row.id) + ')' : ''}">
              <i class="bi ${action.icon}"></i>
            </button>`;
            html += actionHtml;
          });
          html += '</div></td>';
        }
        html += '</tr>';
      });
    }

    html += '</tbody></table>';
    container.innerHTML = html;
  }

  // Get badge class based on status
  static getBadgeClass(status) {
    const classes = {
      'Available': 'badge-success',
      'Occupied': 'badge-info',
      'Cleaning': 'badge-warning',
      'Reserved': 'badge-primary',
      'Maintenance': 'badge-danger',
      'Active': 'badge-success',
      'Completed': 'badge-success',
      'Pending': 'badge-warning',
      'Void': 'badge-danger'
    };
    return classes[status] || 'badge-gray';
  }

  // Print receipt
  static printReceipt(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const printWindow = window.open('', '', 'width=400,height=600');
    const styles = document.querySelectorAll('style, link[rel="stylesheet"]');
    
    let styleHtml = '';
    styles.forEach(style => {
      styleHtml += style.outerHTML;
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        ${styleHtml}
      </head>
      <body>
        ${element.innerHTML}
      </body>
      </html>
    `);
    
    printWindow.document.close();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }

  // Export to CSV
  static exportToCSV(data, filename = 'export.csv') {
    if (data.length === 0) {
      this.showAlert('No data to export', 'warning');
      return;
    }

    const headers = Object.keys(data[0]);
    let csv = headers.join(',') + '\n';

    data.forEach(row => {
      const values = headers.map(header => {
        let val = row[header];
        if (typeof val === 'string' && val.includes(',')) {
          val = '"' + val.replace(/"/g, '""') + '"';
        }
        return val;
      });
      csv += values.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  }

  // Setup form submit
  static setupFormSubmit(formId, onSubmit) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(form);
      const data = Object.fromEntries(formData);
      await onSubmit(data);
    });
  }

  // Load and cache template
  static renderTemplate(templateId, container) {
    const template = document.getElementById(templateId);
    if (!template || !container) return;
    
    const content = template.content.cloneNode(true);
    container.appendChild(content);
  }

  // Setup date range filter
  static setupDateRangeFilter(fromInputId, toInputId, onFilter) {
    const fromInput = document.getElementById(fromInputId);
    const toInput = document.getElementById(toInputId);

    if (!fromInput || !toInput) return;

    const handleChange = () => {
      const from = fromInput.value ? new Date(fromInput.value) : null;
      const to = toInput.value ? new Date(toInput.value) : null;
      if (onFilter) onFilter(from, to);
    };

    fromInput.addEventListener('change', handleChange);
    toInput.addEventListener('change', handleChange);
  }

  // Format receipt number with prefix
  static formatReceiptNumber(number, prefix = 'MOT') {
    return `${prefix}-${String(number).padStart(5, '0')}`;
  }

  // Setup responsive sidebar toggle on mobile
  static setupResponsiveSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const main = document.querySelector('.main-content');
    
    if (window.innerWidth <= 768) {
      if (sidebar) sidebar.classList.add('closed');
      if (main) main.classList.add('sidebar-collapsed');
    }

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        if (sidebar) sidebar.classList.remove('closed');
        if (main) main.classList.remove('sidebar-collapsed');
      }
    });
  }
}

// Initialize UI on page load
document.addEventListener('DOMContentLoaded', () => {
  UI.renderSidebar();
  UI.initializeTopbar();
  UI.setupResponsiveSidebar();
});
