// app.js - Community Issue Reporter (front-end only)
// Author: You (Vibathon) - quick demo

const photoInput = document.getElementById('photoInput');
const photoPreview = document.getElementById('photoPreview');
const getLocationBtn = document.getElementById('getLocationBtn');
const locationTxt = document.getElementById('locationTxt');
const reportForm = document.getElementById('reportForm');
const submissionsList = document.getElementById('submissionsList');
const saveLocalBtn = document.getElementById('saveLocalBtn');

let currentImageData = null;
let currentLocation = null;

// Load saved submissions from localStorage
function loadSubmissions() {
    const data = JSON.parse(localStorage.getItem('submissions') || '[]');
    submissionsList.innerHTML = '';
    data.reverse().forEach((s, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `<div>
      <div><strong>${s.issueType}</strong> · ${s.severity}</div>
      <div class="meta">${s.address || (s.lat && s.lon ? `${s.lat.toFixed(4)}, ${s.lon.toFixed(4)}` : '')} · ${new Date(s.time).toLocaleString()}</div>
    </div>
    <div>
      <button onclick='downloadSaved(${idx})'>Download</button>
    </div>`;
        submissionsList.appendChild(li);
    });
}
loadSubmissions();

// Photo preview
photoInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {

        // Reset preferences (clear landing skip and theme)
        function resetPreferences() {
            try {
                localStorage.removeItem('skipLanding');
                localStorage.removeItem('theme');
                // remove applied attributes
                document.documentElement.removeAttribute('data-theme');
                document.body.removeAttribute('data-theme');
            } catch (e) { }
            // reload current page to apply changes
            location.reload();
        }

        // expose to global for inline footer link
        window.resetPreferences = resetPreferences;
        currentImageData = ev.target.result;
        photoPreview.innerHTML = `<img src="${currentImageData}" alt="issue photo">`;
    };
    reader.readAsDataURL(file);
});

