// 1. THE MOCK DATABASE
let citizens = {
    "CAT-001": { name: "Juan Dela Cruz", brgy: "Brgy. Dalakit", health: "Valid", fire: "Pending", evac: "Safe" },
    "CAT-002": { name: "Maria Clara", brgy: "Brgy. Macagtas", health: "Expired", fire: "Passed", evac: "Safe" },
    "CAT-003": { name: "Andres Bonifacio", brgy: "Brgy. Cawayan", health: "Valid", fire: "Passed", evac: "Safe" }
};

let rhuRequests = [];
let bfpRequests = [];

let advisories = [
    { date: "April 18, 2026", type: "Low Pressure Area", details: "Expected to enter PAR, potential heavy rains in Northern Samar.", status: "Expected" },
    { date: "April 10, 2026", type: "Localized Thunderstorm", details: "Heavy rain warning for Brgy. Dalakit and Macagtas.", status: "Lifted" },
    { date: "March 25, 2026", type: "Gale Warning", details: "Small seacrafts prohibited from sailing off the coast of Catarman.", status: "Lifted" }
];

let currentRhuId = null;
let currentBfpId = null;

// 2. AUTHENTICATION & ROLE SWITCHER
function attemptRoleSwitch() {
    const role = document.getElementById('role-selector').value;
    if (role === 'admin') {
        document.getElementById('login-overlay').classList.remove('d-none');
        document.getElementById('admin-username').value = ''; 
        document.getElementById('admin-password').value = ''; 
        document.getElementById('login-error').classList.add('d-none');
    } else {
        grantCitizenAccess();
    }
}

function cancelLogin() {
    document.getElementById('login-overlay').classList.add('d-none');
    document.getElementById('role-selector').value = 'citizen'; 
    grantCitizenAccess();
}

function verifyLogin() {
    const user = document.getElementById('admin-username').value;
    const pass = document.getElementById('admin-password').value;
    
    if (user === 'admin' && pass === 'admin123') {
        document.getElementById('login-overlay').classList.add('d-none');
        grantAdminAccess();
    } else {
        document.getElementById('login-error').classList.remove('d-none');
    }
}

function grantAdminAccess() {
    document.querySelectorAll('.role-view').forEach(el => el.classList.remove('active-role'));
    document.querySelectorAll('.admin-view').forEach(el => el.classList.add('active-role'));
    document.getElementById('admin-banner').classList.add('active');
    renderTable(); 
    renderPendingRequests();
    renderAdvisories();
}

function grantCitizenAccess() {
    document.querySelectorAll('.role-view').forEach(el => el.classList.remove('active-role'));
    document.querySelectorAll('.citizen-view').forEach(el => el.classList.add('active-role'));
    document.getElementById('admin-banner').classList.remove('active');
    renderAdvisories();
}

// 3. CITIZEN LOGIC (Submitting Requests)
function submitRhuRequest() {
    const id = document.getElementById('rhu-cit-id').value.trim().toUpperCase();
    const type = document.getElementById('rhu-cit-type').value;
    if (!id) return alert("Please enter a Citizen ID");
    
    rhuRequests.push({ id: id, type: type, status: "Pending Review" });
    alert("Request successfully submitted to the RHU Admin Panel.");
    document.getElementById('rhu-cit-id').value = ''; 
}

function submitBfpRequest() {
    const id = document.getElementById('bfp-cit-id').value.trim().toUpperCase();
    const name = document.getElementById('bfp-cit-name').value.trim();
    if (!id || !name) return alert("Please enter both ID and Business Name");
    
    bfpRequests.push({ id: id, name: name, status: "Awaiting Schedule" });
    alert("Inspection request routed to BFP Catarman.");
    document.getElementById('bfp-cit-id').value = '';
    document.getElementById('bfp-cit-name').value = '';
}

// 4. ADMIN RENDER LOGIC
function renderTable() {
    const tbody = document.getElementById('db-table-body');
    tbody.innerHTML = '';
    for (const [id, data] of Object.entries(citizens)) {
        let evacBadge = data.evac === " EVACUATE NOW" ? "bg-danger" : "bg-secondary";
        let healthText = data.health === "Valid" ? "text-success fw-bold" : "text-warning fw-bold";
        let fireText = data.fire === "Passed" ? "text-success fw-bold" : "text-danger fw-bold";
        
        tbody.innerHTML += `
            <tr>
                <td class="text-primary fw-bold">${id}</td>
                <td>${data.name}</td>
                <td>${data.brgy}</td>
                <td class="${healthText}">${data.health}</td>
                <td class="${fireText}">${data.fire}</td>
                <td><span class="badge ${evacBadge}">${data.evac}</span></td>
            </tr>
        `;
    }
}

