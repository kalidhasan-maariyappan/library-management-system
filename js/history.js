/* ============================================================
   College Library Management System - history.js
   Complete Issue / Return History with filters and search
   ============================================================ */

"use strict";

let historyFilter = "All";
let historySearchTerm = "";

function initHistory() {
  const filterSelect = $("#historyFilter");
  if (filterSelect) {
    filterSelect.addEventListener("change", function () {
      historyFilter = filterSelect.value;
      renderHistoryTable();
    });
  }

  const searchInput = $("#historySearch");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      historySearchTerm = searchInput.value.toLowerCase().trim();
      renderHistoryTable();
    });
  }

  renderHistoryTable();
}

function isHistoryMatch(issue, student, book) {
  if (historySearchTerm) {
    const studentText = (student ? student.name + " " + student.studentId : "").toLowerCase();
    const bookText = (book ? book.title : "").toLowerCase();
    const haystack = (studentText + " " + bookText).toLowerCase();
    if (haystack.indexOf(historySearchTerm) === -1) return false;
  }

  if (historyFilter !== "All") {
    const status = getIssueStatus(issue);
    if (status !== historyFilter) return false;
  }

  return true;
}

function renderHistoryTable() {
  const tbody = $("#historyTableBody");
  if (!tbody) return;

  let list = getIssues().slice().sort(function (a, b) {
    // newest on top by issue date, then by id
    const byDate = String(b.issueDate).localeCompare(String(a.issueDate));
    if (byDate !== 0) return byDate;
    return Number(b.id) - Number(a.id);
  });

  const rows = [];
  list.forEach(function (issue) {
    const student = getStudents().find(function (s) { return Number(s.id) === Number(issue.studentId); });
    const book = getBooks().find(function (b) { return Number(b.id) === Number(issue.bookId); });
    if (!student || !book) return; // skip orphaned records safely
    if (!isHistoryMatch(issue, student, book)) return;

    rows.push({ issue: issue, student: student, book: book });
  });

  tbody.innerHTML = "";
  toggleHistoryEmptyState(rows.length === 0);

  rows.forEach(function (row) {
    const status = getIssueStatus(row.issue);
    const statusClass = getStatusBadgeClass(status);

    const tr = document.createElement("tr");
    tr.innerHTML =
      '<td><strong>' + escapeHtml("#TX-" + String(row.issue.id).padStart(3, "0")) + "</strong></td>" +
      '<td>' + escapeHtml(row.student.studentId) + "</td>" +
      '<td class="cell-main">' + escapeHtml(row.student.name) + "</td>" +
      '<td class="cell-main">' + escapeHtml(row.book.title) + "</td>" +
      '<td>' + formatDate(row.issue.issueDate) + "</td>" +
      '<td>' + formatDate(row.issue.dueDate) + "</td>" +
      '<td>' + formatDate(row.issue.returnDate || "") + "</td>" +
      '<td><span class="badge ' + statusClass + '">' + status + "</span></td>";

    tbody.appendChild(tr);
  });
}

function toggleHistoryEmptyState(empty) {
  const table = $("#historyTable");
  const emptyBox = $("#historyEmpty");
  if (table) table.classList.toggle("hidden", empty);
  if (emptyBox) emptyBox.classList.toggle("hidden", !empty);
}