/**
 * TrackOrder Pro - Application Logic
 */

const STORAGE_KEY = 'trackorder_orders_v1';

// Seed Data
const INITIAL_ORDERS = [
  {
    id: 'ord-1',
    ref: 'CMD-2024-001',
    customerName: 'Thomas Laurent',
    customerEmail: 'thomas.laurent@email.fr',
    date: '2025-05-10',
    amount: 249.99,
    status: 'livre',
    items: 'Écran 27" UltraHD 4K (x1), Câble DisplayPort',
    notes: 'Livré en main propre au bureau'
  },
  {
    id: 'ord-2',
    ref: 'CMD-2024-002',
    customerName: 'Camille Dubois',
    customerEmail: 'camille.d@outlook.com',
    date: '2025-05-11',
    amount: 89.50,
    status: 'expedie',
    items: 'Clavier mécanique sans fil (x1)',
    notes: 'Suivi Colissimo : 6A0293849182'
  },
  {
    id: 'ord-3',
    ref: 'CMD-2024-003',
    customerName: 'Alexandre Mercier',
    customerEmail: 'a.mercier@techcorp.io',
    date: '2025-05-12',
    amount: 1140.00,
    status: 'en_attente',
    items: 'Pack Bureautique x3 (Souris MX, Clavier, Hub USB-C)',
    notes: 'En attente de validation du virement bancaire'
  },
  {
    id: 'ord-4',
    ref: 'CMD-2024-004',
    customerName: 'Sarah Benali',
    customerEmail: 'sarah.benali@gmail.com',
    date: '2025-05-08',
    amount: 45.00,
    status: 'annule',
    items: 'Support ordinateur portable en aluminium',
    notes: 'Annulation demandée par la cliente avant expédition'
  },
  {
    id: 'ord-5',
    ref: 'CMD-2024-005',
    customerName: 'Nicolas Moreau',
    customerEmail: 'moreau.nicolas@free.fr',
    date: '2025-05-12',
    amount: 320.40,
    status: 'en_attente',
    items: 'Fauteuil ergonomique mesh noir',
    notes: 'Commande urgente'
  },
  {
    id: 'ord-6',
    ref: 'CMD-2024-006',
    customerName: 'Émilie Roussel',
    customerEmail: 'emilie.roussel@orange.fr',
    date: '2025-05-09',
    amount: 580.00,
    status: 'livre',
    items: 'Casque Audio Sans Fil Réduction Bruit (x2)',
    notes: 'Signature confirmée à la réception'
  },
  {
    id: 'ord-7',
    ref: 'CMD-2024-007',
    customerName: 'Julien Lefevre',
    customerEmail: 'j.lefevre@studio-art.fr',
    date: '2025-05-11',
    amount: 154.20,
    status: 'expedie',
    items: 'Tablette Graphique Medium + Stylet pro',
    notes: 'Livraison express TNT'
  }
];

// Status Configuration
const STATUS_CONFIG = {
  en_attente: {
    label: 'En attente',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
    dotClass: 'bg-amber-500',
    icon: '🕒'
  },
  expedie: {
    label: 'Expédié',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200/80',
    dotClass: 'bg-indigo-500',
    icon: '🚚'
  },
  livre: {
    label: 'Livré',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    dotClass: 'bg-emerald-500',
    icon: '✅'
  },
  annule: {
    label: 'Annulé',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200/80',
    dotClass: 'bg-rose-500',
    icon: '❌'
  }
};

// State
let orders = [];
let activeStatusFilter = 'all';
let searchQuery = '';
let activeSort = 'date-desc';
let orderToDeleteId = null;

// DOM Elements
const tableBody = document.getElementById('orders-table-body');
const emptyState = document.getElementById('empty-state');
const searchInput = document.getElementById('search-input');
const btnClearSearch = document.getElementById('btn-clear-search');
const sortSelect = document.getElementById('sort-select');
const displayCountInfo = document.getElementById('display-count-info');

// KPI DOM Elements
const kpiTotalCount = document.getElementById('kpi-total-count');
const kpiTotalRevenue = document.getElementById('kpi-total-revenue');
const kpiPendingCount = document.getElementById('kpi-pending-count');
const kpiPendingAmount = document.getElementById('kpi-pending-amount');
const kpiShippedCount = document.getElementById('kpi-shipped-count');
const kpiShippedAmount = document.getElementById('kpi-shipped-amount');
const kpiDeliveredCount = document.getElementById('kpi-delivered-count');
const kpiDeliveredAmount = document.getElementById('kpi-delivered-amount');
const kpiCancelledCount = document.getElementById('kpi-cancelled-count');
const kpiCancelledRate = document.getElementById('kpi-cancelled-rate');

