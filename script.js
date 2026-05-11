let unreadCount = 0;
let requests = [
    { id: 1, type: 'O+', hospital: 'Cebu Doctors Hospital', location: 'Cebu City', urgent: true, note: 'Surgery emergency.' },
    { id: 2, type: 'A+', hospital: 'St. Luke\'s Medical Center', location: 'Quezon City', urgent: false, note: 'Routine restock.' }
];

function handleLogin() {
    const user = document.getElementById('username').value;
    const role = document.getElementById('login-role').value;
    if(!user) return;

    document.getElementById('login-page').style.display = 'none';
    document.querySelectorAll('.bottom-nav').forEach(n => n.style.display = 'none');
    
    const header = document.getElementById('app-header');
    const saveBtn = document.getElementById('profile-save-btn');

    if(role === 'Donor') {
        document.getElementById('nav-donor').style.display = 'flex';
        header.style.background = 'var(--primary-red)';
        saveBtn.style.background = 'var(--primary-red)';
        document.getElementById('display-name').innerText = user;
        document.getElementById('p-name').value = user;
        showPage('dashboard-page');
    } else if(role === 'Hospital') {
        document.getElementById('nav-hospital').style.display = 'flex';
        header.style.background = 'var(--hospital-blue)';
        document.getElementById('h-prof-name').value = user; 
        showPage('hospital-dashboard');
    } else {
        document.getElementById('nav-admin').style.display = 'flex';
        header.style.background = 'var(--admin-purple)';
        document.getElementById('a-prof-name').value = user; 
        showPage('admin-dashboard');
    }
    
    addNotification('Login', `Signed in as ${role}`);
}

function showPage(id, navEl = null) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if(navEl) {
        const nav = navEl.parentElement;
        nav.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        navEl.classList.add('active');
    }
    if(id === 'notify-page') { unreadCount = 0; updateBadge(); }
    if(id === 'search-page') applyFilters();
}

function triggerModal(title, msg, icon = 'fa-check-circle', showApply = false, reqId = null) {
    const modal = document.getElementById('custom-modal');
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-msg').innerText = msg;
    document.getElementById('modal-icon-container').innerHTML = `<i class="fas ${icon}"></i>`;
    const actionContainer = document.getElementById('modal-actions');
    if(showApply) {
        actionContainer.innerHTML = `<button class="btn" onclick="submitApplication(${reqId})">Apply to Donate</button><p onclick="closeModal()" style="margin-top:10px; color:var(--gray); cursor:pointer;">Cancel</p>`;
    } else {
        actionContainer.innerHTML = `<button class="btn" onclick="closeModal()">Done</button>`;
    }
    modal.style.display = 'flex';
}

function closeModal() { document.getElementById('custom-modal').style.display = 'none'; }

function addNotification(title, message) {
    const list = document.getElementById('notification-list');
    const item = document.createElement('div');
    item.className = 'card';
    item.innerHTML = `<strong>${title}</strong><p style="font-size:0.85rem; color:var(--gray);">${message}</p>`;
    list.prepend(item);
    if(!document.getElementById('notify-page').classList.contains('active')) { unreadCount++; updateBadge(); }
}

function updateBadge() {
    const b = document.getElementById('notif-badge');
    b.innerText = unreadCount;
    b.style.display = unreadCount > 0 ? 'block' : 'none';
}

function clearNotifications() { document.getElementById('notification-list').innerHTML = '<p class="empty-state">No notifications.</p>'; }

function saveProfile() {
    const blood = document.getElementById('p-blood').value;
    document.getElementById('display-blood').innerText = blood;
    triggerModal('Profile Saved', 'Details updated successfully.');
    addNotification('Profile', 'You updated your personal information.');
}

function saveHospitalProfile() {
    triggerModal('Facility Saved', 'Hospital settings updated successfully.', 'fa-hospital-user');
    addNotification('System', 'Hospital profile has been updated.');
}

function saveAdminProfile() {
    triggerModal('Security Updated', 'Admin preferences have been saved securely.', 'fa-shield-check');
    addNotification('Security', 'Admin profile preferences updated.');
}

function applyFilters() {
    const blood = document.getElementById('filter-blood').value;
    const loc = document.getElementById('search-loc').value.toLowerCase();
    const container = document.getElementById('request-list');
    const filtered = requests.filter(r => (blood === 'All' || r.type === blood) && r.location.toLowerCase().includes(loc));
    container.innerHTML = filtered.map(r => `
        <div class="card flex-between" onclick="viewRequestDetails(${r.id})">
            <div>${r.urgent ? '<span class="urgent-tag">URGENT</span>' : ''}<h4>${r.hospital}</h4><p style="font-size:0.8rem; color:var(--gray);">${r.location}</p></div>
            <div class="blood-badge">${r.type}</div>
        </div>
    `).join('') || '<p class="empty-state">No results in Philippines.</p>';
}

function viewRequestDetails(id) {
    const r = requests.find(req => req.id === id);
    triggerModal(`${r.type} Request`, `Hospital: ${r.hospital}\nNote: ${r.note}`, 'fa-hospital', true, id);
}

function submitApplication(id) {
    closeModal();
    setTimeout(() => {
        triggerModal('Response Sent!', 'The hospital will reach out to your contact number soon.', 'fa-paper-plane');
        addNotification('Application', 'You sent a donation interest to the hospital.');
    }, 400);
}

function processBooking() {
    const date = document.getElementById('book-date').value;
    if(!date) return triggerModal('Error', 'Please select a date.', 'fa-calendar-times');
    triggerModal('Booking Success', `Confirmed for ${date}.`, 'fa-calendar-check');
    addNotification('Booking', `Schedule set for ${date}.`);
}

function renderAlerts() {
    const container = document.getElementById('alert-container');
    if(!container) return;
    container.innerHTML = requests.filter(r => r.urgent).map(r => `
        <div class="card" style="border-left: 5px solid var(--primary-red);">
            <p><strong>Emergency:</strong> ${r.type} needed at ${r.hospital}</p>
            <button class="btn" style="padding: 8px; font-size: 0.8rem; margin-top: 10px;" onclick="viewRequestDetails(${r.id})">Respond Now</button>
        </div>
    `).join('');
}

function addHospitalRequest() {
    const type = document.getElementById('h-req-type').value;
    const note = document.getElementById('h-req-note').value;
    const hospitalName = document.getElementById('h-prof-name').value; 
    const hospitalLocation = document.getElementById('h-prof-location').value;
    
    requests.unshift({ id: Date.now(), type, hospital: hospitalName, location: hospitalLocation, urgent: true, note });
    triggerModal('Broadcast Sent', 'Your request is now visible to all donors.', 'fa-broadcast-tower');
    document.getElementById('h-req-note').value = '';
}

renderAlerts();
clearNotifications();