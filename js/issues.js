/* ============================================================
   College Library Management System - issues.js
   Issue Book page + Return Book page
   ============================================================ */

"use strict";

const MAX_ACTIVE_BOOKS = 3;

/* ============================================================
   ISSUE BOOK PAGE
   ============================================================ */
function initIssue() {
  const studentSelect = $("#issueStudent");
  const bookSelect = $("#issueBook");
  const issueDateInput = $("#issueDate");
  const dueDateInput = $("#dueDate");

  populateStudentSelect(studentSelect);
  populateBookOptions(bookSelect);

  if (studentSelect) {
    studentSelect.addEventListener("change", function () {
      updateStudentActiveHint();
    });
  }

  if (issueDateInput) {
    issueDateInput.value = todayStr();
    issueDateInput.min = todayStr();
  }
  if (dueDateInput) {
    dueDateInput.value = addDaysStr(todayStr(), 14);
  }

  if (issueDateInput && dueDateInput) {
    issueDateInput.addEventListener("change", function () {
      dueDateInput.min = issueDateInput.value;
      if (dueDateInput.value && dueDateInput.value < issueDateInput.value) {
        dueDateInput.value = addDaysStr(issueDateInput.value, 14);
      }
    });
  }

  const form = $("#issueForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      performIssue();
    });
  }

  updateStudentActiveHint();
}

function populateStudentSelect(select) {
  if (!select) return;
  select.innerHTML = '<option value="">— Select a Student —</option>';
  getStudents().forEach(function (student) {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = student.studentId + " - " + student.name;
    select.appendChild(option);
  });
}

function populateBookOptions(select) {
  if (!select) return;
  select.innerHTML = '<option value="">— Select a Book —</option>';
  getBooks().forEach(function (book) {
    const available = getBookAvailability(book);
    if (available <= 0) return; // only books with available copies
    const option = document.createElement("option");
    option.value = book.id;
    option.textContent = book.title + " - " + available + " available";
    select.appendChild(option);
  });
}

function updateStudentActiveHint() {
  const select = $("#issueStudent");
  const hint = $("#studentActiveHint");
  if (!select || !hint) return;

  const studentId = Number(select.value);
  if (!studentId) {
    hint.textContent = "Select a student to see their active issues.";
    hint.className = "form-hint";
    return;
  }

  const activeCount = getActiveIssueCountForStudent(studentId);
  const student = getStudents().find(function (s) { return Number(s.id) === studentId; });

  if (activeCount >= MAX_ACTIVE_BOOKS) {
    hint.className = "form-hint";
    hint.style.color = "var(--danger)";
    hint.textContent = "This student has reached the maximum borrowing limit.";
  } else {
    hint.className = "form-hint";
    hint.style.color = "";
    hint.textContent = student.studentId + " currently has " + activeCount + " active book(s) out of " + MAX_ACTIVE_BOOKS + " allowed.";
  }
}

function performIssue() {
  const studentId = Number($("#issueStudent").value);
  const bookId = Number($("#issueBook").value);
  const issueDate = $("#issueDate").value;
  const dueDate = $("#dueDate").value;

  const errors = [];

  if (!studentId || !getStudents().some(function (s) { return Number(s.id) === studentId; })) {
    errors.push("Please select a valid student.");
  }
  if (!bookId || !getBooks().some(function (b) { return Number(b.id) === bookId; })) {
    errors.push("Please select a valid book.");
  }

  if (!issueDate) errors.push("Choose an issue date.");
  if (!dueDate) errors.push("Choose a due date.");
  if (issueDate && dueDate && dueDate < issueDate) {
    errors.push("Due date cannot be before the issue date.");
  }

  if (errors.length) {
    showToast(errors[0], "error");
    return;
  }

  const issues = getIssues();
  const book = getBooks().find(function (b) { return Number(b.id) === bookId; });

  const alreadyIssued = issues.some(function (issue) {
    return Number(issue.bookId) === bookId &&
      Number(issue.studentId) === studentId &&
      !issue.returnDate;
  });
  if (alreadyIssued) {
    showToast("This student already has this book issued.", "error");
    return;
  }

  const activeCount = getActiveIssueCountForStudent(studentId);
  if (activeCount >= MAX_ACTIVE_BOOKS) {
    showToast("This student has reached the maximum borrowing limit.", "error");
    return;
  }

  if (getBookAvailability(book) <= 0) {
    showToast("No available copies for this book.", "error");
    return;
  }

  const issue = {
    id: getNextId(issues),
    bookId: bookId,
    studentId: studentId,
    issueDate: issueDate,
    dueDate: dueDate,
    returnDate: null,
    status: "Issued",
  };

  issues.push(issue);
  saveIssues(issues);
  syncBookAvailability();

  showToast("Book issued successfully.");

  // Refresh page controls
  populateBookOptions($("#issueBook"));
  updateStudentActiveHint();
}

