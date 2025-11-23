const SIGNUP_KEY = 'SignedUpUser';
const USER_KEY = 'socialAppLoggedInUser'; // For automatic login after signup

class User {
    constructor(name, email, password, gender, dob) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.gender = gender;
        this.dob = dob;
        this.createdAt = Date.now();
    }
}

function signup() {
    const name = document.getElementById('s_name').value.trim();
    const email = document.getElementById('s_email').value.trim();
    const password = document.getElementById('s_pass').value;
    const gender = document.getElementById('s_gender').value;
    const dob = document.getElementById('s_dob').value;

    if (!name || !email || !password || !gender || !dob) {
        alert('Please fill in all required fields.');
        return;
    }

    if (password.length < 6) {
        alert('Password must be at least 6 characters.');
        return;
    }

    const storedUsers = localStorage.getItem(SIGNUP_KEY);
    const users = storedUsers ? JSON.parse(storedUsers) : [];

    if (users.find(u => u.email === email)) {
        alert('Account already exists for this email.');
        return;
    }

    const newUser = new User(name, email, password, gender, dob);
    users.push(newUser);
    localStorage.setItem(SIGNUP_KEY, JSON.stringify(users));

    // Automatically log in new user
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));

    alert('Account created successfully!');
    window.location.href = '/dashboard/dashboard.html';
}
