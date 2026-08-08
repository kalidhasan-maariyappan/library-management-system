/* ============================================================
   College Library Management System - dashboard.js
   Statistics cards + recently issued / recently added lists
   All numbers come from the stored JSON data (never hardcoded)
   ============================================================ */

"use strict";

const DASHBOARD_ICONS = {
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
  available: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>',
  issued: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>',
  overdue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>'
};

function initDashboard() {
  renderStatCards();
  renderRecentlyIssued();
  renderRecentlyAdded();
}

function getDashboardStats() {
  const books = getBooks();
  const students = getStudents();
  const issues = getIssues();
  const today = todayStr();

  let totalCopies = 0;
  let availableCopies = 0;
  books.forEach(function (book) {
    totalCopies += Number(book.quantity) || 0;
    availableCopies += getBookAvailability(book);
  });

  const issuedCopies = totalCopies - availableCopies;
  const overdueCount = issues.filter(function (issue) {
    return !issue.returnDate && issue.dueDate < today;
  }).length;

  return {
    totalBooks: books.length,
    totalCopies: totalCopies,
    availableCopies: availableCopies,
    issuedCopies: issuedCopies,
    totalStudents: students.length,
    overdue: overdueCount,
  };
}

function renderStatCards() {
  const container = $("#statGrid");
  if (!container) return;

  const stats = getDashboardStats();

  const cards = [
    { icon: "book", color: "stat-icon-blue", value: stats.totalBooks, label: "Total Books" },
    { icon: "copy", color: "stat-icon-blue", value: stats.totalCopies, label: "Total Book Copies" },
    { icon: "available", color: "stat-icon-green", value: stats.availableCopies, label: "Available Books" },
    { icon: "issued", color: "stat-icon-orange", value: stats.issuedCopies, label: "Issued Books" },
    { icon: "users", color: "stat-icon-blue", value: stats.totalStudents, label: "Total Students" },
    { icon: "overdue", color: "stat-icon-red", value: stats.overdue, label: "Overdue Books" },
  ];

  container.innerHTML = cards.map(function (card) {
    return (
      '<div class="stat-card">' +
      '<div class="stat-card-top">' +
      '<span class="stat-icon ' + card.color + '">' + DASHBOARD_ICONS[card.icon] + "</span>" +
      '<span class="stat-trend">Live</span>' +
      "</div>" +
      '<div class="stat-value">' + card.value + "</div>" +
      '<div class="stat-label">' + card.label + "</div>" +
      "</div>"
    );
  }).join("");
}

/* ---------- Recently issued books ---------- */
function renderRecentlyIssued() {
  const container = $("#recentIssues");
  if (!container) return;

  const issues = getIssues().slice().sort(function (a, b) {
    return String(b.issueDate).localeCompare(String(a.issueDate));
  }).slice(0, 5);

  if (issues.length === 0) {
    container.innerHTML =
      '<div class="empty-state"><p>No issues recorded yet.</p><small>Go to Issue Book to lend a book.</small></div>';
    return;
  }

  container.innerHTML = "";
  issues.forEach(function (issue) {
    const student = getStudents().find(function (s) { return Number(s.id) === Number(issue.studentId); });
    const book = getBooks().find(function (b) { return Number(b.id) === Number(issue.bookId); });
    if (!student || !book) return;

    const status = getIssueStatus(issue);
    const statusClass = getStatusBadgeClass(status);

    const item = document.createElement("div");
    item.className = "compact-item";
    item.innerHTML =
      '<div class="compact-avatar">' + escapeHtml(book.title.charAt(0).toUpperCase()) + "</div>" +
      '<div class="compact-main">' +
      '<div class="compact-title">' + escapeHtml(book.title) + "</div>" +
      '<div class="compact-sub">' + escapeHtml(student.name) + " · Issued " + formatDate(issue.issueDate) + " · Due " + formatDate(issue.dueDate) + "</div>" +
      "</div>" +
      '<span class="badge ' + statusClass + '">' + status + "</span>";

    container.appendChild(item);
  });
}

/* ---------- Recently added books ---------- */
function renderRecentlyAdded() {
  const container = $("#recentBooks");
  if (!container) return;

  const books = getBooks().slice().sort(function (a, b) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  }).slice(0, 5);

  if (books.length === 0) {
    container.innerHTML = '<div class="empty-state"><p>No books added yet.</p></div>';
    return;
  }

  container.innerHTML = "";
  books.forEach(function (book) {
    const available = getBookAvailability(book);

    const item = document.createElement("div");
    item.className = "compact-item";
    item.innerHTML =
      '<div class="compact-avatar">' + escapeHtml(book.title.charAt(0).toUpperCase()) + "</div>" +
      '<div class="compact-main">' +
      '<div class="compact-title">' + escapeHtml(book.title) + "</div>" +
      '<div class="compact-sub">' + escapeHtml(book.author) + " · " + escapeHtml(book.category) + "</div>" +
      "</div>" +
      '<span class="badge badge-neutral">' + available + " available</span>";

    container.appendChild(item);
  });
}