function renderPendingRequests() {
    const rhuTbody = document.getElementById('rhu-pending-table');
    if (rhuRequests.length === 0) {
        rhuTbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">No pending requests</td></tr>`;
    } else {
        rhuTbody.innerHTML = rhuRequests.map(req => `
            <tr>
                <td class="fw-bold">${req.id}</td>
                <td>${req.type}</td>
                <td><span class="badge bg-warning text-dark">${req.status}</span></td>
                <td><button class="btn btn-sm btn-outline-success" onclick="autoPullRHU('${req.id}')">Review</button></td>
            </tr>`).join('');
    }

    const bfpTbody = document.getElementById('bfp-pending-table');
    if (bfpRequests.length === 0) {
        bfpTbody.innerHTML = `<tr><td colspan="4" class="text-center text-muted">No pending requests</td></tr>`;
    } else {
        bfpTbody.innerHTML = bfpRequests.map(req => `
            <tr>
                <td class="fw-bold">${req.id}</td>
                <td>${req.name}</td>
                <td><span class="badge bg-warning text-dark">${req.status}</span></td>
                <td><button class="btn btn-sm btn-outline-warning text-dark" onclick="autoPullBFP('${req.id}')">Review</button></td>
            </tr>`).join('');
    }
}

function renderAdvisories() {
    const citList = document.getElementById('citizen-advisories-list');
    const adminTable = document.getElementById('admin-advisories-table');

    citList.innerHTML = advisories.map(adv => `
        <li class="list-group-item d-flex justify-content-between align-items-start">
            <div>
                <h6 class="mb-0 fw-bold">${adv.type}</h6>
                <small class="text-muted d-block mb-1">${adv.details}</small>
                <small class="text-secondary fw-bold" style="font-size: 0.70rem;">${adv.date}</small>
            </div>
            <span class="badge ${adv.status === 'Expected' ? 'bg-warning text-dark' : 'bg-secondary'}">${adv.status}</span>
        </li>
    `).join('');

    adminTable.innerHTML = advisories.map(adv => `
        <tr>
            <td class="text-nowrap small text-muted">${adv.date}</td>
            <td class="fw-bold">${adv.type}</td>
            <td>${adv.details}</td>
            <td><span class="badge ${adv.status === 'Expected' ? 'bg-warning text-dark' : 'bg-secondary'}">${adv.status}</span></td>
        </tr>
    `).join('');
}

function autoPullRHU(citizenId) {
    document.getElementById('rhu-id').value = citizenId;
    searchRHU();
}

function autoPullBFP(citizenId) {
    document.getElementById('bfp-id').value = citizenId;
    searchBFP();
}

// 5. CITIZEN LOGIC (My Profile)
function searchMyProfile() {
    const input = document.getElementById('citizen-search-id').value.trim();
    const upperInput = input.toUpperCase();
    const resultBox = document.getElementById('my-profile-result');
    
    let foundId = null;

    if (citizens[upperInput]) {
        foundId = upperInput;
    } 
    else {
        for (const [id, data] of Object.entries(citizens)) {
            if (data.name.toLowerCase() === input.toLowerCase()) {
                foundId = id;
                break; 
            }
        }
    }

    if (foundId) {
        const data = citizens[foundId]; 
        document.getElementById('my-name').textContent = data.name;
        document.getElementById('my-brgy').textContent = data.brgy;
        
        document.getElementById('my-health').textContent = data.health;
        document.getElementById('my-health').className = data.health === 'Valid' ? 'badge bg-success' : 'badge bg-warning text-dark';
        
        document.getElementById('my-fire').textContent = data.fire;
        document.getElementById('my-fire').className = data.fire === 'Passed' ? 'badge bg-success' : 'badge bg-danger';
        
        document.getElementById('my-evac').textContent = data.evac;
        document.getElementById('my-evac').className = data.evac === 'Safe' ? 'badge bg-success' : 'badge bg-danger';
        
        resultBox.classList.remove('d-none');
    } else {
        alert("Record not found. Please ensure you entered your exact LGU ID or Full Name.");
        resultBox.classList.add('d-none');
    }
}

// 6. MODULE SWITCHER
function switchModule(viewId, btnElement) {
    document.querySelectorAll('.module-view').forEach(v => v.classList.remove('active-module'));
    
    // Updated to target the new .nav-link buttons
    document.querySelectorAll('.nav-link').forEach(b => { 
        b.classList.remove('active'); 
        b.classList.remove('text-white'); 
    });
    
    document.getElementById(viewId).classList.add('active-module');
    btnElement.classList.add('active');
    btnElement.classList.add('text-white');
    
    document.querySelectorAll('.alert-success, .alert-danger:not(#citizen-mdrrmo-broadcast)').forEach(a => a.classList.add('d-none'));
    
    if(document.getElementById('role-selector').value === 'admin') {
        renderTable();
        renderPendingRequests();
    }
}