// Tab Badges
const tabBadgeAll = document.getElementById('tab-badge-all');
const tabBadgeEnAttente = document.getElementById('tab-badge-en_attente');
const tabBadgeExpedie = document.getElementById('tab-badge-expedie');
const tabBadgeLivre = document.getElementById('tab-badge-livre');
const tabBadgeAnnule = document.getElementById('tab-badge-annule');

// Modals
const orderModal = document.getElementById('order-modal');
const modalContent = orderModal.querySelector('div');
const orderForm = document.getElementById('order-form');
const modalTitle = document.getElementById('modal-title');
const btnOpenModal = document.getElementById('btn-open-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancelModal = document.getElementById('btn-cancel-modal');

const deleteModal = document.getElementById('delete-modal');
const deleteModalContent = deleteModal.querySelector('div');
const btnCancelDelete = document.getElementById('btn-cancel-delete');
const btnConfirmDelete = document.getElementById('btn-confirm-delete');
const deleteOrderRef = document.getElementById('delete-order-ref');

// Form Inputs
const formOrderId = document.getElementById('form-order-id');
const formRef = document.getElementById('form-ref');
const formStatus = document.getElementById('form-status');
const formCustomerName = document.getElementById('form-customer-name');
const formCustomerEmail = document.getElementById('form-customer-email');
const formAmount = document.getElementById('form-amount');
const formDate = document.getElementById('form-date');
const formItems = document.getElementById('form-items');
const formNotes = document.getElementById('form-notes');

// Formatters
const currencyFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2
});

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric'
});

// Initialize App
function init() {
  loadOrders();
  setupEventListeners();
  updateUI();
}

// Load from LocalStorage or seed
function loadOrders() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      orders = JSON.parse(stored);
    } catch (e) {
      console.error('Erreur de lecture locale, utilisation des données démo', e);
      orders = [...INITIAL_ORDERS];
      saveOrders();
    }
  } else {
    orders = [...INITIAL_ORDERS];
    saveOrders();
  }
}

function saveOrders() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

// Setup Events
function setupEventListeners() {
  // Search
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    btnClearSearch.classList.toggle('hidden', searchQuery.length === 0);
    renderTable();
  });

  btnClearSearch.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    btnClearSearch.classList.add('hidden');
    renderTable();
  });

  // Sort
  sortSelect.addEventListener('change', (e) => {
    activeSort = e.target.value;
    renderTable();
  });

  // Status Tabs
  document.querySelectorAll('.status-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.status-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeStatusFilter = btn.getAttribute('data-status');
      renderTable();
    });
  });

  // Modal Open/Close
  btnOpenModal.addEventListener('click', () => openOrderModal());
  btnCloseModal.addEventListener('click', closeOrderModal);
  btnCancelModal.addEventListener('click', closeOrderModal);
  orderModal.addEventListener('click', (e) => {
    if (e.target === orderModal) closeOrderModal();
  });

  // Form Submit
  orderForm.addEventListener('submit', handleFormSubmit);

  // Delete Modal
  btnCancelDelete.addEventListener('click', closeDeleteModal);
  btnConfirmDelete.addEventListener('click', executeDeleteOrder);
  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
  });

  // Export CSV
  document.getElementById('btn-export-csv').addEventListener('click', exportToCSV);

  // Reset data
  document.getElementById('btn-reset-data').addEventListener('click', () => {
    if (confirm('Voulez-vous réinitialiser toutes les données avec la démo d\'origine ?')) {
      orders = [...INITIAL_ORDERS];
      saveOrders();
      updateUI();
      showToast('Données réinitialisées avec succès', 'info');
    }
  });

  // Empty state reset
  document.getElementById('btn-empty-reset').addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    btnClearSearch.classList.add('hidden');
    activeStatusFilter = 'all';
    document.querySelectorAll('.status-tab-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-status') === 'all');
    });
    renderTable();
  });
}

// Update KPIs and render
function updateUI() {
  updateKPIs();
  renderTable();
}

