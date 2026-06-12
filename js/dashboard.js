
const now = new Date();
document.getElementById('topbarDate').textContent = now.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});


const user = JSON.parse(localStorage.getItem('wandervote_user') || '{}');
if (!user.id || user.role !== 'TRIP_MANAGER') {
    window.location.href = 'LOGIN.html';
}
if (user.fullName) {
    const el = document.getElementById('sidebarName');
    const av = document.getElementById('avatarInitial');
    if (el) el.textContent = user.fullName;
    if (av) av.textContent = user.fullName.charAt(0).toUpperCase();
}

const BASE_URL = 'http://localhost:8080';


async function loadTrips() {
    if (!user.id) return;
    try {
        const response = await fetch(`${BASE_URL}/trips/manager/${user.id}`);
        const trips = await response.json();
        renderTrips(trips);
        renderStats(trips);
    } catch (error) {
        console.error('Error loading trips:', error);
    }
}

function renderStats(trips) {
    const total = trips.length;
    const active = trips.filter(t => !['COMPLETED', 'CANCELLED', 'REJECTED'].includes(t.status)).length;
    const done   = trips.filter(t => t.status === 'COMPLETED').length;

    const statValues = document.querySelectorAll('.stat-value');
    if (statValues[0]) statValues[0].textContent = total;

    const statSub = document.getElementById('stat-sub');
    if (statSub) statSub.textContent = `${active} active · ${done} completed`;
}

function renderTrips(trips) {
    const container = document.getElementById('trip-list');
    if (!container) return;

    if (trips.length === 0) {
        container.innerHTML = '<div style="text-align:center; color:var(--slate-400); padding:24px;">No trips yet. Create your first trip!</div>';
        return;
    }

    container.innerHTML = trips.map(trip => `
        <div class="trip-item">
            <div class="trip-icon"><span class="material-symbols-outlined">flight_takeoff</span></div>
            <div class="trip-info">
                <div class="trip-name">${trip.name}</div>
                <div class="trip-meta">${trip.departureCity || 'No city'} · ${formatDate(trip.createdAt)}</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
                ${trip.status === 'DRAFT' ? `
                    <button onclick="moveToVoting(${trip.id})"
                            style="padding:6px 14px; background:var(--blue-600); color:#fff;
                                   border:none; border-radius:var(--radius-md); font-size:12px;
                                   font-weight:700; font-family:'Plus Jakarta Sans',sans-serif;
                                   cursor:pointer; display:flex; align-items:center; gap:4px;">
                        <span class="material-symbols-outlined" style="font-size:14px;">how_to_vote</span>
                        Open Voting
                    </button>
                ` : ''}
                ${(trip.status === 'CONFIRMED' || trip.status === 'COMPLETED') ? `
                    <button onclick="window.location.href='confirmation.html?tripId=${trip.id}'"
                            style="padding:6px 14px; background:var(--green-700); color:#fff;
                                   border:none; border-radius:var(--radius-md); font-size:12px;
                                   font-weight:700; font-family:'Plus Jakarta Sans',sans-serif;
                                   cursor:pointer; display:flex; align-items:center; gap:4px;">
                        <span class="material-symbols-outlined" style="font-size:14px;">celebration</span>
                        View Confirmation
                    </button>
                ` : ''}
                <span class="badge ${getBadgeClass(trip.status)}">${trip.status.replace(/_/g, ' ')}</span>
            </div>
        </div>
    `).join('');
}

function getBadgeClass(status) {
    const map = {
        'DRAFT': 'badge-planning',
        'COLLECTING': 'badge-collecting',
        'VOTING': 'badge-voting',
        'CONFIRMED': 'badge-confirmed',
        'CANCELLED': 'badge-cancelled',
        'PENDING_APPROVAL': 'badge-planning',
        'REJECTED': 'badge-cancelled',
        'COMPLETED': 'badge-confirmed'
    };
    return map[status] || 'badge-planning';
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function showSection(name, el) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById('section-' + name).classList.add('active');
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    if (el) el.classList.add('active');

    const titles = {
        overview: 'Overview',
        trips: 'My Trips',
        progress: 'Trip Progress',
        participants: 'Participants',
        reports: 'Reports'
    };

    const titleEl = document.getElementById('pageTitle');
    if (titleEl) titleEl.textContent = titles[name] || name;

    if (name === 'trips') loadTrips();
    if (name === 'progress') loadProgress();
    if (name === 'participants') loadParticipants();
    if (name === 'reports') loadReportTrips();
    if (name === 'history') loadHistory();
}

