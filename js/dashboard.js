// Set current date in topbar
const now = new Date();
document.getElementById('topbarDate').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

// Load logged in user from localStorage
const user = JSON.parse(localStorage.getItem('wandervote_user') || '{}');
if (user.fullName) {
    document.getElementById('sidebarName').textContent = user.fullName;
    document.getElementById('avatarInitial').textContent = user.fullName.charAt(0).toUpperCase();
}

// Section switching
function showSection(name, el) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('section-' + name).classList.add('active');
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    if (el) el.classList.add('active');

    const titles = {
        overview:     'Overview',
        trips:        'My Trips',
        participants: 'Participants',
        voting:       'Voting',
        preferences:  'Preferences',
        reports:      'Trip History'
    };

    document.getElementById('pageTitle').textContent = titles[name] || name;
}

// Logout
function logout() {
    localStorage.removeItem('wandervote_user');
    window.location.href = 'login.html';
}