// Update KPI Dashboard
function updateKPIs() {
  const totalCount = orders.length;
  const totalRevenue = orders.reduce((sum, o) => o.status !== 'annule' ? sum + Number(o.amount) : sum, 0);

  const pending = orders.filter(o => o.status === 'en_attente');
  const pendingAmount = pending.reduce((sum, o) => sum + Number(o.amount), 0);

  const shipped = orders.filter(o => o.status === 'expedie');
  const shippedAmount = shipped.reduce((sum, o) => sum + Number(o.amount), 0);

  const delivered = orders.filter(o => o.status === 'livre');
  const deliveredAmount = delivered.reduce((sum, o) => sum + Number(o.amount), 0);

  const cancelled = orders.filter(o => o.status === 'annule');
  const cancelRate = totalCount > 0 ? Math.round((cancelled.length / totalCount) * 100) : 0;

  // Render numbers
  kpiTotalCount.textContent = totalCount;
  kpiTotalRevenue.textContent = currencyFormatter.format(totalRevenue);

  kpiPendingCount.textContent = pending.length;
  kpiPendingAmount.textContent = currencyFormatter.format(pendingAmount);

  kpiShippedCount.textContent = shipped.length;
  kpiShippedAmount.textContent = currencyFormatter.format(shippedAmount);

  kpiDeliveredCount.textContent = delivered.length;
  kpiDeliveredAmount.textContent = currencyFormatter.format(deliveredAmount);

  kpiCancelledCount.textContent = cancelled.length;
  kpiCancelledRate.textContent = `${cancelRate}% du volume`;

  // Render Tab counts
  tabBadgeAll.textContent = totalCount;
  tabBadgeEnAttente.textContent = pending.length;
  tabBadgeExpedie.textContent = shipped.length;
  tabBadgeLivre.textContent = delivered.length;
  tabBadgeAnnule.textContent = cancelled.length;
}

// Filter & Sort Logic
function getFilteredOrders() {
  return orders.filter(order => {
    // Status filter
    if (activeStatusFilter !== 'all' && order.status !== activeStatusFilter) {
      return false;
    }
    // Search query filter
    if (searchQuery) {
      const matchName = order.customerName.toLowerCase().includes(searchQuery);
      const matchRef = order.ref.toLowerCase().includes(searchQuery);
      const matchEmail = (order.customerEmail || '').toLowerCase().includes(searchQuery);
      const matchItems = (order.items || '').toLowerCase().includes(searchQuery);
      if (!matchName && !matchRef && !matchEmail && !matchItems) {
        return false;
      }
    }
    return true;
  }).sort((a, b) => {
    if (activeSort === 'date-desc') return new Date(b.date) - new Date(a.date);
    if (activeSort === 'date-asc') return new Date(a.date) - new Date(b.date);
    if (activeSort === 'amount-desc') return Number(b.amount) - Number(a.amount);
    if (activeSort === 'amount-asc') return Number(a.amount) - Number(b.amount);
    if (activeSort === 'name-asc') return a.customerName.localeCompare(b.customerName, 'fr');
    return 0;
  });
}

