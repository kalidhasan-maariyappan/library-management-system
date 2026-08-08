/* ============================================================
   College Library Management System - app.js
   Shared page setup: sidebar, active menu, hamburger menu,
   reset demo data button, page initialisation dispatch
   ============================================================ */

"use strict";

document.addEventListener("DOMContentLoaded", function () {
  initLayout();
  initResetButton();

  loadInitialData()
    .then(function () {
      initCurrentPage();
    })
    .catch(function (error) {
      console.error("Initialisation failed.", error);
      showToast(
        "Could not load demo data. Please open the project through a local web server (for example VS Code Live Server).",
        "error"
      );
      initCurrentPage();
    });
});

/* ---------- Layout: hamburger menu + active menu highlight ---------- */
function initLayout() {
  const toggle = $("#menuToggle");
  const sidebar = $("#sidebar");
  const overlay = $("#sidebarOverlay");

  function closeSidebar() {
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("visible");
  }

  if (toggle && sidebar) {
    toggle.addEventListener("click", function () {
      const isOpen = sidebar.classList.toggle("open");
      if (overlay) overlay.classList.toggle("visible", isOpen);
    });
  }

  if (overlay) {
    overlay.addEventListener("click", closeSidebar);
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSidebar();
  });

  // Highlight the link that matches the current page
  const currentPage = document.body.dataset.page;
  $all(".nav-link").forEach(function (link) {
    if (link.dataset.page === currentPage) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });
}

/* ---------- Reset Demo Data ---------- */
function initResetButton() {
  const resetBtn = $("#resetDataBtn");
  if (!resetBtn) return;

  resetBtn.addEventListener("click", function () {
    showConfirmDialog(
      "This will delete all current records from localStorage and restore the original demo data (15 books and 10 students). Continue?",
      function () {
        resetDemoData();
        showToast("Demo data has been reset. Reloading the page...", "info");
        setTimeout(function () {
          window.location.reload();
        }, 600);
      },
      {
        title: "Reset Demo Data",
        confirmText: "Yes, Reset",
        danger: true,
      }
    );
  });
}

/* ---------- Run the initialisation of the current page ---------- */
function initCurrentPage() {
  const page = document.body.dataset.page;

  if (page === "dashboard" && typeof initDashboard === "function") {
    initDashboard();
  } else if (page === "books" && typeof initBooks === "function") {
    initBooks();
  } else if (page === "students" && typeof initStudents === "function") {
    initStudents();
  } else if (page === "issue" && typeof initIssue === "function") {
    initIssue();
  } else if (page === "return" && typeof initReturn === "function") {
    initReturn();
  } else if (page === "history" && typeof initHistory === "function") {
    initHistory();
  }
}