function togglePassword(id, icon) {
    const input = document.getElementById(id);
    if (input.type === 'password') {
        input.type = 'text';
        icon.textContent = '🙈';
    } else {
        input.type = 'password';
        icon.textContent = '👁';
    }
}

function validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function validatePassword(password) {
    if (password.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(password)) return 'Password must have at least one uppercase letter';
    if (!/[0-9]/.test(password)) return 'Password must have at least one number';
    if (!/[!@#$%^&*]/.test(password)) return 'Password must have at least one special character (!@#$%^&*)';
    return null;
}

async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!email || !password) { alert('Please fill in all fields'); return; }

    try {
        const response = await fetch('http://localhost:8080/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (data && data.userStatus === 'PENDING') {
    alert('Your account is pending admin approval. Please wait.');
} else if (data && data.userStatus === 'REJECTED') {
    alert('Your account has been rejected. Please sign up again.');
} else if (data && data.id) {
    localStorage.setItem('wandervote_user', JSON.stringify(data));
    if (data.role === 'TRIP_MANAGER') window.location.href = 'dashboard.html';
    else if (data.role === 'TRAVELER') window.location.href = 'traveler_dashboard.html';
    else if (data.role === 'ADMIN') window.location.href = 'admin_dashboard.html';
} else {
    alert('Invalid email or password');
}
    } catch (error) {
        alert('An error occurred. Please try again.');
    }
}

async function signup() {
    const fullName = document.getElementById('fullName').value;
    const email    = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role     = document.getElementById('role').value;
    const phone  = document.getElementById('phone').value;
    const cnic   = document.getElementById('cnic').value;
    const gender = document.getElementById('gender').value;

    if (!fullName || !email || !password || !role) { alert('Please fill in all fields'); return; }
    if (!validateEmail(email)) { alert('Please enter a valid email address'); return; }
    if (!phone || !cnic || !gender) { alert('Please fill in all fields'); return; }
    const passwordError = validatePassword(password);
    if (passwordError) { alert(passwordError); return; }

    try {
        const response = await fetch('http://localhost:8080/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, password, role, phoneNumber: phone, cnicNumber: cnic, gender })
        });

        const data = await response.text();

        if (data === 'Signup successful') {
            alert('Account created successfully!');
            window.location.href = 'LOGIN.html';
        } else {
            alert(data);
        }
    } catch (error) {
        alert('An error occurred. Please try again.');
    }
}
