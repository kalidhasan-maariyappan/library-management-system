/* ============================================================
   College Library Management System - books.js
   Books Management page: list, search, filter, sort,
   Add / View / Edit / Delete with JSON + localStorage
   ============================================================ */

"use strict";

/* ---------- Page state ---------- */
let bookSearchTerm = "";
let bookCategoryFilter = "All";
let bookSortBy = "title";
let bookSortAsc = true;

const BOOK_CATEGORIES = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "English",
  "Electronics",
  "Mechanical",
  "Civil Engineering",
  "General",
];

/* ---------- Status calculation ---------- */
function getBookStatus(book) {
  const available = getBookAvailability(book);
  if (available > 2) return { text: "Available", class: "badge-available" };
  if (available >= 1) return { text: "Limited", class: "badge-limited" };
  return { text: "Unavailable", class: "badge-unavailable" };
}

/* ---------- Initialisation ---------- */
function initBooks() {
  const addBtn = $("#addBookBtn");
  if (addBtn) addBtn.addEventListener("click", openAddBookModal);

  const searchInput = $("#bookSearch");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      bookSearchTerm = searchInput.value.toLowerCase().trim();
      renderBooksTable();
    });
  }

  const categoryFilter = $("#bookCategoryFilter");
  if (categoryFilter) {
    categoryFilter.addEventListener("change", function () {
      bookCategoryFilter = categoryFilter.value;
      renderBooksTable();
    });
  }

  const sortSelect = $("#bookSort");
  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      bookSortBy = sortSelect.value;
      renderBooksTable();
    });
  }

  const sortDirBtn = $("#bookSortDir");
  if (sortDirBtn) {
    sortDirBtn.addEventListener("click", function () {
      bookSortAsc = !bookSortAsc;
      updateSortDirLabel();
      renderBooksTable();
    });
  }

  const tableBody = $("#booksTableBody");
  if (tableBody) {
    tableBody.addEventListener("click", handleTableActionClick);
  }

  populateCategoryFilter();
  renderBooksTable();
}

function updateSortDirLabel() {
  const btnId = $("#bookSortDir");
  if (btnId) btnId.textContent = bookSortAsc ? "↑ A–Z" : "↓ Z–A";
}

function populateCategoryFilter() {
  const select = $("#bookCategoryFilter");
  if (!select) return;
  select.innerHTML = '<option value="All">All Categories</option>';
  getBooks()
    .map(function (b) { return b.category; })
    .filter(function (value, index, self) { return self.indexOf(value) === index; })
    .sort()
    .forEach(function (category) {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      select.appendChild(option);
    });
}

/* ---------- Table rendering ---------- */
function filterAndSortBooks() {
  let list = getBooks();

  if (bookSearchTerm) {
    list = list.filter(function (book) {
      const haystack = [
        (book.title || "").toLowerCase(),
        (book.author || "").toLowerCase(),
        (book.isbn || "").toLowerCase(),
        (book.category || "").toLowerCase(),
      ].join(" ");
      return haystack.indexOf(bookSearchTerm) !== -1;
    });
  }

  if (bookCategoryFilter !== "All") {
    list = list.filter(function (book) {
      return book.category === bookCategoryFilter;
    });
  }

  list = list.slice().sort(function (a, b) {
    const key = bookSortBy;
    const va = String(a[key] || "").toLowerCase();
    const vb = String(b[key] || "").toLowerCase();
    if (va < vb) return bookSortAsc ? -1 : 1;
    if (va > vb) return bookSortAsc ? 1 : -1;
    return 0;
  });

  return list;
}

