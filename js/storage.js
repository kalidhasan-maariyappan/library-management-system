/* ============================================================
   College Library Management System - storage.js
   All data lives in browser localStorage as JSON strings.
   JSON.parse  -> convert stored string into JS objects
   JSON.stringify -> convert JS objects back into a string
   ============================================================ */

"use strict";

/* ---------- localStorage keys ---------- */
const KEYS = {
  books: "library_books",
  students: "library_students",
  issues: "library_issues",
};

/* ---------- Safe JSON parsing (recovers from corrupt data) ---------- */
function safeParseJSON(raw, fallback) {
  if (raw === null || raw === undefined || String(raw).trim() === "") {
    return fallback;
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (error) {
    console.warn("Stored data was invalid JSON. Using fallback instead.", error);
    return fallback;
  }
}

/* ---------- Books ---------- */
function getBooks() {
  return safeParseJSON(localStorage.getItem(KEYS.books), []);
}

function saveBooks(books) {
  localStorage.setItem(KEYS.books, JSON.stringify(books));
}

/* ---------- Students ---------- */
function getStudents() {
  return safeParseJSON(localStorage.getItem(KEYS.students), []);
}

function saveStudents(students) {
  localStorage.setItem(KEYS.students, JSON.stringify(students));
}

/* ---------- Issues (transactions) ---------- */
function getIssues() {
  return safeParseJSON(localStorage.getItem(KEYS.issues), []);
}

function saveIssues(issues) {
  localStorage.setItem(KEYS.issues, JSON.stringify(issues));
}

/* ---------- Loading the initial demo data from JSON files ---------- */
async function fetchJSON(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error("Could not load " + path + " (status " + response.status + ")");
  }
  return response.json();
}

/*
 * Each page can define window.DATA_PREFIX ("" for index.html,
 * "../" for pages/*.html). This makes the JSON files loadable
 * no matter where the project folder is hosted.
 */
function getDataPrefix() {
  if (typeof window.DATA_PREFIX === "string" && window.DATA_PREFIX !== "") {
    return window.DATA_PREFIX;
  }
  const path = window.location.pathname || "";
  return path.indexOf("/pages/") !== -1 ? "../" : "";
}

/*
 * If localStorage is empty this function loads the demo data from
 * data/books.json and data/students.json and stores it in localStorage.
 * On later visits the existing localStorage data is used instead.
 */
async function loadInitialData() {
  const prefix = getDataPrefix();

  if (!localStorage.getItem(KEYS.books)) {
    try {
      const books = await fetchJSON(prefix + "data/books.json");
      saveBooks(books);
    } catch (error) {
      console.warn("Could not load books demo data.", error);
      saveBooks([]);
    }
  }

  if (!localStorage.getItem(KEYS.students)) {
    try {
      const students = await fetchJSON(prefix + "data/students.json");
      saveStudents(students);
    } catch (error) {
      console.warn("Could not load students demo data.", error);
      saveStudents([]);
    }
  }

  if (!localStorage.getItem(KEYS.issues)) {
    saveIssues([]);
  }
}

/* ---------- Reset demo data ---------- */
function resetDemoData() {
  localStorage.removeItem(KEYS.books);
  localStorage.removeItem(KEYS.students);
  localStorage.removeItem(KEYS.issues);
}

/* ============================================================
   Shared data helpers (keep quantities consistent)
   ============================================================ */

/* Number of copies of a book that are currently OUT (not returned) */
function getIssuedCountForBook(bookId) {
  return getIssues().filter(function (issue) {
    return Number(issue.bookId) === Number(bookId) && !issue.returnDate;
  }).length;
}

/* Currently available copies of a book (never negative) */
function getBookAvailability(book) {
  const issued = getIssuedCountForBook(book.id);
  return Math.max(0, (Number(book.quantity) || 0) - issued);
}

/* Number of books currently held (not returned) by a student */
function getActiveIssueCountForStudent(studentId) {
  return getIssues().filter(function (issue) {
    return Number(issue.studentId) === Number(studentId) && !issue.returnDate;
  }).length;
}

/*
 * Recalculates and stores the availableQuantity field of every book
 * from its total quantity minus currently issued copies.
 * Called after every issue/return to keep JSON data consistent.
 */
function syncBookAvailability() {
  const books = getBooks();
  books.forEach(function (book) {
    const issued = getIssuedCountForBook(book.id);
    book.availableQuantity = Math.max(0, (Number(book.quantity) || 0) - issued);
  });
  saveBooks(books);
}