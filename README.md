# College Library Management System

A complete **frontend-only** Library Management System built for a college project demonstration.

The application manages **Books**, **Students**, **Book Issuing**, **Book Returns**, **Issue/Return History**, and a **Dashboard** with live statistics. All data is handled with **JSON** and stored in the browser's **localStorage**, so every record survives page refresh.

> **Important:** This is a frontend-only educational project. Browser **localStorage** is used as a simulated database for demonstration purposes. There is no backend, no real database and no server-side processing.

---

## Features

- **Dashboard** – live statistics cards (total books, total copies, available books, issued books, total students, overdue books) plus recently issued / recently added books.
- **Books Management** – full CRUD (add, view, edit, update, delete), instant search, category filter, sorting (title/author/category), automatic status (Available / Limited / Unavailable).
- **Students Management** – full CRUD, search, sorting, validation (Student ID, email, phone, duplicate checks).
- **Issue Book** – select student + available book, set issue/due date, duplicate-issue prevention, 3-book borrowing limit per student.
- **Return Book** – list of currently issued books, search, one-click return with confirmation.
- **History** – complete issue/return log with status filter (Issued / Returned / Overdue) and search.
- **Overdue calculation** – books past their due date automatically show as *Overdue*.
- **Responsive design** – desktop sidebar, collapse-tablet/side to hamburger menu, mobile one-column layout. Tested at 320 - 1440 pixels.
- **Reset Demo Data** – restores the original 15 books + 10 students.
- Custom modals, confirmation dialogs and toast notifications (no browser `alert()` for operations).

---

## Technologies Used

| Technology | Purpose |
|------------|----------|
| HTML5 | Page structure & semantic markup |
| CSS3 | Styling, Flexbox, Grid, CSS variables, media queries |
| Vanilla JavaScript (ES5/ES6-friendly) | All application logic |
| JSON | Data format (`JSON.parse` / `JSON.stringify`) |
| Browser localStorage | Data persistence (simulated database) |

No frameworks, libraries or build tools are used.

---

## Project Structure

```
library-management-system/
├── index.html                 (Dashboard)
├── pages/
│   ├── books.html             (Books Management)
│   ├── students.html          (Students Management)
│   ├── issue-book.html        (Issue Book)
│   ├── return-book.html       (Return Book)
│   └── history.html           (Issue / Return History)
├── css/
│   ├── style.css              (layout, sidebar, dashboard, variables)
│   ├── components.css         (buttons, tables, forms, modals, toasts)
│   └── responsive.css         (media queries for all screen sizes)
├── js/
│   ├── utils.js               (toast, modal, confirm, dates, escaping)
│   ├── storage.js             (all localStorage JSON read/write)
│   ├── app.js                 (layout, active menu, page dispatch)
│   ├── dashboard.js           (statistics, recent lists)
│   ├── books.js               (book CRUD, search, filter, sort)
│   ├── students.js            (student CRUD)
│   ├── issues.js              (issue + return logic)
│   └── history.js             (history page)
├── data/
│   ├── books.json             (15 sample books)
│   └── students.json          (10 sample students)
└── assets/
    └── images/                (logo.svg, favicon.svg)
```

---

## How to Run

Because the JSON files are loaded with `fetch()`, the project **must be served through a local web server** — simply double-clicking `index.html` opens the file directly and browsers block `fetch()` over the `file://` protocol, so the demo data would not load (a toast explains this).

The easiest way is **VS Code Live Server** (no installation of any backend required):

1. Open the `library-management-system` folder in **VS Code**.
2. Install the **Live Server** extension if you do not have it.
3. Right-click `index.html` → **Open with Live Server**.
4. The application opens in the browser (typically at `http://127.0.0.1:5500/`).

Any static server works, for example Python:

```bash
cd library-management-system
python -m http.server 8000
```

then open `http://localhost:8000/`.

---

## How JSON / localStorage Works

1. On the very first visit, the app loads `data/books.json` and `data/students.json`.
2. It stores them in localStorage under these keys:

| Key | Contains |
|-----|----------|
| `library_books` | array of book JSON objects |
| `library_students` | array of student JSON objects |
| `library_issues` | array of issue/return transaction JSON objects |

Each value is stored as a **JSON string**. Reading uses `JSON.parse()`, saving uses `JSON.stringify()`:

```javascript
// reading
const books = JSON.parse(localStorage.getItem("library_books"));

// writing (inside saveBooks)
localStorage.setItem("library_books", JSON.stringify(books));
```

Because a browser **cannot modify a physical `.json` file**, the application works with the copy stored in `localStorage`. On later visits the localStorage data is used and the JSON files are only referenced to restore the demo data.

---

## CRUD Explanation

- **Create** – e.g. `addBook()` builds a new book object, `push`-es it into the array and saves it as JSON with `saveBooks()`.
- **Read** – `getBooks()` reads the JSON string and parses it back into objects; every table is re-rendered from that array.
- **Update** – e.g. `updateBook()` locates the record by id, copies the new values into it, and saves.
- **Delete** – `deleteBook()` removes the record (after a confirmation dialog) and saves the reduced array.

The same pattern is used for students and issues.

---

## Demo Workflow

1. Open the **Dashboard** and view stat cards (15 books, 10 students, available/issued counts).
2. Open **Books**, click **Add Book**, add *Clean Code* by *Robert C. Martin*.
3. Search for "Clean Code" in the search box, then **Edit** it.
4. Open **Students**, **Add Student** a new student.
5. Open **Issue Book**, select the student + *Clean Code*, confirm the dates, click **Issue**.
6. The **Dashboard** now shows issued count = 1.
7. Open **Return Book**, click **Return** next to *Clean Code*.
8. The book's available quantity increases again.
9. Open **History** and see the complete issue and return transaction.
10. Refresh the browser → all records still exist (they live in localStorage).

---

## Limitations

- Data is browser-specific (another browser/device shows fresh demo data).
- Clearing browsing data, or using **Reset Demo Data**, deletes all working records.
- No real authentication/roles, no multi-user concurrency, no fine-grained permission.
- No actual database, so data is not shared or backed up server-side.
- `fetch()` requires serving through a local web server (`file://` is blocked by the browser).

---

## Future Enhancements

- Add admin authentication and librarian dashboards.
- Email alerts for overdue books.
- Fines / late-return charges.
- QR-code based book scanning.
- Move to a real backend (Node.js/Express or a database) so data is shared and centralized.
- Search suggestions, pagination and richer reports.

---

*Built for demonstration — beginner friendly, easy to explain in a viva, and easy to extend.*