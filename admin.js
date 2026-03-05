document.addEventListener('DOMContentLoaded', () => {
    // Reference scriptURL from settings or define it directly here
    // Change this to match your deployed Google Web App URL exactly
    const scriptURL = 'https://script.google.com/macros/s/AKfycby8oG7S6CUV7YTEUshpA2nV-i4Xtd5A-DKJUngFdtPbrTzT08K28irN4WlO2CKQQTqQlw/exec';

    // DOM Elements
    const totalCountEl = document.getElementById('totalCount');
    const keralaCountEl = document.getElementById('keralaCount');
    const otherStateCountEl = document.getElementById('otherStateCount');

    const tableBody = document.getElementById('tableBody');
    const searchInput = document.getElementById('searchInput');
    const refreshBtn = document.getElementById('refreshBtn');

    const downloadKeralaCSVBtn = document.getElementById('downloadKeralaCSVBtn');
    const downloadKeralaVCFBtn = document.getElementById('downloadKeralaVCFBtn');
    const clearDataBtn = document.getElementById('clearDataBtn');

    // Modal Elements
    const confirmModal = document.getElementById('confirmModal');
    const cancelClearBtn = document.getElementById('cancelClearBtn');
    const confirmClearBtn = document.getElementById('confirmClearBtn');

    // Notifications
    const notification = document.getElementById('notification');
    const notifyMsg = document.getElementById('notify-msg');

    // Global Data Store
    let allData = [];

    // Init
    fetchData();

    // -- Event Listeners --

    refreshBtn.addEventListener('click', fetchData);

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        renderTable(allData, searchTerm);
    });

    downloadKeralaCSVBtn.addEventListener('click', () => {
        const keralaData = allData.filter(row => row.state && row.state.toLowerCase().includes('kerala'));
        if (keralaData.length === 0) {
            showNotification('No Kerala data available to download', 'error');
            return;
        }
        downloadCSV(keralaData);
    });

    downloadKeralaVCFBtn.addEventListener('click', () => {
        const keralaData = allData.filter(row => row.state && row.state.toLowerCase().includes('kerala'));
        if (keralaData.length === 0) {
            showNotification('No Kerala data available to download', 'error');
            return;
        }
        downloadVCF(keralaData);
    });

    clearDataBtn.addEventListener('click', () => {
        confirmModal.classList.remove('hidden');
    });

    cancelClearBtn.addEventListener('click', () => {
        confirmModal.classList.add('hidden');
    });

    confirmClearBtn.addEventListener('click', clearAllData);

    // -- Functions --

    async function fetchData() {
        setTableLoading(true);
        refreshBtn.innerHTML = '<i class="fa-solid fa-rotate fa-spin"></i> Refreshing...';

        // Use JSONP to bypass CORS issues on Google Scripts
        const scriptId = 'google-jsonp-' + Date.now();
        const script = document.createElement('script');

        // Define a global callback function for this request
        window.googleAppCallback = function (result) {
            // Clean up the script tag
            const s = document.getElementById(scriptId);
            if (s) s.remove();

            refreshBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Refresh Data';

            if (result && result.result === 'success') {
                processData(result.data);
                showNotification('Data refreshed successfully');
            } else {
                console.error('API Error:', result ? result.error : 'Unknown error');
                showErrorInTable();
            }
        };

        // Handle script load errors (e.g. network fail or script blocked)
        script.onerror = function () {
            const s = document.getElementById(scriptId);
            if (s) s.remove();
            refreshBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Refresh Data';
            showErrorInTable();
        };

        script.id = scriptId;
        // Append callback parameter so the Google Script knows to wrap the JSON
        script.src = scriptURL + '?callback=googleAppCallback';
        document.body.appendChild(script);
    }

    function showErrorInTable() {
        tableBody.innerHTML = `<tr><td colspan="6" class="text-center" style="color: var(--danger); padding:2rem;">Failed to load data. Ensure your Apps Script URL is correct and deployed as 'Anyone'.</td></tr>`;
        showNotification('Failed to fetch data completely', 'error');
    }

    function processData(rawData) {
        if (!rawData || rawData.length === 0) {
            allData = [];
            updateStats();
            renderTable([]);
            return;
        }

        // Remove Header row if present
        let dataRows = rawData;

        // Detect if first row is headers (e.g. contains 'timestamp' or 'name')
        const firstRowString = rawData[0].join('').toLowerCase();
        if (firstRowString.includes('timestamp') || firstRowString.includes('name')) {
            dataRows = rawData.slice(1);
        }

        // Map arrays to objects for easier handling
        allData = dataRows.map(row => ({
            timestamp: row[0] || '',
            name: row[1] || '',
            place: row[2] || '',
            contact: row[3] || '',
            state: row[4] || '',
            pets: row[5] || ''
        })).filter(row => row.name !== ''); // Filter out completely empty rows created by accidentally deleting contents

        // Setup table and stats
        allData.reverse(); // Show latest first
        updateStats();
        renderTable(allData);
    }

    function updateStats() {
        totalCountEl.textContent = allData.length;

        const keralaCount = allData.filter(row => row.state && row.state.toLowerCase().includes('kerala')).length;
        keralaCountEl.textContent = keralaCount;

        const otherCount = allData.filter(row => row.state && row.state.toLowerCase().includes('other')).length;
        otherStateCountEl.textContent = otherCount;
    }

    function renderTable(data, filter = '') {
        tableBody.innerHTML = '';

        const filteredData = data.filter(row => {
            const rowString = Object.values(row).join(' ').toLowerCase();
            return rowString.includes(filter);
        });

        if (filteredData.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="6" class="text-center" style="padding: 3rem; color: var(--text-muted);">No records found.</td></tr>`;
            return;
        }

        filteredData.forEach(row => {
            // Format state badge
            let stateBadge = '';
            if (row.state.toLowerCase().includes('kerala')) {
                stateBadge = `<span class="badge kerala">Kerala</span>`;
            } else if (row.state.toLowerCase().includes('other')) {
                stateBadge = `<span class="badge other">Other State</span>`;
            } else {
                stateBadge = `<span class="badge" style="background: rgba(255,255,255,0.1)">${row.state}</span>`;
            }

            // Format pets array
            const petsList = row.pets ? row.pets.split(',').map(pet => pet.trim()).join(', ') : '-';

            // Format short date (assuming ISO or similar Date string)
            let shortDate = row.timestamp;
            try {
                if (row.timestamp && new Date(row.timestamp).toString() !== 'Invalid Date') {
                    const d = new Date(row.timestamp);
                    shortDate = d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                }
            } catch (e) { }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="color: var(--text-muted); font-size: 0.85rem;">${shortDate || '-'}</td>
                <td style="font-weight: 500;">${row.name || '-'}</td>
                <td>${row.place || '-'}</td>
                <td>${row.contact || '-'}</td>
                <td>${stateBadge}</td>
                <td>${petsList}</td>
            `;
            tableBody.appendChild(tr);
        });
    }

    async function clearAllData() {
        // Change button state
        confirmClearBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Clearing...';
        confirmClearBtn.disabled = true;

        try {
            // Need to POST with action=clearData
            const formData = new FormData();
            formData.append('action', 'clearData');

            const response = await fetch(scriptURL, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.result === 'success') {
                showNotification('All data was successfully cleared.');
                confirmModal.classList.add('hidden');
                // Refresh data manually
                allData = [];
                updateStats();
                renderTable([]);
            } else {
                throw new Error(result.error);
            }
        } catch (error) {
            console.error('Error clearing data:', error);
            showNotification('Failed to clear data.', 'error');
        } finally {
            confirmClearBtn.innerHTML = 'Yes, delete everything';
            confirmClearBtn.disabled = false;
        }
    }

    // -- Export Functions --

    function downloadCSV(data) {
        // Headers
        const headers = ['Timestamp', 'Name', 'Place', 'Contact', 'State', 'Interested Pets'];

        let csvContent = headers.join(',') + '\n';

        data.forEach(row => {
            // Escape quotes and wrap fields with commas
            let rowArray = [
                row.timestamp,
                row.name,
                row.place,
                row.contact,
                row.state,
                row.pets
            ].map(String).map(v => v.replace(/"/g, '""')).map(v => `"${v}"`);

            csvContent += rowArray.join(',') + "\n";
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `kerala_pet_adoptions_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showNotification(`Downloaded CSV with ${data.length} records`);
    }

    function downloadVCF(data) {
        let vcfContent = '';

        // Grab the parameter input value
        const paramInput = document.getElementById('vcfParamInput');
        const paramPrefix = paramInput ? paramInput.value.trim() : '';

        data.forEach(row => {
            if (!row.name && !row.contact) return;

            // Format phone to ensure standard parsing if needed
            let phone = row.contact || '';

            // Format the contact Name: Param + Name + Place
            let contactName = row.name;
            if (row.place) {
                contactName += ` ${row.place}`;
            }
            if (paramPrefix) {
                contactName = `${paramPrefix} ${contactName}`;
            }

            vcfContent += `BEGIN:VCARD\n`;
            vcfContent += `VERSION:3.0\n`;
            vcfContent += `N:;${contactName};;;\n`;
            vcfContent += `FN:${contactName}\n`;
            if (phone) vcfContent += `TEL;TYPE=CELL:${phone}\n`;
            // Add note with pets
            let note = `Interested in: ${row.pets || 'None'}`;
            vcfContent += `NOTE:${note}\n`;
            vcfContent += `END:VCARD\n`;
        });

        const blob = new Blob([vcfContent], { type: 'text/vcard;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `kerala_pet_adoptions_${new Date().toISOString().split('T')[0]}.vcf`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showNotification(`Downloaded VCF with ${data.length} contacts`);
    }

    // -- Utilities --

    function showNotification(msg, type = 'success') {
        notifyMsg.textContent = msg;
        notification.style.borderLeftColor = type === 'success' ? 'var(--success)' : 'var(--danger)';
        const icon = notification.querySelector('.notify-icon');

        if (type === 'success') {
            icon.className = 'fa-solid fa-circle-check notify-icon';
            icon.style.color = 'var(--success)';
        } else {
            icon.className = 'fa-solid fa-circle-exclamation notify-icon';
            icon.style.color = 'var(--danger)';
        }

        notification.classList.remove('hidden');

        setTimeout(() => {
            notification.classList.add('hidden');
        }, 4000);
    }

    function setTableLoading(isLoading) {
        if (isLoading) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center loading-cell">
                        <div class="spinner"></div>
                        <p style="color: var(--text-muted)">Loading data from Google Sheets...</p>
                    </td>
                </tr>
            `;
        }
    }
});