function renderBooksTable() {
  const tbody = $("#booksTableBody");
  if (!tbody) return;

  const list = filterAndSortBooks();
  tbody.innerHTML = "";
  toggleEmptyState(list.length === 0);

  list.forEach(function (book) {
    const status = getBookStatus(book);
    const available = getBookAvailability(book);

    const tr = document.createElement("tr");
    tr.innerHTML =
      '<td><div class="cell-main">' + escapeHtml(book.title) + "</div></td>" +
      '<td>' + escapeHtml(book.author) + "</td>" +
      '<td>' + escapeHtml(book.isbn) + "</td>" +
      '<td>' + escapeHtml(book.category) + "</td>" +
      '<td>' + escapeHtml(book.publisher || "—") + "</td>" +
      '<td>' + escapeHtml(book.publishedYear) + "</td>" +
      '<td>' + escapeHtml(book.quantity) + "</td>" +
      '<td><strong>' + escapeHtml(available) + "</strong></td>" +
      '<td>' + escapeHtml(book.shelfLocation || "—") + "</td>" +
      '<td><span class="badge ' + status.class + '">' + status.text + "</span></td>" +
      '<td class="actions-cell">' +
      '<button type="button" class="btn-icon" data-action="view" data-id="' + book.id + '" aria-label="View ' + escapeHtml(book.title) + '">View</button>' +
      '<button type="button" class="btn-icon" data-action="edit" data-id="' + book.id + '" aria-label="Edit ' + escapeHtml(book.title) + '">Edit</button>' +
      '<button type="button" class="btn-icon btn-delete" data-action="delete" data-id="' + book.id + '" aria-label="Delete ' + escapeHtml(book.title) + '">Delete</button>' +
      "</td>";

    tbody.appendChild(tr);
  });
}

function toggleEmptyState(empty) {
  const table = $("#booksTable");
  const emptyBox = $("#booksEmpty");
  if (table) table.classList.toggle("hidden", empty);
  if (emptyBox) emptyBox.classList.toggle("hidden", !empty);
}

/* ---------- Action buttons (event delegation) ---------- */
function handleTableActionClick(event) {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  const id = Number(btn.dataset.id);
  const book = getBooks().find(function (b) { return Number(b.id) === id; });
  if (!book) return;

  if (action === "view") openViewBookModal(book);
  if (action === "edit") openEditBookModal(book);
  if (action === "delete") deleteBook(book);
}

/* ---------- Add / Edit form modal ---------- */
function bookFormHtml(book) {
  book = book || {};
  const issuedCount = book.id ? getIssuedCountForBook(book.id) : 0;

  return (
    '<form id="bookForm" novalidate>' +
    '<div class="form-row">' +
    '<div class="form-group">' +
    '<label for="bkTitle">Book Title <span class="req">*</span></label>' +
    '<input id="bkTitle" type="text" maxlength="120" value="' + inputValue(book.title) + '" aria-describedby="bkTitleError">' +
    '<span class="form-error-msg" id="bkTitleError"></span>' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="bkAuthor">Author <span class="req">*</span></label>' +
    '<input id="bkAuthor" type="text" maxlength="100" value="' + inputValue(book.author) + '" aria-describedby="bkAuthorError">' +
    '<span class="form-error-msg" id="bkAuthorError"></span>' +
    "</div>" +
    "</div>" +
    '<div class="form-row">' +
    '<div class="form-group">' +
    '<label for="bkIsbn">ISBN <span class="req">*</span></label>' +
    '<input id="bkIsbn" type="text" maxlength="13" value="' + inputValue(book.isbn) + '" placeholder="10 or 13 digits" aria-describedby="bkIsbnError">' +
    '<span class="form-error-msg" id="bkIsbnError"></span>' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="bkCategory">Category <span class="req">*</span></label>' +
    '<select id="bkCategory" aria-describedby="bkCategoryError">' +
    categoryOptions(book.category) +
    "</select>" +
    "</div>" +
    "</div>" +
    '<div class="form-row">' +
    '<div class="form-group">' +
    '<label for="bkPublisher">Publisher</label>' +
    '<input id="bkPublisher" type="text" maxlength="100" value="' + inputValue(book.publisher) + '">' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="bkYear">Published Year <span class="req">*</span></label>' +
    '<input id="bkYear" type="number" min="1900" max="' + (new Date().getFullYear() + 1) + '" value="' + inputValue(book.publishedYear) + '" aria-describedby="bkYearError">' +
    '<span class="form-error-msg" id="bkYearError"></span>' +
    "</div>" +
    "</div>" +
    '<div class="form-row">' +
    '<div class="form-group">' +
    '<label for="bkQuantity">Total Copies <span class="req">*</span></label>' +
    '<input id="bkQuantity" type="number" min="1" value="' + inputValue(book.quantity || 1) + '" aria-describedby="bkQuantityError">' +
    '<span class="form-error-msg" id="bkQuantityError"></span>' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="bkShelf">Shelf Location</label>' +
    '<input id="bkShelf" type="text" maxlength="20" value="' + inputValue(book.shelfLocation) + '" placeholder="e.g. A-01">' +
    "</div>" +
    "</div>" +
    (book.id ? '<p class="form-hint">Currently issued copies: <strong>' + issuedCount + "</strong>. Total copies cannot be reduced below this number.</p>" : "") +
    "</form>");
}

