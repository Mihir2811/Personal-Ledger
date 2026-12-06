# Personal Ledger

Personal Ledger is a simple expense tracking app that helps you manage your daily spending. It provides useful insights through charts, summaries, and an easy-to-use interface.

---

## Features

### Dashboard
- View **total spending**, **today's spending**, **top category**, **daily average spend** (calculated against the active filter range), and **total entries**.
- Default filter is set to **This Month** for immediate relevance on every visit.
- Interactive charts to track spending over time and by category.
- See your top expenses and recent activity.

### Expenses
- Add, edit, and delete expenses.
- **Smart auto-category detection** — as you type an expense name, the category is automatically suggested based on 110+ built-in keywords (e.g. typing "Milk" sets Groceries, "Opus card" sets Transit).
- Default filter is set to **This Month** so you always land on current spending.
- Search and filter expenses by date or category.
- Expenses are grouped by date in a clean ledger-style layout.

### Scan2Add (Beta)
- Open the camera in your browser or choose a receipt image to scan it.
- Receipt text is recognized in your browser. The OCR engine loads on first use; the receipt image is not uploaded. Review detected purchase items, categories, and the extracted purchase date; edit or deselect entries before adding them.
- Uses the same automatic category rules with OCR-tolerant matching; uncategorized product lines remain reviewable as Miscellaneous. If extraction misses items, expand the recognized-text preview to see what the OCR read. Camera access requires HTTPS or localhost; image selection is available as a fallback.

### Settings
- Switch between **Light** and **absolute Dark** themes (true black background, AMOLED-friendly).
- Export and import your data as a JSON backup.
- Download your ledger as a text file or Excel spreadsheet.
- Clear all saved data with confirmation.

---

## Built With
- HTML
- CSS
- JavaScript
- Chart.js

---

## Data Storage
Your data is stored locally in your browser. You can create backups and restore them anytime using the import/export feature. Data is never sent to any server.

---

## Timezone Support
All dates are stored and compared using your **local timezone**, so the Today filter, daily average, and new expense timestamps are always accurate regardless of where you are in the world.

---

## Responsive Design
The app works smoothly on mobile, tablet, and desktop devices with a clean and readable interface.
