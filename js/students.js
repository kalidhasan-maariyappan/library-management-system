/* ============================================================
   College Library Management System - students.js
   Students page: list, search, sort, CRUD with validation
   ============================================================ */

"use strict";

/* ---------- Page state ---------- */
let studentSearchTerm = "";
let studentSortBy = "name";
let studentSortAsc = true;

const DEPARTMENT_LIST = [
  "Computer Science",
  "Electronics",
  "Electrical",
  "Mechanical",
  "Civil Engineering",
  "Mathematics",
  "Physics",
  "Chemistry",
  "General Sciences",
];

const YEAR_LIST = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

/* ---------- Initialisation ---------- */
function initStudents() {
  const addBtn = $("#addStudentBtn");
  if (addBtn) addBtn.addEventListener("click", openAddStudentModal);

  const searchInput = $("#studentSearch");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      studentSearchTerm = searchInput.value.toLowerCase().trim();
      renderStudentsTable();
    });
  }

  const sortSelect = $("#studentSort");
  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      studentSortBy = sortSelect.value;
      renderStudentsTable();
    });
  }

  const sortDirBtn = $("#studentSortDir");
  if (sortDirBtn) {
    sortDirBtn.addEventListener("click", function () {
      studentSortAsc = !studentSortAsc;
      updateStudentSortDirLabel();
      renderStudentsTable();
    });
  }

  const tableBody = $("#studentsTableBody");
  if (tableBody) {
    tableBody.addEventListener("click", handleStudentActionClick);
  }

  renderStudentsTable();
}

function updateStudentSortDirLabel() {
  const btn = $("#studentSortDir");
  if (btn) btn.textContent = studentSortAsc ? "↑ A–Z" : "↓ Z–A";
}

/* ---------- Search + sorting ---------- */
function filterAndSortStudents() {
  let list = getStudents();

  if (studentSearchTerm) {
    list = list.filter(function (student) {
      const haystack = [
        (student.name || "").toLowerCase(),
        (student.studentId || "").toLowerCase(),
        (student.department || "").toLowerCase(),
        (student.email || "").toLowerCase(),
        (student.phone || "").toLowerCase(),
      ].join(" ");
      return haystack.indexOf(studentSearchTerm) !== -1;
    });
  }

  const validKeys = { name: "name", studentId: "studentId", department: "department" };
  const key = validKeys[studentSortBy] || "name";

  list = list.slice().sort(function (a, b) {
    const va = String(a[key] || "").toLowerCase();
    const vb = String(b[key] || "").toLowerCase();
    if (va < vb) return studentSortAsc ? -1 : 1;
    if (va > vb) return studentSortAsc ? 1 : -1;
    return 0;
  });

  return list;
}

function renderStudentsTable() {
  const tbody = $("#studentsTableBody");
  if (!tbody) return;

  const list = filterAndSortStudents();
  tbody.innerHTML = "";
  toggleStudentsEmptyState(list.length === 0);

  list.forEach(function (student) {
    const activeIssues = getActiveIssueCountForStudent(student.id);

    const tr = document.createElement("tr");
    tr.innerHTML =
      '<td><strong>' + escapeHtml(student.studentId) + "</strong></td>" +
      '<td><div class="cell-main">' + escapeHtml(student.name) + "</div>" +
      (activeIssues > 0 ? '<div class="cell-sub">' + activeIssues + " active issue(s)</div>" : "") +
      "</td>" +
      '<td>' + escapeHtml(student.department) + "</td>" +
      '<td>' + escapeHtml(student.year) + "</td>" +
      '<td>' + escapeHtml(student.email) + "</td>" +
      '<td>' + escapeHtml(student.phone) + "</td>" +
      '<td class="actions-cell">' +
      '<button type="button" class="btn-icon" data-action="view" data-id="' + student.id + '" aria-label="View ' + escapeHtml(student.name) + '">View</button>' +
      '<button type="button" class="btn-icon" data-action="edit" data-id="' + student.id + '" aria-label="Edit ' + escapeHtml(student.name) + '">Edit</button>' +
      '<button type="button" class="btn-icon btn-delete" data-action="delete" data-id="' + student.id + '" aria-label="Delete ' + escapeHtml(student.name) + '">Delete</button>' +
      "</td>";

    tbody.appendChild(tr);
  });
}

function toggleStudentsEmptyState(empty) {
  const table = $("#studentsTable");
  const emptyBox = $("#studentsEmpty");
  if (table) table.classList.toggle("hidden", empty);
  if (emptyBox) emptyBox.classList.toggle("hidden", !empty);
}

