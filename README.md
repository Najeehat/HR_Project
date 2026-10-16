# StaffFlow – HR Management Portal

StaffFlow is a web-based Human Resources (HR) management system designed to help HR administrators manage employees, payroll, leave requests, and company announcements in one place.

The frontend was developed using **HTML, CSS, and vanilla JavaScript**, without any frameworks. The backend was developed separately by our backend team using **Node.js, Express.js, and MongoDB**.

The website design is based on our team's Figma design.

## Live Website

- **Frontend:** [Add your Vercel deployment link here]
- **Backend API:** https://hr-staffflow-backend.onrender.com
- **Design:** Figma (add design link if available)
- **GitHub Repository:** https://github.com/Najeehat/HR_Project

**Note:** The backend is hosted on Render's free plan. If the server has been inactive, the first request may take up to a minute. If you experience a temporary error, please wait and try again.

---

## Features

### 1. Login and Authentication

- HR administrators can log in using their email and password.
- Login information is verified by the backend.
- Authentication tokens are stored in `sessionStorage`.
- Users are redirected to the login page when they are not authenticated.

HR accounts are created by the backend team, so the public registration page has been removed.

### 2. Dashboard

- Displays an overview of the company's information.
- Shows employee statistics and recent activities.
- Provides navigation to different HR management pages.

### 3. Employee Management

- View all employees.
- Search for employees.
- View individual employee profiles.
- Add new employees.
- Edit employee information.
- Deactivate employee accounts.

When adding an employee, the frontend also attempts to save salary information and generate the employee's first payroll record.

### 4. Payroll Management

- View employee payroll records.
- Generate payroll for a selected month.
- Open individual payroll information pages.
- View salaries, deductions, and net pay.
- Mark payroll as paid or undo payment.
- Edit and save payroll amounts.

Some payroll features depend on backend routes that may still need to be implemented or fixed.

### 5. Leave Management

- View employee leave requests.
- Approve or reject leave requests.
- View an employee's leave history.
- See leave information and request details.

### 6. Messages and Announcements

- View recent HR Portal activities in the Inbox.
- View activities related to employees, leave requests, and payroll.
- Write and send company announcements.

The announcement feature requires backend support for `POST /api/announcements`.

### 7. Settings

- Switch between Light, Dark, and System themes.
- Adjust text size.
- Save preferences in the browser.
- View account information.
- Test the backend connection.
- Log out.

### 8. Help and Support

- Access frequently asked questions.
- Find quick links to important pages.
- View support contact information.

### 9. My Profile

- View the logged-in HR administrator's account information.

---

## Technologies Used

| Frontend | Backend |
|---|---|
| HTML5 | Node.js |
| CSS3 | Express.js |
| JavaScript (Vanilla JS) | MongoDB |
| Fetch API | REST API |
| Local Storage and Session Storage | Authentication |
| Vercel | Render |

The frontend does not require React, Angular, Vue, or any build tools.

---

## Project Structure

```text
HR_Project/
│
├── index.html
├── dashboard.html
├── employees.html
├── add-employee.html
├── edit-employee.html
├── employee-edit-list.html
├── profile.html
├── my-profile.html
├── payroll.html
├── payslip.html
├── leave.html
├── leave-details.html
├── message.html
├── settings.html
├── help.html
├── coming-soon.html
│
├── css/
│   ├── base.css
│   ├── layout.css
│   ├── theme-dark.css
│   └── Other page-specific CSS files
│
├── js/
│   ├── config.js
│   ├── app.js
│   ├── shell.js
│   ├── prefs.js
│   ├── brand.js
│   └── Other page-specific JavaScript files
│
└── images/
    └── Website images and logos
```

Each page has its own CSS and JavaScript files to keep the project organized and easier to maintain.

---

## How to Run the Project Locally

### Step 1: Clone the Repository

Open your terminal and run:

```bash
git clone https://github.com/Najeehat/HR_Project.git
```

### Step 2: Open the Project

Open the downloaded folder in Visual Studio Code.

### Step 3: Start the Website

You can open `index.html` directly in your browser or use the **Live Server** extension in VS Code.

Using Live Server is recommended for local development.

### Step 4: Log In

Use a valid HR administrator account provided by the backend team.

**Important:** The backend must allow your frontend address through its CORS settings.

---

## Backend Configuration

All backend settings are stored in:

`js/config.js`

The deployed backend API is:

```javascript
API_BASE: 'https://hr-staffflow-backend.onrender.com'
```

If you want to connect to a locally running backend, change the address to:

```javascript
API_BASE: 'http://localhost:5000'
```

Make sure the backend is running on the correct port.

Before deploying your frontend, change the API address back to the live Render server.

---

## Backend API Endpoints

The frontend uses the following API endpoints.

| Feature | Method | Endpoint |
|---|---|---|
| Login | POST | `/api/users/login` |
| Current User | GET | `/api/users/me` |
| Get Employees | GET | `/api/employees` |
| Get Employee | GET | `/api/employees/:id` |
| Add Employee | POST | `/api/employees` |
| Update Employee | PATCH | `/api/employees/:id` |
| Create Salary | POST | `/api/salary` |
| Get Salary | GET | `/api/salary/:id` |
| Get Payroll | GET | `/api/payroll` |
| Generate Payroll | POST | `/api/payroll/generate` |
| Update Payroll | PATCH | `/api/payroll/:id` |
| Update Payment Status | PATCH | `/api/payroll/:id/payment` |
| Get Leave Requests | GET | `/api/leaves` |
| Send Announcement | POST | `/api/announcements` |

**Note:** This table describes the routes expected or used by the frontend. It does not mean that every route is currently working on the deployed backend.

---

## Important Project Files

| File | Description |
|---|---|
| `js/config.js` | Stores the backend URL and API endpoints. |
| `js/app.js` | Handles API requests, authentication, and shared helper functions. |
| `js/shell.js` | Controls the sidebar, navigation, and top bar. |
| `js/prefs.js` | Saves and applies theme and text size preferences. |
| `js/brand.js` | Manages the website logo. |
| `css/base.css` | Contains shared colors and styles. |
| `css/layout.css` | Controls the website layout and responsive navigation. |
| `css/theme-dark.css` | Contains dark mode styles. |

---

## How the Website Works

### Authentication

After a successful login, the authentication token is saved in `sessionStorage`.

The token is included in requests to protected backend endpoints.

### Theme Preferences

Theme and text size preferences are saved using `localStorage` with the key `hr_prefs`.

This allows users to keep their preferred settings when they return to the website using the same browser.

### Employee Registration

When an HR administrator adds a new employee, the frontend attempts to:

1. Create the employee record.
2. Save the employee's salary information.
3. Generate the first payroll record.

If a step fails, the frontend displays an error or status message.

### Payroll Period

The expected payroll period format is:

```text
YYYY-MM
```

Example:

```text
2026-10
```

The frontend sends both `payPeriod` and `payperiod` for compatibility with the backend.

### Responsive Design

The website is designed to work on desktop and mobile screens.

On smaller screens, the sidebar changes to a mobile navigation menu.

---

## Deployment

The frontend is deployed using **Vercel**, while the backend is hosted on **Render**.

### Updating the Live Website

1. Make changes to the frontend files.
2. Save and test your changes locally.
3. Commit your changes to GitHub.
4. Push the changes to the `main` branch.
5. Vercel automatically redeploys the website when connected to the repository.

Example:

```bash
git add .
git commit -m "Update frontend"
git push origin main
```