function categoryOptions(selected) {
  return BOOK_CATEGORIES.map(function (c) {
    const sel = c === selected ? " selected" : "";
    return '<option value="' + escapeHtml(c) + '"' + sel + ">" + escapeHtml(c) + "</option>";
  }).join("");
}

function openAddBookModal() {
  const dialog = openModal({
    title: "Add New Book",
    body: bookFormHtml({}),
    large: true,
  });

  const formEl = dialog.modal.querySelector("#bookForm");

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-secondary";
  cancelBtn.textContent = "Cancel";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "btn btn-primary";
  saveBtn.textContent = "Add Book";

  function handleBookSave() {
    const data = readBookFormData();
    const validation = validateBookForm(data);
    if (!validation.ok) {
      showBookFormErrors(validation.errors);
      showToast(validation.message, "error");
      return;
    }
    addBook(data);
    dialog.close();
    showToast("Book added successfully.");
    renderBooksTable();
    populateCategoryFilter();
  }

  formEl.addEventListener("submit", function (e) {
    e.preventDefault();
    handleBookSave();
  });

  cancelBtn.addEventListener("click", function () { dialog.close(); });
  saveBtn.addEventListener("click", handleBookSave);
  dialog.footerEl.appendChild(cancelBtn);
  dialog.footerEl.appendChild(saveBtn);
}

function openEditBookModal(book) {
  const dialog = openModal({
    title: 'Edit Book — "' + book.title + '"',
    body: bookFormHtml(book),
    large: true,
  });

  const formEl = dialog.modal.querySelector("#bookForm");
  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-secondary";
  cancelBtn.textContent = "Cancel";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "btn btn-primary";
  saveBtn.textContent = "Update Book";

  function handleBookUpdate() {
    const data = readBookFormData();
    const validation = validateBookForm(data, book);
    if (!validation.ok) {
      showBookFormErrors(validation.errors);
      showToast(validation.message, "error");
      return;
    }
    updateBook(book.id, data);
    dialog.close();
    showToast("Book updated successfully.");
    renderBooksTable();
  }

  formEl.addEventListener("submit", function (e) {
    e.preventDefault();
    handleBookUpdate();
  });

  cancelBtn.addEventListener("click", function () { dialog.close(); });
  saveBtn.addEventListener("click", handleBookUpdate);
  dialog.footerEl.appendChild(cancelBtn);
  dialog.footerEl.appendChild(saveBtn);
}

function openViewBookModal(book) {
  const status = getBookStatus(book);
  const available = getBookAvailability(book);

  openModal({
    title: "Book Details",
    body:
      '<div class="detail-list">' +
      "<div class=\"detail-item\"><div class=\"detail-label\">Title</div><div class=\"detail-value\">" + escapeHtml(book.title) + "</div></div>" +
      "<div class=\"detail-item\"><div class=\"detail-label\">Author</div><div class=\"detail-value\">" + escapeHtml(book.author) + "</div></div>" +
      "<div class=\"detail-item\"><div class=\"detail-label\">ISBN</div><div class=\"detail-value\">" + escapeHtml(book.isbn) + "</div></div>" +
      "<div class=\"detail-item\"><div class=\"detail-label\">Category</div><div class=\"detail-value\">" + escapeHtml(book.category) + "</div></div>" +
      "<div class=\"detail-item\"><div class=\"detail-label\">Publisher</div><div class=\"detail-value\">" + escapeHtml(book.publisher || "—") + "</div></div>" +
      "<div class=\"detail-item\"><div class=\"detail-label\">Published Year</div><div class=\"detail-value\">" + escapeHtml(book.publishedYear) + "</div></div>" +
      "<div class=\"detail-item\"><div class=\"detail-label\">Shelf Location</div><div class=\"detail-value\">" + escapeHtml(book.shelfLocation || "—") + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Total Copies</div><div class="detail-value">' + escapeHtml(book.quantity) + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Available</div><div class="detail-value">' + escapeHtml(available) + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Status</div><div class="detail-value"><span class="badge ' + status.class + '">' + status.text + "</span></div></div>" +
      '<div class="detail-item"><div class="detail-label">Added On</div><div class="detail-value">' + formatDate(book.createdAt) + "</div></div>" +
      "</div>",
    footer: false,
  });
}