async function loadHistory() {
    if (!user.id) return;

    const ICON_MAP = {
        COMPLETED:        { icon: 'done_all',      bg: 'var(--green-100)',  color: 'var(--green-700)'  },
        CANCELLED:        { icon: 'cancel',         bg: 'var(--slate-100)',  color: 'var(--slate-500)'  },
        VOTING:           { icon: 'how_to_vote',    bg: 'var(--blue-100)',   color: 'var(--blue-600)'   },
        PLANNING:         { icon: 'flight_takeoff', bg: 'var(--violet-100)', color: 'var(--violet-600)' },
        DRAFT:            { icon: 'edit_note',      bg: 'var(--violet-100)', color: 'var(--violet-600)' },
        CONFIRMED:        { icon: 'check_circle',   bg: 'var(--green-100)',  color: 'var(--green-700)'  },
        PENDING_APPROVAL: { icon: 'pending',        bg: 'var(--violet-100)', color: 'var(--violet-600)' },
        REJECTED:         { icon: 'block',          bg: 'var(--slate-100)',  color: 'var(--slate-500)'  },
    };

    const BADGE_MAP = {
        COMPLETED:        'badge-confirmed',
        CANCELLED:        'badge-cancelled',
        VOTING:           'badge-pending',
        PLANNING:         'badge-pending',
        DRAFT:            'badge-pending',
        CONFIRMED:        'badge-confirmed',
        PENDING_APPROVAL: 'badge-planning',
        REJECTED:         'badge-cancelled',
    };

    const list = document.getElementById('historyList');
    list.innerHTML = `<div style="text-align:center; color:var(--slate-400); padding:48px;">
        <span class="material-symbols-outlined" style="font-size:40px; display:block; margin-bottom:10px;">hourglass_top</span>
        Loading trips...
    </div>`;

    try {
        const res = await fetch(`${BASE_URL}/trips/manager/${user.id}`);
        const trips = await res.json();

        document.getElementById('histStatTotal').textContent     = trips.length;
        document.getElementById('histStatCompleted').textContent = trips.filter(t => t.status === 'COMPLETED').length;
        document.getElementById('histStatCancelled').textContent = trips.filter(t => t.status === 'CANCELLED').length;

        const enriched = await Promise.all(trips.map(async (trip) => {
            let participants = 0;
            try {
                const cr = await fetch(`${BASE_URL}/participants/trip/${trip.id}/count`);
                participants = await cr.json();
            } catch {}
            return { ...trip, participants };
        }));

        if (!enriched.length) {
            list.innerHTML = `<div style="text-align:center; color:var(--slate-400); padding:48px;">
                <span class="material-symbols-outlined" style="font-size:40px; display:block; margin-bottom:10px;">history</span>
                No trips found.
            </div>`;
            return;
        }

        list.innerHTML = enriched.map(trip => {
            const status = trip.status || 'DRAFT';
            const { icon, bg, color } = ICON_MAP[status] || ICON_MAP['DRAFT'];
            const badgeClass = BADGE_MAP[status] || 'badge-pending';
            const statusLabel = status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, ' ');

            return `
                <div style="background:var(--surface-card); backdrop-filter:blur(16px); border:1px solid rgba(255,255,255,0.5);
                     border-radius:var(--radius-xl); padding:20px 24px; display:flex; align-items:center;
                     justify-content:space-between; gap:20px; box-shadow:var(--shadow-sm); transition:all 0.2s ease;">
                    <div style="display:flex; align-items:center; gap:16px; flex:1;">
                        <div style="width:52px; height:52px; border-radius:var(--radius-lg); background:${bg}; color:${color};
                             display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                            <span class="material-symbols-outlined" style="font-size:26px;">${icon}</span>
                        </div>
                        <div>
                            <div style="font-size:16px; font-weight:800; color:var(--slate-900); margin-bottom:4px;">${trip.name}</div>
                            <div style="font-size:12.5px; font-weight:600; color:var(--slate-400);">${trip.description || 'No description'}</div>
                        </div>
                    </div>
                    <div style="display:flex; align-items:center; gap:32px;">
                        <div style="text-align:center;">
                            <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--slate-400); margin-bottom:2px;">Participants</div>
                            <div style="font-size:15px; font-weight:800; color:var(--slate-800);">${trip.participants}</div>
                        </div>
                        <div style="text-align:center;">
                            <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--slate-400); margin-bottom:2px;">Nights</div>
                            <div style="font-size:15px; font-weight:800; color:var(--slate-800);">${trip.numNights || '—'}</div>
                        </div>
                        <span class="badge ${badgeClass}">${statusLabel}</span>
                    </div>
                </div>
            `;
        }).join('');

    } catch(e) {
        console.error('Error loading history:', e);
        list.innerHTML = `<div style="text-align:center; color:var(--slate-400); padding:48px;">Could not load trip history.</div>`;
    }
}

