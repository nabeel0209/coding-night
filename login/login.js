const SIGNUP_KEY = 'SignedUpUser';
const USER_KEY = 'socialAppLoggedInUser';

function login() {
    const email = document.getElementById('l_email').value.trim();
    const password = document.getElementById('l_pass').value.trim();

    if (!email || !password) {
        alert('Please enter both email and password.');
        return;
    }

    const storedUsersString = localStorage.getItem(SIGNUP_KEY);
    const users = storedUsersString ? JSON.parse(storedUsersString) : [];

    if (!users.length) {
        alert('No users found. Please sign up first.');
        return;
    }

    const loggedInUser = users.find(u => u.email === email && u.password === password);
    if (!loggedInUser) {
        alert('Invalid email or password.');
        return;
    }

    // Save current logged-in user
    localStorage.setItem(USER_KEY, JSON.stringify(loggedInUser));
    window.location.href = '/dashboard/dashboard.html';
}