/* ---------- Action buttons ---------- */
function handleStudentActionClick(event) {
  const btn = event.target.closest("button[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const student = getStudents().find(function (s) { return Number(s.id) === id; });
  if (!student) return;

  const action = btn.dataset.action;
  if (action === "view") openViewStudentModal(student);
  if (action === "edit") openEditStudentModal(student);
  if (action === "delete") deleteStudent(student);
}

/* ---------- Student form modal ---------- */
function studentFormHtml(student) {
  student = student || {};

  return (
    '<form id="studentForm" novalidate>' +
    '<div class="form-row">' +
    '<div class="form-group">' +
    '<label for="stId">Student ID <span class="req">*</span></label>' +
    '<input id="stId" type="text" maxlength="20" value="' + inputValue(student.studentId) + '" placeholder="e.g. CSE2026001" aria-describedby="stIdError">' +
    '<span class="form-error-msg" id="stIdError"></span>' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="stName">Full Name <span class="req">*</span></label>' +
    '<input id="stName" type="text" maxlength="80" value="' + inputValue(student.name) + '" aria-describedby="stNameError">' +
    '<span class="form-error-msg" id="stNameError"></span>' +
    "</div>" +
    "</div>" +
    '<div class="form-row">' +
    '<div class="form-group">' +
    '<label for="stDept">Department <span class="req">*</span></label>' +
    '<select id="stDept">' + departmentOptions(student.department) + "</select>" +
    "</div>" +
    '<div class="form-group">' +
    '<label for="stYear">Year <span class="req">*</span></label>' +
    '<select id="stYear">' + yearOptions(student.year) + "</select>" +
    "</div>" +
    "</div>" +
    '<div class="form-row">' +
    '<div class="form-group">' +
    '<label for="stEmail">Email <span class="req">*</span></label>' +
    '<input id="stEmail" type="email" maxlength="100" value="' + inputValue(student.email) + '" placeholder="student@example.com" aria-describedby="stEmailError">' +
    '<span class="form-error-msg" id="stEmailError"></span>' +
    "</div>" +
    '<div class="form-group">' +
    '<label for="stPhone">Phone <span class="req">*</span></label>' +
    '<input id="stPhone" type="tel" maxlength="10" value="' + inputValue(student.phone) + '" aria-describedby="stPhoneError">' +
    '<span class="form-error-msg" id="stPhoneError"></span>' +
    "</div>" +
    "</div>" +
    "</form>"
  );
}

function departmentOptions(selected) {
  return DEPARTMENT_LIST.map(function (d) {
    const sel = d === selected ? " selected" : "";
    return '<option value="' + escapeHtml(d) + '"' + sel + ">" + escapeHtml(d) + "</option>";
  }).join("");
}

function yearOptions(selected) {
  return YEAR_LIST.map(function (y) {
    const sel = y === selected ? " selected" : "";
    return '<option value="' + escapeHtml(y) + '"' + sel + ">" + escapeHtml(y) + "</option>";
  }).join("");
}

function openAddStudentModal() {
  const dialog = openModal({
    title: "Add New Student",
    body: studentFormHtml({}),
  });

  const formEl = dialog.modal.querySelector("#studentForm");

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-secondary";
  cancelBtn.textContent = "Cancel";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "btn btn-primary";
  saveBtn.textContent = "Add Student";

  function handleStudentSave() {
    const data = readStudentFormData();
    const validation = validateStudentForm(data, null);
    if (!validation.ok) {
      showStudentFormErrors(validation.errors);
      showToast(validation.message, "error");
      return;
    }
    addStudent(data);
    dialog.close();
    showToast("Student added successfully.");
    renderStudentsTable();
  }

  formEl.addEventListener("submit", function (e) {
    e.preventDefault();
    handleStudentSave();
  });

  cancelBtn.addEventListener("click", function () { dialog.close(); });
  saveBtn.addEventListener("click", handleStudentSave);
  dialog.footerEl.appendChild(cancelBtn);
  dialog.footerEl.appendChild(saveBtn);
}

function openEditStudentModal(student) {
  const dialog = openModal({
    title: 'Edit Student — "' + student.name + '"',
    body: studentFormHtml(student),
  });

  const formEl = dialog.modal.querySelector("#studentForm");

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "btn btn-secondary";
  cancelBtn.textContent = "Cancel";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "btn btn-primary";
  saveBtn.textContent = "Update Student";

  function handleStudentSave() {
    const data = readStudentFormData();
    const validation = validateStudentForm(data, student);
    if (!validation.ok) {
      showStudentFormErrors(validation.errors);
      showToast(validation.message, "error");
      return;
    }
    updateStudent(student.id, data);
    dialog.close();
    showToast("Student updated successfully.");
    renderStudentsTable();
  }

  formEl.addEventListener("submit", function (e) {
    e.preventDefault();
    handleStudentSave();
  });

  cancelBtn.addEventListener("click", function () { dialog.close(); });
  saveBtn.addEventListener("click", handleStudentSave);
  dialog.footerEl.appendChild(cancelBtn);
  dialog.footerEl.appendChild(saveBtn);
}

function openViewStudentModal(student) {
  const activeIssues = getActiveIssueCountForStudent(student.id);

  openModal({
    title: "Student Details",
    body:
      '<div class="detail-list">' +
      '<div class="detail-item"><div class="detail-label">Student ID</div><div class="detail-value">' + escapeHtml(student.studentId) + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Name</div><div class="detail-value">' + escapeHtml(student.name) + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Department</div><div class="detail-value">' + escapeHtml(student.department) + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Year</div><div class="detail-value">' + escapeHtml(student.year) + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Email</div><div class="detail-value">' + escapeHtml(student.email) + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Phone</div><div class="detail-value">' + escapeHtml(student.phone) + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Registered On</div><div class="detail-value">' + formatDate(student.createdAt) + "</div></div>" +
      '<div class="detail-item"><div class="detail-label">Active Books</div><div class="detail-value">' + escapeHtml(activeIssues) + " book(s) currently issued</div></div>" +
      "</div>",
    footer: false,
  });
}

/* ---------- Form helpers ---------- */
function readStudentFormData() {
  return {
    studentId: $("#stId").value.trim(),
    name: $("#stName").value.trim(),
    department: $("#stDept").value,
    year: $("#stYear").value,
    email: $("#stEmail").value.trim(),
    phone: $("#stPhone").value.trim(),
  };
}

function validateStudentForm(data, editingStudent) {
  const errors = {};

  if (!data.studentId) {
    errors.stId = "Student ID is required.";
  } else {
    const duplicate = getStudents().some(function (s) {
      return String(s.studentId).toLowerCase() === String(data.studentId).toLowerCase() &&
        (!editingStudent || Number(s.id) !== Number(editingStudent.id));
    });
    if (duplicate) errors.stId = "This Student ID already exists.";
  }

  if (!data.name) {
    errors.stName = "Full name is required.";
  }

  if (!data.email) {
    errors.stEmail = "Email is required.";
  } else if (!isValidEmail(data.email)) {
    errors.stEmail = "Enter a valid email address.";
  }

  if (!data.phone) {
    errors.stPhone = "Phone number is required.";
  } else if (!isValidPhone(data.phone)) {
    errors.stPhone = "Enter a 10-digit phone number.";
  }

  const ok = Object.keys(errors).length === 0;
  return {
    ok: ok,
    errors: errors,
    message: ok ? "" : Object.values(errors)[0],
  };
}

function showStudentFormErrors(errors) {
  [
    ["stId", "stIdError"],
    ["stName", "stNameError"],
    ["stEmail", "stEmailError"],
    ["stPhone", "stPhoneError"],
  ].forEach(function (pair) {
    setFieldError($("#" + pair[0]), Boolean(errors[pair[0]]), errors[pair[0]], $("#" + pair[1]));
  });
}

/* ---------- CRUD operations ---------- */
function addStudent(data) {
  const students = getStudents();
  const student = {
    id: getNextId(students),
    studentId: data.studentId,
    name: data.name,
    department: data.department,
    year: data.year,
    email: data.email,
    phone: data.phone,
    createdAt: todayStr(),
  };
  students.push(student);
  saveStudents(students);
}

function updateStudent(id, data) {
  const students = getStudents();
  const index = students.findIndex(function (s) { return Number(s.id) === Number(id); });
  if (index === -1) return;

  students[index] = Object.assign({}, students[index], {
    studentId: data.studentId,
    name: data.name,
    department: data.department,
    year: data.year,
    email: data.email,
    phone: data.phone,
  });
  saveStudents(students);
}

function deleteStudent(student) {
  const activeIssues = getActiveIssueCountForStudent(student.id);

  if (activeIssues > 0) {
    showToast("This student currently has issued books. Return the books before deleting the student.", "error");
    return;
  }

  showConfirmDialog(
    "Are you sure you want to delete this student? (" + student.name + ")",
    function () {
      const students = getStudents().filter(function (s) { return Number(s.id) !== Number(student.id); });
      saveStudents(students);
      showToast("Student deleted successfully.");
      renderStudentsTable();
    },
    {
      title: "Delete Student",
      confirmText: "Yes, Delete",
      danger: true,
    }
  );
}