function logout() {
    localStorage.removeItem('wandervote_user');
    window.location.href = 'login.html';
}


loadTrips();
loadManagerNotifications();

function openCreateTrip() {
    const modal = document.getElementById('createTripModal');
    modal.style.display = 'flex';
}

function closeCreateTrip() {
    const modal = document.getElementById('createTripModal');
    modal.style.display = 'none';
}

async function createTrip() {
    const name            = document.getElementById('tripName').value.trim();
    const description     = document.getElementById('tripDesc').value.trim();
    const numNights       = parseInt(document.getElementById('tripNights').value);
    const minParticipants = parseInt(document.getElementById('tripMinParticipants').value);
    const departureDate   = document.getElementById('tripDepartureDate').value;
    const returnDate      = document.getElementById('tripReturnDate').value;

   
    if (!name)                                   { alert('Please enter a trip name'); return; }
    if (!description)                            { alert('Please enter a trip description'); return; }
    if (!departureDate)                          { alert('Please select a departure date'); return; }
    if (!returnDate)                             { alert('Please select a return date'); return; }
    if (returnDate <= departureDate)             { alert('Return date must be after departure date'); return; }
    if (!numNights || numNights <= 0)            { alert('Please enter number of nights'); return; }
    if (!minParticipants || minParticipants < 4) { alert('Minimum participants must be at least 4'); return; }

    try {
        const response = await fetch(`${BASE_URL}/trips/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name,
                description,
                departureCity: 'Lahore',
                numNights,
                minParticipants,
                departureDate,
                returnDate,
                createdBy: user.id
            })
        });

        const data = await response.json();
        if (data && data.success) {
            alert('Trip created successfully!');
            closeCreateTrip();
            loadTrips();
        } else {
            alert(data.message || 'Failed to create trip. Please try again.');
        }
    } catch (error) {
        alert('Error creating trip. Please try again.');
    }
}

async function moveToVoting(tripId) {
    if (!confirm('Are you sure you want to open voting for this trip?')) return;
    try {
        const eligibleRes = await fetch(`${BASE_URL}/trips/${tripId}/eligible`);
        const eligible = await eligibleRes.json();
        if (!eligible) {
            alert('❌ Not enough participants yet. Add more participants before opening voting.');
            return;
        }
        await fetch(`${BASE_URL}/trips/${tripId}/status?status=VOTING`, { method: 'PUT' });
        alert('✅ Voting is now open! Participants have been notified.');
        loadTrips();
    } catch(e) {
        alert('Error opening voting.');
    }
}

async function loadProgress() {
    if (!user.id) return;
    const container = document.getElementById('progress-list');
    try {
        const res = await fetch(`${BASE_URL}/trips/manager/${user.id}`);
        const trips = await res.json();

        if (!trips.length) {
            container.innerHTML = '<div style="text-align:center; color:var(--slate-400); padding:24px;">No trips found.</div>';
            return;
        }

        const statusSteps = ['PENDING_APPROVAL', 'DRAFT', 'VOTING', 'CONFIRMED', 'COMPLETED'];

        container.innerHTML = trips.map(trip => {
            const currentStep = statusSteps.indexOf(trip.status);
            return `
                <div class="panel" style="margin-bottom:16px; padding:20px 24px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                        <div style="font-size:15px; font-weight:700; color:var(--slate-900);">${trip.name}</div>
                        <span class="badge ${getBadgeClass(trip.status)}">${trip.status.replace(/_/g, ' ')}</span>
                    </div>
                    <div style="display:flex; gap:0; align-items:center;">
                        ${statusSteps.map((step, i) => `
                            <div style="display:flex; align-items:center; flex:1;">
                                <div style="width:28px; height:28px; border-radius:50%; background:${i <= currentStep ? 'var(--violet-600)' : 'var(--slate-200)'}; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                                    <span class="material-symbols-outlined" style="font-size:14px; color:${i <= currentStep ? '#fff' : 'var(--slate-400)'};">${i <= currentStep ? 'check' : 'circle'}</span>
                                </div>
                                <div style="font-size:10px; font-weight:600; color:${i <= currentStep ? 'var(--violet-600)' : 'var(--slate-400)'}; margin-left:6px; white-space:nowrap;">${step.replace(/_/g, ' ')}</div>
                                ${i < statusSteps.length - 1 ? `<div style="flex:1; height:2px; background:${i < currentStep ? 'var(--violet-600)' : 'var(--slate-200)'}; margin:0 8px;"></div>` : ''}
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');
    } catch (e) {
        container.innerHTML = '<div style="text-align:center; color:var(--slate-400); padding:24px;">Error loading progress.</div>';
    }
}

async function removeParticipant(tripId, userId) {
    if (!confirm('Are you sure you want to remove this participant?')) return;
    try {
        const res = await fetch(`${BASE_URL}/participants/remove/${tripId}/${userId}`, { method: 'DELETE' });
        const message = await res.text();
        alert(message);
        loadParticipants();
    } catch(e) {
        alert('Error removing participant.');
    }
}

async function addParticipantByEmail(tripId) {
    const email = document.getElementById(`emailInput_${tripId}`).value;
    if (!email) { alert('Please enter an email address'); return; }

    try {
        const res = await fetch(`${BASE_URL}/participants/add-by-email?tripId=${tripId}&email=${encodeURIComponent(email)}`, { method: 'POST' });
        const message = await res.text();
        alert(message);
        if (message === 'Participant added successfully') {
            document.getElementById(`emailInput_${tripId}`).value = '';
            loadParticipants();
        }
    } catch(e) {
        alert('Error adding participant.');
    }
}

async function loadParticipants() {
    if (!user.id) return;
    const container = document.getElementById('participant-list');
    try {
        const res = await fetch(`${BASE_URL}/trips/manager/${user.id}`);
        const trips = await res.json();

        if (!trips.length) {
            container.innerHTML = '<div style="text-align:center; color:var(--slate-400); padding:24px;">No trips found.</div>';
            return;
        }

        let html = '';
        for (const trip of trips) {
            const countRes = await fetch(`${BASE_URL}/participants/trip/${trip.id}/count`);
            const count = await countRes.json();
            const partRes = await fetch(`${BASE_URL}/participants/trip/${trip.id}`);
            const participants = await partRes.json();

            html += `
                <div style="padding:16px 20px; border-bottom:1px solid var(--slate-100);">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                        <div style="font-size:14px; font-weight:700; color:var(--slate-900);">${trip.name}</div>
                        <span style="font-size:12px; font-weight:600; color:var(--violet-600);">${count} participants</span>
                    </div>
                    <div style="display:flex; gap:8px; margin-bottom:12px;">
                        <input type="email" id="emailInput_${trip.id}" placeholder="Enter traveler email to add"
                               style="flex:1; padding:8px 12px; border:1.5px solid var(--slate-200);
                                      border-radius:var(--radius-md); font-size:13px;
                                      font-family:'Plus Jakarta Sans',sans-serif;"/>
                        <button onclick="addParticipantByEmail(${trip.id})"
                                style="padding:8px 16px; background:var(--violet-600); color:#fff;
                                       border:none; border-radius:var(--radius-md); font-size:12px;
                                       font-weight:700; cursor:pointer; font-family:'Plus Jakarta Sans',sans-serif;
                                       display:flex; align-items:center; gap:4px;">
                            <span class="material-symbols-outlined" style="font-size:14px;">person_add</span>
                            Add
                        </button>
                    </div>
                    ${participants.length ? participants.map(p => `
                        <div style="display:flex; align-items:center; gap:10px; padding:8px 0; border-bottom:1px solid var(--slate-50);">
                            <div style="width:32px; height:32px; border-radius:50%; background:var(--violet-100); display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; color:var(--violet-600);">U</div>
                            <div style="flex:1;">
                                <div style="font-size:13px; font-weight:600; color:var(--slate-800);">User #${p.userId}</div>
                                <div style="font-size:11px; color:var(--slate-400);">Survey: ${p.surveySubmitted ? '✓ Submitted' : '✗ Pending'} · Willing: ${p.willing ? '✓ Yes' : '✗ No'}</div>
                            </div>
                            <button onclick="removeParticipant(${trip.id}, ${p.userId})"
                                    style="padding:4px 10px; background:transparent; border:1.5px solid var(--red-200);
                                           border-radius:var(--radius-md); font-size:11px; font-weight:600;
                                           color:var(--red-600); cursor:pointer;">
                                Remove
                            </button>
                        </div>
                    `).join('') : '<div style="font-size:12px; color:var(--slate-400); padding:8px 0;">No participants yet.</div>'}
                </div>
            `;
        }
        container.innerHTML = html;
    } catch (e) {
        container.innerHTML = '<div style="text-align:center; color:var(--slate-400); padding:24px;">Error loading participants.</div>';
    }
}



let notifOpen = false;

async function loadManagerNotifications() {
    if (!user.id) return;
    try {
        const res = await fetch(`${BASE_URL}/notifications/user/${user.id}`);
        const notifications = await res.json();

        const unread = notifications.filter(n => !n.read).length;
        const badge = document.getElementById('notifBadge');
        if (badge) {
            if (unread > 0) {
                badge.style.display = 'flex';
                badge.textContent = unread > 9 ? '9+' : unread;
            } else {
                badge.style.display = 'none';
            }
        }

        const list = document.getElementById('notifList');
        if (!list) return;

        if (!notifications.length) {
            list.innerHTML = '<div style="text-align:center; color:var(--slate-400); padding:24px; font-size:13px;">No notifications</div>';
            return;
        }

        notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        list.innerHTML = notifications.slice(0, 10).map(n => `
            <div onclick="markManagerRead(${n.id})" style="padding:12px; border-radius:var(--radius-md);
                 background:${n.read ? 'transparent' : 'var(--violet-50)'};
                 margin-bottom:4px; cursor:pointer; transition:all 0.2s;">
                <div style="font-size:13px; font-weight:${n.read ? '400' : '600'};
                     color:var(--slate-800); line-height:1.4; margin-bottom:4px;">
                    ${n.message.length > 80 ? n.message.substring(0, 80) + '...' : n.message}
                </div>
                <div style="font-size:11px; color:var(--slate-400);">
                    ${new Date(n.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' })}
                </div>
            </div>
        `).join('');
    } catch(e) {
        console.error('Error loading notifications:', e);
    }
}

function toggleNotifications() {
    const dropdown = document.getElementById('notifDropdown');
    notifOpen = !notifOpen;
    dropdown.style.display = notifOpen ? 'block' : 'none';
    if (notifOpen) loadManagerNotifications();
}

async function markManagerRead(notificationId) {
    await fetch(`${BASE_URL}/notifications/read/${notificationId}`, { method: 'PUT' });
    loadManagerNotifications();
}

async function markAllManagerRead() {
    if (!user.id) return;
    const res = await fetch(`${BASE_URL}/notifications/user/${user.id}`);
    const notifications = await res.json();
    await Promise.all(
        notifications.filter(n => !n.read).map(n =>
            fetch(`${BASE_URL}/notifications/read/${n.id}`, { method: 'PUT' })
        )
    );
    loadManagerNotifications();
}

document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('notifDropdown');
    const btn = e.target.closest('.topbar-icon-btn');
    if (!btn && notifOpen) {
        notifOpen = false;
        dropdown.style.display = 'none';
    }
});



async function loadReportTrips() {
    if (!user.id) return;
    const res = await fetch(`${BASE_URL}/trips/manager/${user.id}`);
    const trips = await res.json();
    const select = document.getElementById('reportTripSelect');
    select.innerHTML = '<option value="">-- Select a trip --</option>';
    trips.forEach(t => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.name;
        select.appendChild(opt);
    });
}

async function loadReport() {
    const tripId = document.getElementById('reportTripSelect').value;
    if (!tripId) return;

    const container = document.getElementById('reportContent');
    container.innerHTML = '<div style="text-align:center; color:var(--slate-400); padding:24px;">Loading report...</div>';

    try {
        const [tripRes, prefRes, participantsRes, votesRes] = await Promise.all([
            fetch(`${BASE_URL}/trips/${tripId}`),
            fetch(`${BASE_URL}/preferences/trip/${tripId}`),
            fetch(`${BASE_URL}/participants/trip/${tripId}`),
            fetch(`${BASE_URL}/voting/results/${tripId}/1`)
        ]);

        const trip = await tripRes.json();
        const preferences = await prefRes.json();
        const participants = await participantsRes.json();
        const voteResults = await votesRes.json();

        const totalVotes = Object.values(voteResults).reduce((a, b) => a + b, 0);
        const avgBudgetMin = preferences.length ? Math.round(preferences.reduce((a, p) => a + p.budgetMin, 0) / preferences.length) : 0;
        const avgBudgetMax = preferences.length ? Math.round(preferences.reduce((a, p) => a + p.budgetMax, 0) / preferences.length) : 0;
        const avgDuration = preferences.length ? Math.round(preferences.reduce((a, p) => a + p.preferredDuration, 0) / preferences.length) : 0;
        const willingCount = participants.filter(p => p.willing).length;
        const surveyCount = participants.filter(p => p.surveySubmitted).length;

        const destRes = await fetch(`${BASE_URL}/destinations/all`);
        const destinations = await destRes.json();

        container.innerHTML = `
            <!-- Trip Overview -->
            <div class="panel" style="margin-bottom:20px; padding:24px;">
                <div style="font-size:16px; font-weight:800; color:var(--slate-900); margin-bottom:16px;">📋 Trip Overview — ${trip.name}</div>
                <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:16px;">
                    <div style="background:var(--violet-50); border-radius:var(--radius-lg); padding:16px; text-align:center;">
                        <div style="font-size:28px; font-weight:800; color:var(--violet-600);">${participants.length}</div>
                        <div style="font-size:12px; color:var(--slate-500); margin-top:4px;">Total Participants</div>
                    </div>
                    <div style="background:var(--blue-50); border-radius:var(--radius-lg); padding:16px; text-align:center;">
                        <div style="font-size:28px; font-weight:800; color:var(--blue-600);">${surveyCount}</div>
                        <div style="font-size:12px; color:var(--slate-500); margin-top:4px;">Surveys Submitted</div>
                    </div>
                    <div style="background:var(--green-100); border-radius:var(--radius-lg); padding:16px; text-align:center;">
                        <div style="font-size:28px; font-weight:800; color:var(--green-700);">${willingCount}</div>
                        <div style="font-size:12px; color:var(--slate-500); margin-top:4px;">Willing to Go</div>
                    </div>
                </div>
            </div>

            <!-- Preference Summary -->
            <div class="panel" style="margin-bottom:20px; padding:24px;">
                <div style="font-size:16px; font-weight:800; color:var(--slate-900); margin-bottom:16px;">📊 Preference Summary</div>
                ${preferences.length === 0 ? '<div style="color:var(--slate-400); font-size:13px;">No preferences submitted yet.</div>' : `
                <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; margin-bottom:16px;">
                    <div style="background:var(--slate-50); border-radius:var(--radius-lg); padding:16px;">
                        <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--slate-400); margin-bottom:6px;">Avg Budget Range</div>
                        <div style="font-size:15px; font-weight:800; color:var(--slate-900);">PKR ${avgBudgetMin.toLocaleString()} — ${avgBudgetMax.toLocaleString()}</div>
                    </div>
                    <div style="background:var(--slate-50); border-radius:var(--radius-lg); padding:16px;">
                        <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--slate-400); margin-bottom:6px;">Avg Preferred Duration</div>
                        <div style="font-size:15px; font-weight:800; color:var(--slate-900);">${avgDuration} Nights</div>
                    </div>
                    <div style="background:var(--slate-50); border-radius:var(--radius-lg); padding:16px;">
                        <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:var(--slate-400); margin-bottom:6px;">Responses Collected</div>
                        <div style="font-size:15px; font-weight:800; color:var(--slate-900);">${preferences.length} of ${participants.length}</div>
                    </div>
                </div>
                <div style="font-size:13px; font-weight:700; color:var(--slate-700); margin-bottom:8px;">Activities Mentioned:</div>
                <div style="display:flex; flex-wrap:wrap; gap:6px;">
                    ${[...new Set(preferences.map(p => p.preferredActivities).filter(Boolean))].map(a => `
                        <span style="background:var(--violet-100); color:var(--violet-700); font-size:12px; font-weight:600; padding:4px 12px; border-radius:20px;">${a}</span>
                    `).join('')}
                </div>`}
            </div>

            <!-- Voting Results -->
            <div class="panel" style="margin-bottom:20px; padding:24px;">
                <div style="font-size:16px; font-weight:800; color:var(--slate-900); margin-bottom:16px;">🗳️ Voting Results</div>
                ${totalVotes === 0 ? '<div style="color:var(--slate-400); font-size:13px;">No votes cast yet.</div>' :
                Object.entries(voteResults).sort((a, b) => b[1] - a[1]).map(([destId, votes]) => {
                    const dest = destinations.find(d => d.id === parseInt(destId));
                    const pct = Math.round((votes / totalVotes) * 100);
                    return `
                        <div style="margin-bottom:12px;">
                            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                                <span style="font-size:13px; font-weight:700; color:var(--slate-800);">${dest ? dest.name : 'Unknown'}</span>
                                <span style="font-size:13px; font-weight:700; color:var(--violet-600);">${votes} votes (${pct}%)</span>
                            </div>
                            <div style="height:8px; background:var(--slate-100); border-radius:999px; overflow:hidden;">
                                <div style="height:100%; width:${pct}%; background:var(--violet-600); border-radius:999px;"></div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>

            <!-- Expense Summary -->
            <div class="panel" style="padding:24px;">
                <div style="font-size:16px; font-weight:800; color:var(--slate-900); margin-bottom:16px;">💸 Expense Summary</div>
                <div id="expenseSummaryContent">
                    <div style="color:var(--slate-400); font-size:13px;">Loading expenses...</div>
                </div>
            </div>
        `;

      
        try {
            const [expRes, usersRes] = await Promise.all([
                fetch(`${BASE_URL}/expenses/trip/${tripId}/summary`),
                fetch(`${BASE_URL}/admin/users`)
            ]);
            const expSummary = await expRes.json();
            const users = await usersRes.json();

            const expContainer = document.getElementById('expenseSummaryContent');

            if (!Object.keys(expSummary).length) {
                expContainer.innerHTML = '<div style="color:var(--slate-400); font-size:13px;">No expenses recorded yet.</div>';
            } else {
                const totalExpenses = Object.values(expSummary).reduce((a, b) => a + b, 0);
                expContainer.innerHTML = `
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; padding:12px 16px; background:var(--violet-50); border-radius:var(--radius-lg);">
                        <div style="font-size:13px; font-weight:700; color:var(--slate-700);">Total Group Expenses</div>
                        <div style="font-size:20px; font-weight:800; color:var(--violet-600);">PKR ${totalExpenses.toLocaleString()}</div>
                    </div>
                    ${Object.entries(expSummary).map(([userId, total]) => {
                        const u = users.find(u => u.id === parseInt(userId));
                        const pct = Math.round((total / totalExpenses) * 100);
                        return `
                            <div style="display:flex; align-items:center; justify-content:space-between;
                                 padding:12px 0; border-bottom:1px solid var(--slate-100);">
                                <div style="display:flex; align-items:center; gap:10px;">
                                    <div style="width:32px; height:32px; background:var(--violet-100); border-radius:50%;
                                         display:flex; align-items:center; justify-content:center; font-size:13px;
                                         font-weight:700; color:var(--violet-600);">
                                        ${u ? u.fullName.charAt(0).toUpperCase() : '?'}
                                    </div>
                                    <div>
                                        <div style="font-size:13px; font-weight:600; color:var(--slate-800);">${u ? u.fullName : 'Unknown User'}</div>
                                        <div style="font-size:11px; color:var(--slate-400);">${pct}% of total</div>
                                    </div>
                                </div>
                                <div style="font-size:15px; font-weight:800; color:var(--violet-600);">PKR ${total.toLocaleString()}</div>
                            </div>
                        `;
                    }).join('')}
                `;
            }
        } catch(e) {
            console.error('Error loading expense summary:', e);
            document.getElementById('expenseSummaryContent').innerHTML = '<div style="color:var(--slate-400); font-size:13px;">Could not load expenses.</div>';
        }

    } catch(e) {
        container.innerHTML = '<div style="text-align:center; color:var(--red-500); padding:24px;">Error loading report.</div>';
        console.error(e);
    }
}