/* ============================================================
   RETURN BOOK PAGE
   ============================================================ */
let returnSearchTerm = "";

function initReturn() {
  const searchInput = $("#returnSearch");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      returnSearchTerm = searchInput.value.toLowerCase().trim();
      renderActiveIssues();
    });
  }

  const tableBody = $("#returnTableBody");
  if (tableBody) {
    tableBody.addEventListener("click", handleReturnClick);
  }

  renderIssuedSummary();
  renderActiveIssues();
}

function renderIssuedSummary() {
  const box = $("#returnSummary");
  if (!box) return;

  const active = getActiveIssues();
  const overdue = active.filter(function (issue) {
    return getIssueStatus(issue) === "Overdue";
  });

  box.innerHTML =
    "Showing <strong>" + active.length + "</strong> currently issued book(s). " +
    (overdue.length ? '<span class="text-muted">' + overdue.length + " overdue.</span>" : "");
}

function getActiveIssues() {
  return getIssues().filter(function (issue) {
    return !issue.returnDate;
  });
}

function renderActiveIssues() {
  const tbody = $("#returnTableBody");
  if (!tbody) return;

  const list = getActiveIssues();

  let filtered = list;
  if (returnSearchTerm) {
    filtered = list.filter(function (issue) {
      const student = getStudents().find(function (s) { return Number(s.id) === Number(issue.studentId); });
      const book = getBooks().find(function (b) { return Number(b.id) === Number(issue.bookId); });
      const studentText = (student ? student.name + " " + student.studentId : "").toLowerCase();
      const bookText = (book ? book.title : "").toLowerCase();
      return (studentText + " " + bookText).indexOf(returnSearchTerm) !== -1;
    });
  }

  filtered.sort(function (a, b) {
    return String(b.issueDate).localeCompare(String(a.issueDate));
  });

  tbody.innerHTML = "";
  toggleReturnEmptyState(filtered.length === 0);

  filtered.forEach(function (issue) {
    const student = getStudents().find(function (s) { return Number(s.id) === Number(issue.studentId); });
    const book = getBooks().find(function (b) { return Number(b.id) === Number(issue.bookId); });
    if (!student || !book) return;

    const status = getIssueStatus(issue);
    const statusClass = getStatusBadgeClass(status);
    const daysLeft = daysFromToday(issue.dueDate);

    let dayMeta = "";
    if (status === "Overdue") {
      dayMeta = '<div class="cell-sub">' + Math.abs(daysLeft) + " day(s) overdue</div>";
    } else if (daysLeft <= 3) {
      dayMeta = '<div class="cell-sub">Due in ' + daysLeft + ' day(s)</div>';
    }

    const tr = document.createElement("tr");
    tr.innerHTML =
      '<td><strong>' + escapeHtml(student.studentId) + "</strong></td>" +
      '<td><div class="cell-main">' + escapeHtml(student.name) + "</div></td>" +
      '<td><div class="cell-main">' + escapeHtml(book.title) + "</div></td>" +
      '<td>' + formatDate(issue.issueDate) + "</td>" +
      '<td>' + formatDate(issue.dueDate) + dayMeta + "</td>" +
      '<td><span class="badge ' + statusClass + '">' + status + "</span></td>" +
      '<td class="actions-cell">' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="return" data-id="' + issue.id + '" aria-label="Return ' + escapeHtml(book.title) + '">Return</button>' +
      "</td>";

    tbody.appendChild(tr);
  });
}

function toggleReturnEmptyState(empty) {
  const table = $("#returnTable");
  const emptyBox = $("#returnEmpty");
  if (table) table.classList.toggle("hidden", empty);
  if (emptyBox) emptyBox.classList.toggle("hidden", !empty);
}

function handleReturnClick(event) {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const issueId = Number(btn.dataset.id);
  const issue = getIssues().find(function (i) { return Number(i.id) === issueId; });
  if (!issue) return;

  showConfirmDialog(
    "Return this book? The available quantity of the book will be increased by 1.",
    function () {
      performReturn(issue);
    },
    {
      title: "Return Book",
      confirmText: "Yes, Return",
    }
  );
}

function performReturn(issue) {
  if (issue.returnDate) {
    showToast("This book has already been returned.", "error");
    return;
  }

  const issues = getIssues();
  const index = issues.findIndex(function (i) { return Number(i.id) === Number(issue.id); });
  if (index === -1) return;

  issues[index].returnDate = todayStr();
  issues[index].status = "Returned";
  saveIssues(issues);

  syncBookAvailability();

  showToast("Book returned successfully.");
  renderIssuedSummary();
  renderActiveIssues();
}