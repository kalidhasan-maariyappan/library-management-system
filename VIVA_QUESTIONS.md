# College Library Management System — Viva Questions and Answers

Common project questions with simple, student-friendly answers.

---

### 1. What is JSON?
JSON (JavaScript Object Notation) is a lightweight text format for storing and exchanging data. It uses key-value pairs and looks very similar to a JavaScript object, for example `{ "title": "Clean Code", "quantity": 5 }`. It is easy for humans to read and for programs to parse.

### 2. What is CRUD?
CRUD stands for **Create, Read, Update, Delete** — the four basic operations performed on data. In this project: `addBook()` creates, `renderBooksTable()` reads, `updateBook()` updates, `deleteBook()` deletes. The same pattern is used for students and issue records.

### 3. What is localStorage?
localStorage is a browser storage area that keeps data on the user's computer as key-value pairs, even after the page is refreshed or the browser is restarted. We use `localStorage.setItem(key, value)` to save and `localStorage.getItem(key)` to read.

### 4. Difference between localStorage and a database?

| localStorage | Database |
|---|---|
| Lives only in the browser | Lives on a server |
| One user / one device | Multiple users, shared |
| Simple string key-values | Powerful queries (SQL) |
| Small data limit (~5-10 MB) | Very large storage |
| No security/login | Can have users, roles, backups |

We used localStorage because it is simple, needs no server, and is perfect for a college demo.

### 5. Why did you use JavaScript?
JavaScript runs directly in the browser and can manipulate the HTML page (the DOM), handle user events (clicks, typing), and read/write localStorage. It was the only library-free language that could build a fully interactive application without any server.

### 6. Why did you NOT use Bootstrap?
The requirement was to demonstrate our own styling skills. Instead of a CSS framework we wrote all CSS by hand using CSS variables, Flexbox, Grid and media queries. This proves we understand the core concepts, keeps the project lightweight, and makes the code easier to explain in the viva.

### 7. How is responsiveness implemented?
Through **CSS media queries** (`@media (max-width: …)`) plus **Flexbox** and **CSS Grid**. On phones the sidebar turns into a hamburger menu, dashboard cards become one column, and tables scroll horizontally inside their wrappers. We tested 320, 375, 425, 768, 1024 and 1440 pixels.

### 8. What happens when a book is issued?
1. JavaScript validates the student, book, dates, duplicate issue and the 3-book limit.
2. A new issue record (JSON object) is pushed into the issues array and saved.
3. The book's `availableQuantity` is decreased by 1 (`syncBookAvailability()`).
4. All views re-render; the Dashboard and History pages show the new record.

### 9. How do you prevent negative availability?
Every book's availability is always derived: `availableQuantity = total quantity - number of not-yet-returned issues`. It is clamped with `Math.max(0, …)` and the return page increases it by exactly 1 on a return. Extra: editing total copies below the issued count is blocked by validation.

### 10. What is JSON.parse()?
`JSON.parse(jsonString)` takes a **string** of JSON text and converts it into real JavaScript objects so we can read array/object properties.

### 11. What is JSON.stringify()?
`JSON.stringify(jsObject)` takes JavaScript objects/arrays and converts them back into a **JSON string** so they can be saved into localStorage.

### 12. Why can't JavaScript directly modify the physical JSON file?
Browsers sandbox web pages for security. A page opened over HTTP can only read files via `fetch()`, but it **cannot write** to the file system. That is why we read the JSON files once, copy the data into localStorage, and perform all CRUD on the localStorage copies.

### 13. Why do we need a local server to run it?
The JSON files are loaded with `fetch()`. When a page is opened via `file://` (double-click), most browsers block `fetch()` as a security measure. Using a simple HTTP server like VS Code Live Server or `python -m http.server` allows the JSON files to be loaded normally.

### 14. What are the units and local keys?
Three localStorage keys are used: `library_books`, `library_students` and `library_issues`, each holding a JSON array string.

### 15. What is the book status logic?
Available copies → status: more than 2 = *Available*, 1-2 = *Limited*, 0 = *Unavailable*. It is always computed from current availability, so it updates after every issue/return.

### 16. What is the Overdue logic?
An issue is overdue when it has **no return date** and its `dueDate` is **before today's date**. Such records get the red *Overdue* badge and are counted on the Dashboard.

### 17. What is the borrowing limit?
A student can hold at most **3 books** at the same time. The `performIssue()` function counts a student's not-returned issues and stops the issue with a toast message if the limit is reached.

### 18. How is a duplicate issue prevented?
Before issuing, the code checks if the **same student already has that same book issued** (no return date). If yes, it shows "This student already has this book issued" and does nothing.

