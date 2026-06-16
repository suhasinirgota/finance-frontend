# 🖥️ FinTrack — Frontend Dashboard

Clean, responsive frontend dashboard for the FinTrack personal finance application.

## ✨ Features

- Login and registration with validation
- Real-time financial summary (income, expense, balance)
- Transaction list with income/expense filtering
- Add transactions with category selection
- JWT token management
- Auto-redirect based on auth state
- Friendly error messages

## 🛠️ Tech Stack

- Vanilla **HTML5**, **CSS3**, **JavaScript**
- **Fetch API** for HTTP requests
- **localStorage** for token persistence
- CSS custom properties (variables) for theming
- CSS Grid and Flexbox for layout
- No frameworks — pure JS

## 🚀 Setup

1. Make sure both backend services are running:
   - Spring Boot API on `http://localhost:8080`
   - Express Gateway on `http://localhost:3000`

2. Open `index.html` in your browser
   (Use VS Code Live Server extension for best experience)

## 📸 Screenshots

> Login Page — clean auth UI with tab switching

> Dashboard — summary cards + transaction list + add form

## 🗂️ File Structure

```
finance-frontend/
├── index.html        ← Login/Register page
├── dashboard.html    ← Main dashboard
├── css/
│   └── style.css     ← All styles with CSS variables
└── js/
    ├── auth.js       ← Login/register logic
    └── dashboard.js  ← Dashboard, transactions, summary
```