// ADMIN MDRRMO
function triggerEvacuation() {
    const brgyText = document.getElementById('mdrrmo-brgy').options[document.getElementById('mdrrmo-brgy').selectedIndex].text;
    for (let id in citizens) { if (citizens[id].brgy === brgyText) citizens[id].evac = " EVACUATE NOW"; }
    document.getElementById('mdrrmo-alert').innerHTML = ` EMERGENCY OVERRIDE: Alert pushed to ${brgyText}!`;
    document.getElementById('mdrrmo-alert').classList.remove('d-none');
    document.getElementById('citizen-mdrrmo-broadcast').innerHTML = ` <strong>URGENT:</strong> Evacuation order issued for ${brgyText}!`;
    document.getElementById('citizen-mdrrmo-broadcast').className = 'text-danger fw-bold mb-0';
    renderTable(); 
}

function submitNewWarning() {
    const dateInput = document.getElementById('new-warning-date').value;
    const type = document.getElementById('new-warning-type').value.trim();
    const details = document.getElementById('new-warning-details').value.trim();
    const status = document.getElementById('new-warning-status').value;

    if (!dateInput || !type || !details) {
        return alert("Please fill out all fields before saving.");
    }

    const dateObj = new Date(dateInput);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = dateObj.toLocaleDateString('en-US', options);

    advisories.unshift({
        date: formattedDate,
        type: type,
        details: details,
        status: status
    });

    const modalEl = document.getElementById('addWarningModal');
    const modalInstance = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
    modalInstance.hide();

    document.getElementById('new-warning-date').value = '';
    document.getElementById('new-warning-type').value = '';
    document.getElementById('new-warning-details').value = '';
    document.getElementById('new-warning-status').value = 'Expected';

    renderAdvisories();
}

// ADMIN RHU
function searchRHU() {
    const id = document.getElementById('rhu-id').value.trim().toUpperCase();
    const resultCard = document.getElementById('rhu-result');
    if (citizens[id]) {
        currentRhuId = id;
        document.getElementById('rhu-name').textContent = citizens[id].name;
        document.getElementById('rhu-status').textContent = citizens[id].health;
        document.getElementById('rhu-status').className = citizens[id].health === "Valid" ? "badge bg-success fs-6" : "badge bg-warning text-dark fs-6";
        resultCard.classList.remove('d-none');
    } else {
        alert("Error: ID not found.");
    }
}

function updateHealth() {
    if (currentRhuId) {
        citizens[currentRhuId].health = "Valid";
        document.getElementById('rhu-status').textContent = "Valid";
        document.getElementById('rhu-status').className = "badge bg-success fs-6";
        document.getElementById('rhu-alert').textContent = " Health Clearance synced to Database.";
        document.getElementById('rhu-alert').classList.remove('d-none');
        
        rhuRequests = rhuRequests.filter(req => req.id !== currentRhuId);
        renderPendingRequests();
        renderTable(); 
    }
}

// ADMIN BFP
function searchBFP() {
    const id = document.getElementById('bfp-id').value.trim().toUpperCase();
    const resultCard = document.getElementById('bfp-result');
    if (citizens[id]) {
        currentBfpId = id;
        document.getElementById('bfp-name').textContent = citizens[id].name;
        document.getElementById('bfp-brgy').textContent = citizens[id].brgy;
        document.getElementById('bfp-status').textContent = citizens[id].fire;
        document.getElementById('bfp-status').className = citizens[id].fire === "Passed" ? "badge bg-success fs-6" : "badge bg-danger fs-6";
        resultCard.classList.remove('d-none');
    } else {
        alert("Error: ID not found.");
    }
}

function updateFire() {
    if (currentBfpId) {
        citizens[currentBfpId].fire = "Passed";
        document.getElementById('bfp-status').textContent = "Passed";
        document.getElementById('bfp-status').className = "badge bg-success fs-6";
        document.getElementById('bfp-alert').textContent = " Inspection approved and synced.";
        document.getElementById('bfp-alert').classList.remove('d-none');
        
        bfpRequests = bfpRequests.filter(req => req.id !== currentBfpId);
        renderPendingRequests();
        renderTable(); 
    }
}

// INITIALIZE DATA ON LOAD
renderAdvisories();