### 19. How does the Inventory update on return?
When Return is clicked, the issue record gets a `returnDate`, its status becomes `Returned`, and because `availableQuantity` is computed as "total minus not-returned issues", the available copies automatically increase by 1. `syncBookAvailability()` also rewrites every book's stored availability.

### 20. Why can't a book/student be deleted while issued?
Deleting a book that still has unreturned copies could break history and stock. So `deleteBook()` first checks the issued-count; if it is > 0 an error toast is shown. Same for students: an active issue blocks deletion.

### 21. What happens when you click "Reset Demo Data"?
It asks for confirmation, removes the three localStorage keys, then reloads the page. On load the app sees the storage empty, re-fetches `data/books.json` and `data/students.json`, and saves them again — restoring the original 15 books and 10 students.

### 22. What is a Modal / Toast in this project?
A **modal** is a pop-up dialog (e.g., Add/Edit Book form, or a confirmation). A **toast** is a small notification that appears at the top-right (e.g. "Book added successfully."). Both are custom-built components — we did not use `alert()` or `confirm()` for operations.

### 23. Why use try/catch with JSON.parse?
If localStorage contains invalid/corrupted JSON for any reason, `JSON.parse` throws an error and the app could crash. `safeParseJSON()` wraps parsing in try/catch and returns an empty array instead, so the app recovers gracefully.

### 24. What are validation examples implemented?
- Books: title/author required, ISBN 10/13 digits + unique, quantity ≥ 1, year range.
- Students: Student ID required + unique, name required, email format `x@y.z`, 10-digit phone.
- Issues: dates required + due ≥ issue, availability > 0, duplicate check, limit check.

### 25. How is the Dashboard calculated?
The stat cards total the stored arrays at render time: total books = `books.length`, total copies = sum of `quantity`, available = sum of computed availability, issued = total copies − available, students = `students.length`, overdue = issues overdue counted. Nothing is hardcoded.

### 26. What is the single-page vs multi-page approach?
We used multiple HTML pages (Dashboard, Books, etc.) each loaded with the shared CSS and JS files. Because all data is in localStorage, every page reads the same data, so you never lose records when navigating.

### 27. What about accessibility?
We use semantic HTML (`aside`, `nav`, `main`), `label` elements with `for`, `aria-label` on icon buttons, keyboard-closeable modals (Esc), visible focus outlines and good color contrast.

### 28. What are the advantages of your project?
- Fully working CRUD with no backend.
- JSON + localStorage persistence (records survive refresh).
- Responsive design across devices.
- Beginner-friendly, well-commented code that demonstrates JSON, DOM and events.
- Covers a realistic workflow: issue, return, overdue and history in one app.

### 29. What are the limitations?
- Data stays in one browser/device (no cloud).
- The `file://` protocol is not supported because JSON must be fetched.
- No authentication, no multi-user.
- localStorage limited (~5-10 MB) and can be cleared.

### 30. How could this become a full production system?
To make it real: 
- Replace localStorage/file with a **backend** (e.g. Node.js/Express) + database (MySQL/MongoDB).
- Add authentication (librarian/students), email reminders for overdue, fine calculation, reports/export, and deploy to a hosting like Vercel/Netlify with an API.

### 31. How does data flow through the application?
When the page loads, `storage.js` reads the JSON strings from localStorage, parses them with `JSON.parse()`, and every module renders from those arrays. When you add/edit/delete or issue/return a book, the code updates the JavaScript array, converts it with `JSON.stringify()`, and writes it back with `localStorage.setItem()`. Because all pages use the same three keys, the data stays consistent across pages and refreshes.

### 32. What happens each time you refresh the page?
The app first checks localStorage. Because the JSON keys exist, it uses them directly; the original JSON files are NOT re-applied. Any books/issues you created are still there.

### 33. How is the ID generated?
`getNextId(records)` scans the array and returns `maxId + 1`. So new records always get a unique ID automatically. The same is true for issues.

### 34. What is the structure of the issue JSON?
```json
{
  "id": 1,
  "bookId": 1,
  "studentId": 1,
  "issueDate": "2026-08-08",
  "dueDate": "2026-08-22",
  "returnDate": null,
  "status": "Issued"
}
```

### 35. What happens if a student tries to borrow and has no copies left?
The book is simply not shown in the book dropdown on the Issue page, and even if reached programmatically, `performIssue()` guards with "No available copies for this book."

---

*Tip for the viva: download the project once and demo quickly —* Add book → Search → Issue → Dashboard update → Return → History filter. That single flow demonstrates Create, Read, Update, Delete, JSON storage and persistence at once.