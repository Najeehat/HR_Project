
/* Backend Configuration */

/* API Settings for HR Portal */

window.HR_CONFIG = {

    /* Backend Server Address */

    // Live backend hosted on Render
    // Local backend: http://localhost:5000

    API_BASE: 'https://hr-staffflow-backend.onrender.com',

    /* Authentication API */

    LOGIN_PATH: '/api/users/login',

    /* Current User Information */

    ME_PATH: '/api/users/me',

    /* Employee Management API */

    EMPLOYEES_PATH: '/api/employees',

    /* Add New Employee */

    ADD_EMPLOYEE_PATH: '/api/employees',

    /* Leave Management API */

    LEAVES_PATH: '/api/leaves',

    /* Payroll Management API */

    PAYROLL_PATH: '/api/payroll',

    /* Employee Salary API */

    SALARY_PATH: '/api/salary',

    /* User Registration API */

    REGISTER_PATH: '/api/users/register',

    /* Company ID for Registration */

    REGISTER_COMPANY_ID: ''
};
