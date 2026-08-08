/* ============================================================
   College Library Management System - utils.js
   Reusable helpers: DOM, escaping, dates, IDs, toast, modal
   ============================================================ */

"use strict";

/* ---------- DOM helpers ---------- */
function $(selector, root) {
  return (root || document).querySelector(selector);
}

function $all(selector, root) {
  return Array.from((root || document).querySelectorAll(selector));
}

/* ---------- HTML escaping (prevent unsafe content) ---------- */
function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function inputValue(value) {
  return escapeHtml(value === null || value === undefined ? "" : value);
}

/* ---------- Date helpers ---------- */
/* Returns today as YYYY-MM-DD */
function todayStr() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

/* "2026-08-08" -> "08 Aug 2026" */
function formatDate(dateStr) {
  if (!dateStr) return "—";
  const date = new Date(dateStr + "T00:00:00");
  if (isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/* Add days to a YYYY-MM-DD date and return YYYY-MM-DD */
function addDaysStr(dateStr, days) {
  const date = new Date(dateStr + "T00:00:00");
  date.setDate(date.getDate() + days);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + m + "-" + d;
}

/* Difference (in whole days) between dueDateStr and today */
function daysFromToday(dateStr) {
  const today = new Date(todayStr() + "T00:00:00");
  const other = new Date(dateStr + "T00:00:00");
  return Math.round((other - today) / 86400000);
}

/* ---------- ID generation ---------- */
function getNextId(items) {
  return items.reduce(function (maxId, item) {
    return Math.max(maxId, Number(item.id) || 0);
  }, 0) + 1;
}

/* ---------- Issue status logic ---------- */
function getIssueStatus(issue) {
  if (issue.returnDate) return "Returned";
  if (issue.dueDate < todayStr()) return "Overdue";
  return "Issued";
}

function getStatusBadgeClass(status) {
  switch (status) {
    case "Available":  return "badge-available";
    case "Limited":    return "badge-limited";
    case "Unavailable": return "badge-unavailable";
    case "Issued":     return "badge-issued";
    case "Returned":   return "badge-returned";
    case "Overdue":    return "badge-overdue";
    default:           return "badge-neutral";
  }
}

/* ---------- Toast notifications ---------- */
function showToast(message, type) {
  type = type || "success";
  let container = $("#toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  var icons = { success: "✓", error: "✕", info: "ℹ" };
  var toast = document.createElement("div");
  toast.className = "toast toast-" + type;

  var icon = document.createElement("span");
  icon.className = "toast-icon";
  icon.textContent = icons[type] || "ℹ";

  var text = document.createElement("span");
  text.textContent = message;

  var closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "toast-close";
  closeBtn.setAttribute("aria-label", "Dismiss");
  closeBtn.textContent = "×";
  closeBtn.addEventListener("click", function () {
    toast.classList.remove("show");
    setTimeout(function () { toast.remove(); }, 300);
  });

  toast.appendChild(icon);
  toast.appendChild(text);
  toast.appendChild(closeBtn);
  container.appendChild(toast);

  requestAnimationFrame(function () { toast.classList.add("show"); });

  setTimeout(function () {
    toast.classList.remove("show");
    setTimeout(function () { toast.remove(); }, 300);
  }, 3200);
}

/* ---------- Modal ---------- */
function openModal(options) {
  options = options || {};

  var overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", options.title || "Dialog");

  var modal = document.createElement("div");
  modal.className = "modal" + (options.large ? " modal-lg" : "");

  var header = document.createElement("div");
  header.className = "modal-header";
  var title = document.createElement("h3");
  title.className = "modal-title";
  title.textContent = options.title || "";
  var closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "modal-close";
  closeBtn.setAttribute("aria-label", "Close dialog");
  closeBtn.innerHTML = "&times;";
  header.appendChild(title);
  header.appendChild(closeBtn);

  var body = document.createElement("div");
  body.className = "modal-body";
  body.innerHTML = options.body || "";

  var footer = null;
  if (options.footer !== false) {
    footer = document.createElement("div");
    footer.className = "modal-footer";
    modal.appendChild(footer);
  }

  modal.appendChild(header);
  modal.appendChild(body);
  if (footer) modal.appendChild(footer);
  overlay.appendChild(modal);

  document.body.appendChild(overlay);
  document.body.classList.add("modal-open");

  function close() {
    if (typeof options.onClose === "function") options.onClose();
    overlay.remove();
    document.body.classList.remove("modal-open");
    document.removeEventListener("keydown", onKey);
  }

  function onKey(e) {
    if (e.key === "Escape") close();
  }

  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) close();
  });
  document.addEventListener("keydown", onKey);

  return {
    close: close,
    overlay: overlay,
    modal: modal,
    bodyEl: body,
    footerEl: footer,
  };
}

/* ---------- Confirmation dialog ---------- */
function showConfirmDialog(message, onConfirm, options) {
  options = options || {};

  var dialog = openModal({
    title: options.title || "Confirm Action",
    body: '<p class="confirm-message">' + escapeHtml(message) + "</p>",
    onClose: options.onCancel,
  });

  var cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-secondary";
  cancelBtn.textContent = options.cancelText || "Cancel";

  var confirmBtn = document.createElement("button");
  confirmBtn.type = "button";
  confirmBtn.className = "btn " + (options.danger ? "btn-danger" : "btn-primary");
  confirmBtn.textContent = options.confirmText || "Confirm";

  cancelBtn.addEventListener("click", function () {
    if (typeof options.onCancel === "function") options.onCancel();
    dialog.close();
  });

  confirmBtn.addEventListener("click", function () {
    if (typeof onConfirm === "function") onConfirm();
    if (options.closeAfterConfirm !== false) dialog.close();
  });

  dialog.footerEl.appendChild(cancelBtn);
  dialog.footerEl.appendChild(confirmBtn);

  return dialog;
}

/* ---------- Form validation helpers ---------- */
function setFieldError(input, show, message, errorEl) {
  if (!input) return;
  input.classList.toggle("input-error", Boolean(show));
  if (errorEl) {
    errorEl.textContent = message || "";
    if (show) {
      errorEl.classList.add("form-error-shown");
    } else {
      errorEl.classList.remove("form-error-shown");
    }
  }
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value) {
  return /^\d{10}$/.test(value);
}

function isValidIsbn(value) {
  return /^\d{10}$/.test(value) || /^\d{13}$/.test(value);
}