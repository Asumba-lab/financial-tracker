# Finance Tracker

A secure, user-friendly personal finance management application built with vanilla HTML, CSS, and JavaScript. Track your income and expenses with beautiful visualizations and multi-user support.

## Live Demo

- Deployed app: [financial-tracker-tau.vercel.app](https://financial-tracker-tau.vercel.app/)

## Features

### 🔐 User Authentication
- Secure login and registration system
- Password strength validation
- Demo accounts for testing
- Per-user data isolation
- Persistent login sessions

### 💰 Financial Management
- Add income and expense transactions
- Categorized transactions (salary, freelance, food, transportation, etc.)
- Real-time balance calculations
- Transaction history with search and filtering
- Delete transactions with confirmation

### 📊 Data Visualization
- Interactive pie chart for expense categories
- Monthly income vs expenses bar chart
- Summary cards showing current balance, total income, and expenses
- Responsive charts that update in real-time

### 🎨 User Experience
- Clean, modern interface
- Dark/light theme toggle
- Responsive design for all devices
- Kenyan Shilling (KSh) currency formatting
- Intuitive form controls and validation
- Elegant, financial-themed auth animations (animated background, staggered form, button states)
- Reduced-motion support for accessibility

## Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No server setup required - runs entirely in the browser

### Installation

1. **Download the files**
   ```bash
   git clone <repository-url>
   cd finance-tracker
   ```

2. **Open the application**
   - Simply open `index.html` in your web browser
   - Or use a local server for development:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve .
   ```

3. **Start using the app**
   - Use the demo accounts or create your own
   - Begin tracking your finances immediately
   - To view the login animation again, click Logout or clear localStorage and hard refresh (Ctrl+F5)

## Demo Accounts

For testing purposes, you can use these pre-configured accounts:

| Username | Password | Role |
|----------|----------|------|
| `user` | `password123` | Standard User |
| `admin` | `admin123` | Administrator |

## Usage Guide

### 1. Login/Registration
- **First-time users**: Click "Create one here" to register
- **Existing users**: Enter your credentials or use demo accounts
- **Password requirements**: Minimum 6 characters with letters and numbers
 - **Animations**: The login/register screens feature a financial-themed animated background, staggered form entrance, and a loading/success state on the button. These adapt to all screen sizes and respect reduced-motion preferences.

### 2. Adding Transactions
- Fill in the transaction form on the left side
- Choose between Income or Expense
- Select appropriate category
- Set the date (defaults to today)
- Click "Add Transaction"

### 3. Managing Transactions
- View all transactions in the "Recent Transactions" section
- Transactions are sorted by date (newest first)
- Click the "×" button to delete a transaction
- Balance updates automatically

### 4. Viewing Analytics
- **Summary Cards**: Quick overview of your financial status
- **Category Chart**: See where your money is going
- **Income vs Expenses**: Monthly comparison chart
- Charts update automatically as you add transactions

### 5. Customization
- **Theme Toggle**: Switch between light and dark modes
- **User Profile**: Your avatar shows the first letter of your name
- **Data Persistence**: All data is saved locally in your browser

## Technical Details

### Architecture
- **Frontend**: Pure HTML5, CSS3, and ES6 JavaScript
- **Storage**: Browser localStorage for data persistence
- **Charts**: Chart.js library for visualizations
- **Icons**: Font Awesome for UI icons

### File Structure
```
finance-tracker/
├── index.html          # Main application file
├── styles.css          # All styling and themes
├── script.js           # Application logic (optional separate file)
└── README.md          # This documentation
```

### Data Storage
- User accounts stored in `localStorage` under `financeTrackerUsers`
- Per-user transactions stored as `transactions:{username}`
- Theme preference stored as `darkMode`
- Current session stored as `currentUser`

### Browser Compatibility
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Currency Support

The application is configured for Kenyan Shillings (KSh) with proper formatting:
- Uses `en-KE` locale for number formatting
- Displays amounts as "KSh 1,234.56"
- Supports decimal values for precise tracking
 - UI labels display "Ksh" and values use locale-aware formatting

## Security Features

- Client-side password validation
- Input sanitization to prevent XSS
- Per-user data isolation
- No sensitive data transmission (local storage only)
 - Toggle password visibility on auth forms

## Visual Design & Animations

- Financial-themed animated grid with floating highlights on auth screens
- Staggered fade-slide entrance for headers and form groups
- Buttons with loading spinner, success feedback, and subtle sheen on hover
- Refined input hover/focus states for clarity and comfort
- Fully responsive and optimized for mobile and desktop
- Honors `prefers-reduced-motion` to disable animations when requested

## Customization

### Adding New Categories
Edit the category options in `index.html`:
```html
<select id="category">
    <option value="your-category">Your Category</option>
</select>
```

### Changing Currency
Modify the currency formatter in the JavaScript:
```javascript
const currencyFormatter = new Intl.NumberFormat('en-US', { 
    style: 'currency', 
    currency: 'USD' 
});
```

### Theme Colors
Customize colors in `styles.css` by modifying CSS variables:
```css
:root {
    --primary: #4361ee;
    --secondary: #3f37c9;
    /* Add your colors */
}
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you encounter any issues or have questions:
1. Check the browser console for error messages
2. Ensure you're using a supported browser
3. Clear localStorage if you experience data issues
4. Create an issue in the repository

## Future Enhancements

- [ ] Export data to CSV/PDF
- [ ] Budget planning and alerts
- [ ] Recurring transaction support
- [ ] Multi-currency support
- [ ] Cloud synchronization
- [ ] Mobile app version
- [ ] Advanced reporting features

---

**Built with ❤️ for personal finance management**