// Render Table Rows
function renderTable() {
  const filtered = getFilteredOrders();
  tableBody.innerHTML = '';

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    tableBody.classList.add('hidden');
    displayCountInfo.textContent = '0 commande affichée';
    return;
  }

  emptyState.classList.add('hidden');
  tableBody.classList.remove('hidden');
  displayCountInfo.textContent = `Affichage de ${filtered.length} commande(s) sur ${orders.length}`;

  filtered.forEach(order => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/70 transition-colors group';
    
    const statusConf = STATUS_CONFIG[order.status] || STATUS_CONFIG.en_attente;
    const formattedDate = dateFormatter.format(new Date(order.date));
    const formattedAmount = currencyFormatter.format(order.amount);

    tr.innerHTML = `
      <!-- Ref -->
      <td class="py-3.5 px-4 sm:px-6">
        <span class="font-mono font-bold text-xs text-brand-700 bg-brand-50 px-2 py-1 rounded border border-brand-100/80">
          ${escapeHtml(order.ref)}
        </span>
      </td>

      <!-- Client -->
      <td class="py-3.5 px-4 sm:px-6">
        <div class="font-semibold text-slate-900">${escapeHtml(order.customerName)}</div>
        <div class="text-xs text-slate-400 mt-0.5">${escapeHtml(order.customerEmail || 'Pas d\'email')}</div>
      </td>

      <!-- Date -->
      <td class="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
        ${formattedDate}
      </td>

      <!-- Items / Notes -->
      <td class="py-3.5 px-4 max-w-xs">
        <div class="text-xs font-medium text-slate-800 truncate" title="${escapeHtml(order.items)}">
          ${escapeHtml(order.items)}
        </div>
        ${order.notes ? `<div class="text-[11px] text-slate-400 truncate italic mt-0.5">💬 ${escapeHtml(order.notes)}</div>` : ''}
      </td>

      <!-- Montant -->
      <td class="py-3.5 px-4 text-right font-bold text-slate-900 whitespace-nowrap text-sm">
        ${formattedAmount}
      </td>

      <!-- Statut avec sélecteur rapide -->
      <td class="py-3.5 px-4 text-center whitespace-nowrap">
        <div class="relative inline-block">
          <select
            data-id="${order.id}"
            class="status-select appearance-none cursor-pointer text-xs font-semibold px-2.5 py-1.5 rounded-full border ${statusConf.badgeClass} focus:outline-hidden focus:ring-2 focus:ring-offset-1 focus:ring-brand-500 pr-6 transition-all"
          >
            <option value="en_attente" ${order.status === 'en_attente' ? 'selected' : ''}>🕒 En attente</option>
            <option value="expedie" ${order.status === 'expedie' ? 'selected' : ''}>🚚 Expédié</option>
            <option value="livre" ${order.status === 'livre' ? 'selected' : ''}>✅ Livré</option>
            <option value="annule" ${order.status === 'annule' ? 'selected' : ''}>❌ Annulé</option>
          </select>
          <div class="pointer-events-none absolute inset-y-0 right-1.5 flex items-center text-current opacity-70">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
      </td>

      <!-- Actions -->
      <td class="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap text-xs font-medium action-cell">
        <div class="flex items-center justify-end gap-1">
          <button
            title="Modifier la commande"
            class="btn-edit p-1.5 text-slate-500 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
            data-id="${order.id}"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
          </button>
          <button
            title="Supprimer la commande"
            class="btn-delete p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            data-id="${order.id}"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </td>
    `;

    tableBody.appendChild(tr);
  });

  // Wire up quick status changers
  tableBody.querySelectorAll('.status-select').forEach(select => {
    select.addEventListener('change', (e) => {
      const id = e.target.getAttribute('data-id');
      const newStatus = e.target.value;
      quickUpdateStatus(id, newStatus);
    });
  });

  // Wire up edit buttons
  tableBody.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      openOrderModal(id);
    });
  });

  // Wire up delete buttons
  tableBody.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      openDeleteModal(id);
    });
  });
}

// Quick status update right from table
function quickUpdateStatus(orderId, newStatus) {
  const orderIndex = orders.findIndex(o => o.id === orderId);
  if (orderIndex === -1) return;

  orders[orderIndex].status = newStatus;
  saveOrders();
  updateUI();
  showToast(`Statut de ${orders[orderIndex].ref} mis à jour : "${STATUS_CONFIG[newStatus].label}"`, 'success');
}

// Open Order Modal (Create or Edit)
function openOrderModal(orderId = null) {
  orderForm.reset();

  if (orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    modalTitle.textContent = `Modifier la commande ${order.ref}`;
    formOrderId.value = order.id;
    formRef.value = order.ref;
    formStatus.value = order.status;
    formCustomerName.value = order.customerName;
    formCustomerEmail.value = order.customerEmail || '';
    formAmount.value = order.amount;
    formDate.value = order.date;
    formItems.value = order.items;
    formNotes.value = order.notes || '';
  } else {
    modalTitle.textContent = 'Nouvelle Commande';
    formOrderId.value = '';
    // Auto generate realistic ref
    const nextNum = String(orders.length + 1).padStart(3, '0');
    formRef.value = `CMD-2024-${nextNum}`;
    formDate.value = new Date().toISOString().split('T')[0];
    formStatus.value = 'en_attente';
  }

  orderModal.classList.remove('hidden');
  setTimeout(() => {
    orderModal.classList.remove('opacity-0');
    modalContent.classList.remove('scale-95');
    modalContent.classList.add('scale-100');
  }, 10);
}