/* ---------- Reading + validating the form ---------- */
function readBookFormData() {
  return {
    title: $("#bkTitle").value.trim(),
    author: $("#bkAuthor").value.trim(),
    isbn: $("#bkIsbn").value.trim(),
    category: $("#bkCategory").value,
    publisher: $("#bkPublisher").value.trim(),
    publishedYear: $("#bkYear").value.trim(),
    quantity: $("#bkQuantity").value.trim(),
    shelfLocation: $("#bkShelf").value.trim(),
  };
}

function validateBookForm(data, editingBook) {
  const errors = {};

  if (!data.title) errors.bkTitle = "Book title is required.";
  if (!data.author) errors.bkAuthor = "Author is required.";

  if (!data.isbn) {
    errors.bkIsbn = "ISBN is required.";
  } else if (!isValidIsbn(data.isbn)) {
    errors.bkIsbn = "ISBN must be 10 or 13 digits.";
  } else {
    const duplicate = getBooks().some(function (b) {
      return String(b.isbn) === String(data.isbn) && (!editingBook || Number(b.id) !== Number(editingBook.id));
    });
    if (duplicate) errors.bkIsbn = "This ISBN already exists.";
  }

  if (!data.publishedYear) {
    errors.bkYear = "Published year is required.";
  } else if (Number(data.publishedYear) < 1900 || Number(data.publishedYear) > new Date().getFullYear() + 1) {
    errors.bkYear = "Enter a valid year.";
  }

  const qty = Number(data.quantity);
  if (!data.quantity || !Number.isInteger(qty)) {
    errors.bkQuantity = "Quantity must be a whole number.";
  } else if (qty < 1) {
    errors.bkQuantity = "Quantity cannot be negative or zero.";
  } else if (editingBook) {
    const issuedCount = getIssuedCountForBook(editingBook.id);
    if (qty < issuedCount) {
      errors.bkQuantity = "Cannot reduce below " + issuedCount + " issued copy/copies.";
    }
  }

  const ok = Object.keys(errors).length === 0;
  return {
    ok: ok,
    errors: errors,
    message: ok ? "" : (Object.values(errors)[0] || "Please fix the form errors."),
  };
}

function showBookFormErrors(errors) {
  [
    ["bkTitle", "bkTitleError"],
    ["bkAuthor", "bkAuthorError"],
    ["bkIsbn", "bkIsbnError"],
    ["bkYear", "bkYearError"],
    ["bkQuantity", "bkQuantityError"],
  ].forEach(function (pair) {
    setFieldError($("#" + pair[0]), Boolean(errors[pair[0]]), errors[pair[0]], $("#" + pair[1]));
  });
}

/* ---------- CRUD operations ---------- */
function addBook(data) {
  const books = getBooks();
  const book = {
    id: getNextId(books),
    title: data.title,
    author: data.author,
    isbn: data.isbn,
    category: data.category,
    publisher: data.publisher,
    publishedYear: Number(data.publishedYear),
    quantity: Number(data.quantity),
    availableQuantity: Number(data.quantity),
    shelfLocation: data.shelfLocation,
    status: "Available",
    createdAt: todayStr(),
  };
  books.push(book);
  saveBooks(books);
}

function updateBook(id, data) {
  const books = getBooks();
  const index = books.findIndex(function (b) { return Number(b.id) === Number(id); });
  if (index === -1) return;

  const issuedCount = getIssuedCountForBook(id);
  books[index] = Object.assign({}, books[index], {
    title: data.title,
    author: data.author,
    isbn: data.isbn,
    category: data.category,
    publisher: data.publisher,
    publishedYear: Number(data.publishedYear),
    quantity: Number(data.quantity),
    availableQuantity: Math.max(0, Number(data.quantity) - issuedCount),
    shelfLocation: data.shelfLocation,
  });
  saveBooks(books);
}

function deleteBook(book) {
  const issuedCount = getIssuedCountForBook(book.id);

  if (issuedCount > 0) {
    showToast("This book is currently issued to a student. Return it before deleting it.", "error");
    return;
  }

  showConfirmDialog(
    "Are you sure you want to delete this book? (" + book.title + ")",
    function () {
      const books = getBooks().filter(function (b) { return Number(b.id) !== Number(book.id); });
      saveBooks(books);
      showToast("Book deleted successfully.");
      renderBooksTable();
      populateCategoryFilter();
    },
    {
      title: "Delete Book",
      confirmText: "Yes, Delete",
      danger: true,
    }
  );
}