// Get location
getLocationBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
        alert('Geolocation not supported.');
        return;
    }
    locationTxt.textContent = 'Getting location...';
    navigator.geolocation.getCurrentPosition(async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        currentLocation = { lat, lon };
        // Try reverse geocoding using OpenStreetMap Nominatim (client-side)
        try {
            const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
            const res = await fetch(url);
            const j = await res.json();
            const address = j.display_name || '';
            locationTxt.textContent = `Location: ${address}`;
            currentLocation.address = address;
        } catch (err) {
            locationTxt.textContent = `Location: ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        }
    }, (err) => {
        locationTxt.textContent = 'Location permission denied or unavailable';
        console.error(err);
    }, { enableHighAccuracy: true, timeout: 10000 });
});

// Generate PDF via jsPDF
reportForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const issueType = document.getElementById('issueType').value;
    const severity = document.getElementById('severity').value;
    const description = document.getElementById('description').value;
    const name = document.getElementById('reporterName').value;
    const contact = document.getElementById('contact').value;
    const time = new Date().toISOString();

    if (!issueType) {
        alert('Please select an issue type.');
        return;
    }

    // Create jsPDF doc
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text('Community Issue Report', 14, 18);
    doc.setFontSize(11);
    doc.text(`Issue: ${issueType}`, 14, 30);
    doc.text(`Severity: ${severity}`, 14, 36);
    doc.text(`Time: ${new Date(time).toLocaleString()}`, 14, 42);
    if (name) doc.text(`Reported by: ${name}`, 14, 48);
    if (contact) doc.text(`Contact: ${contact}`, 14, 54);
    let y = 66;
    doc.setFontSize(10);
    doc.text('Description:', 14, y);
    doc.setFontSize(9);
    const split = doc.splitTextToSize(description || 'No description provided', 180);
    doc.text(split, 14, y + 6);

    y = y + 6 + (split.length * 6);
    if (currentLocation) {
        doc.setFontSize(10);
        doc.text(`Location: ${currentLocation.address || `${currentLocation.lat}, ${currentLocation.lon}`}`, 14, y + 6);
        y += 12;
    }

    // Add image if present (scale down)
    if (currentImageData) {
        try {
            // Add image at bottom area; adjust size
            const imgProps = doc.getImageProperties(currentImageData);
            const pdfWidth = doc.internal.pageSize.getWidth() - 28;
            const ratio = imgProps.width / imgProps.height;
            const imgHeight = pdfWidth / ratio;
            doc.addImage(currentImageData, 'JPEG', 14, y + 6, pdfWidth, imgHeight);
        } catch (err) {
            console.error('Image add failed', err);
        }
    }

    doc.save(`issue-report-${Date.now()}.pdf`);
});

// Save locally (localStorage)
saveLocalBtn.addEventListener('click', () => {
    const issueType = document.getElementById('issueType').value;
    const severity = document.getElementById('severity').value;
    const description = document.getElementById('description').value;
    const name = document.getElementById('reporterName').value;
    const contact = document.getElementById('contact').value;
    const time = Date.now();
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    submissions.push({
        issueType, severity, description, name, contact, time,
        image: currentImageData,
        lat: currentLocation?.lat, lon: currentLocation?.lon, address: currentLocation?.address
    });
    localStorage.setItem('submissions', JSON.stringify(submissions));
    alert('Saved locally. Use the list to download later.');
    loadSubmissions();
});

// Download saved submission (index from reverse)
window.downloadSaved = function (reverseIndex) {
    const submissions = JSON.parse(localStorage.getItem('submissions') || '[]');
    if (!submissions.length) return alert('No saved submissions');
    const idx = submissions.length - 1 - reverseIndex; // because list displayed reversed
    const s = submissions[idx];
    // Create PDF similar to generate flow
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Community Issue Report', 14, 18);
    doc.setFontSize(11);
    doc.text(`Issue: ${s.issueType}`, 14, 30);
    doc.text(`Severity: ${s.severity}`, 14, 36);
    doc.text(`Time: ${new Date(s.time).toLocaleString()}`, 14, 42);
    if (s.name) doc.text(`Reported by: ${s.name}`, 14, 48);
    if (s.contact) doc.text(`Contact: ${s.contact}`, 14, 54);
    let y = 66;
    doc.setFontSize(10);
    doc.text('Description:', 14, y);
    doc.setFontSize(9);
    const split = doc.splitTextToSize(s.description || 'No description provided', 180);
    doc.text(split, 14, y + 6);
    y = y + 6 + (split.length * 6);
    if (s.address || (s.lat && s.lon)) {
        doc.setFontSize(10);
        doc.text(`Location: ${s.address || `${s.lat}, ${s.lon}`}`, 14, y + 6);
    }
    if (s.image) {
        try {
            const imgProps = doc.getImageProperties(s.image);
            const pdfWidth = doc.internal.pageSize.getWidth() - 28;
            const ratio = imgProps.width / imgProps.height;
            const imgHeight = pdfWidth / ratio;
            doc.addImage(s.image, 'JPEG', 14, y + 12, pdfWidth, imgHeight);
        } catch (err) { console.error(err); }
    }
    doc.save(`saved-issue-${s.time}.pdf`);
};

// --- Theme (dark mode) handling ---
function applyTheme(theme) {
    try {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            document.body.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
            document.body.removeAttribute('data-theme');
        }
        localStorage.setItem('theme', theme || 'light');
        const btn = document.getElementById('themeToggle');
        if (btn) {
            const pressed = theme === 'dark';
            btn.setAttribute('aria-pressed', String(pressed));
            btn.textContent = pressed ? '☀️' : '🌙';
        }
    } catch (e) {/* ignore */ }
}

// try to initialize theme on load
try {
    const saved = localStorage.getItem('theme');
    if (saved) { applyTheme(saved); }
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) { applyTheme('dark'); }
} catch (e) { }

// wire the toggle (if present)
const themeBtn = document.getElementById('themeToggle');
if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        applyTheme(isDark ? 'light' : 'dark');
    });
}