function closeOrderModal() {
  orderModal.classList.add('opacity-0');
  modalContent.classList.remove('scale-100');
  modalContent.classList.add('scale-95');
  setTimeout(() => {
    orderModal.classList.add('hidden');
  }, 200);
}

// Handle Form Submit
function handleFormSubmit(e) {
  e.preventDefault();

  const id = formOrderId.value;
  const ref = formRef.value.trim().toUpperCase();
  const status = formStatus.value;
  const customerName = formCustomerName.value.trim();
  const customerEmail = formCustomerEmail.value.trim();
  const amount = parseFloat(formAmount.value);
  const date = formDate.value;
  const items = formItems.value.trim();
  const notes = formNotes.value.trim();

  if (!ref || !customerName || isNaN(amount) || !date || !items) {
    showToast('Veuillez remplir tous les champs obligatoires (*)', 'error');
    return;
  }

  if (id) {
    // Editing
    const index = orders.findIndex(o => o.id === id);
    if (index !== -1) {
      orders[index] = {
        ...orders[index],
        ref,
        status,
        customerName,
        customerEmail,
        amount,
        date,
        items,
        notes
      };
      showToast('Commande mise à jour avec succès', 'success');
    }
  } else {
    // Creating
    const newOrder = {
      id: 'ord-' + Date.now(),
      ref,
      status,
      customerName,
      customerEmail,
      amount,
      date,
      items,
      notes
    };
    orders.unshift(newOrder);
    showToast('Nouvelle commande enregistrée !', 'success');
  }

  saveOrders();
  updateUI();
  closeOrderModal();
}

// Open Delete Modal
function openDeleteModal(orderId) {
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  orderToDeleteId = orderId;
  deleteOrderRef.textContent = order.ref;

  deleteModal.classList.remove('hidden');
  setTimeout(() => {
    deleteModal.classList.remove('opacity-0');
    deleteModalContent.classList.remove('scale-95');
    deleteModalContent.classList.add('scale-100');
  }, 10);
}

function closeDeleteModal() {
  deleteModal.classList.add('opacity-0');
  deleteModalContent.classList.remove('scale-100');
  deleteModalContent.classList.add('scale-95');
  setTimeout(() => {
    deleteModal.classList.add('hidden');
    orderToDeleteId = null;
  }, 200);
}

function executeDeleteOrder() {
  if (!orderToDeleteId) return;
  const index = orders.findIndex(o => o.id === orderToDeleteId);
  if (index !== -1) {
    const ref = orders[index].ref;
    orders.splice(index, 1);
    saveOrders();
    updateUI();
    showToast(`Commande ${ref} supprimée`, 'info');
  }
  closeDeleteModal();
}

// Export to CSV
function exportToCSV() {
  if (orders.length === 0) {
    showToast('Aucune commande à exporter', 'error');
    return;
  }

  const headers = ['Référence', 'Client', 'Email', 'Date', 'Statut', 'Montant TTC (€)', 'Articles', 'Notes'];
  const rows = orders.map(o => [
    `"${o.ref}"`,
    `"${o.customerName.replace(/"/g, '""')}"`,
    `"${(o.customerEmail || '').replace(/"/g, '""')}"`,
    `"${o.date}"`,
    `"${STATUS_CONFIG[o.status]?.label || o.status}"`,
    o.amount,
    `"${(o.items || '').replace(/"/g, '""')}"`,
    `"${(o.notes || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,﻿' 
    + [headers.join(';'), ...rows.map(e => e.join(';'))].join('\n');

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `commandes_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('Fichier CSV généré avec succès !', 'success');
}

// Toast Notification System
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');

  const bgTypes = {
    success: 'bg-emerald-600 text-white',
    error: 'bg-rose-600 text-white',
    info: 'bg-slate-800 text-white'
  };

  const icons = {
    success: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />',
    error: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />',
    info: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />'
  };

  toast.className = `pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold shadow-lg transition-all transform duration-300 opacity-0 translate-y-2 ${bgTypes[type] || bgTypes.info}`;
  toast.innerHTML = `
    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      ${icons[type] || icons.info}
    </svg>
    <span>${escapeHtml(message)}</span>
  `;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('opacity-0', 'translate-y-2');
    toast.classList.add('opacity-100', 'translate-y-0');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// Helper to prevent XSS
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Start app
document.addEventListener('DOMContentLoaded', init);
