
// ======================================================
// JUNUB CATTLE DEALERSHIP
// ECON 3270 FINAL PROJECT
// ======================================================

const $ = id => document.getElementById(id);

// ======================================================
// CATTLE CATALOGUE
// ======================================================

const cattle = [
    ['Marial', 'Bahr el Ghazal', 1500, 1],
    ['Maper', 'Upper Nile', 1400, 12],
    ['Mawel', 'Equatoria', 1100, 13],
    ['Black bull', 'Upper Nile', 800, 15],
    ['Black and white', 'Bahr el Ghazal', 1250, 4],
    ['Spotted bull', 'Equatoria', 1200, 14],
    ['Dark and white', 'Upper Nile', 1350, 16],
    ['Speckled bull', 'Bahr el Ghazal', 1150, 11]
];

// ======================================================
// APPLICATION STATE
// ======================================================

let cart = new Set();
let ssp = false;
let order = '';
let orderType = '';
let submitting = false;
let loadingOrders = false;
let dashboardNeedsRefresh = false;

const exchangeRate = 4577;

// ======================================================
// NUMBER AND CURRENCY FORMATTING
// ======================================================

const num = (id, min = 0) =>
    Math.max(min, Number($(id).value) || 0);

const qty = (id, min = 0) =>
    Math.floor(num(id, min));

const money = n =>
    ssp
        ? Math.round(n * exchangeRate)
            .toLocaleString('en-US') + ' SSP'
        : '$' + n.toLocaleString('en-US', {
            maximumFractionDigits: 2
        });

// ======================================================
// CLOUD SERVICE COSTS
// ======================================================

const extra = [
    ['Truck tracking', 15],
    ['Google Workspace', 42],
    ['QuickBooks', 38],
    ['DocuSign', 30],
    ['Starlink connectivity', 50]
];

// Populate cattle filter

cattle.forEach(c => {
    const option = document.createElement('option');
    option.textContent = c[0];
    $('coat').append(option);
});

// Populate cloud service options

$('extras').innerHTML = extra.map(([name, value], i) =>
    `<label>
        <input type="checkbox" id="extra${i}" checked>
        ${name} — $${value}
    </label>`
).join('');

// ======================================================
// CLOUD SUBMISSION INTERFACE
// ======================================================

const submitButton = document.createElement('button');

submitButton.id = 'submitCloud';
submitButton.type = 'button';
submitButton.textContent = 'Submit inquiry';
submitButton.style.margin = '10px';

$('download').after(submitButton);

const cloudStatus = document.createElement('p');

cloudStatus.id = 'cloudStatus';
cloudStatus.setAttribute('role', 'status');
cloudStatus.setAttribute('aria-live', 'polite');
cloudStatus.style.whiteSpace = 'pre-line';

submitButton.after(cloudStatus);

// ======================================================
// MARKETPLACE
// ======================================================

function renderMarketplace() {

    const matches = cattle
        .map((c, i) => [c, i])
        .filter(([c]) =>
            (!$('coat').value || c[0] === $('coat').value) &&
            (!$('region').value || c[1] === $('region').value) &&
            c[2] <= num('budget')
        );

    $('count').textContent =
        matches.length +
        (matches.length === 1
            ? ' matching animal'
            : ' matching cattle');

    if (matches.length === 0) {

        $('catalogue').innerHTML = `
            <article>
                <h3>No matching cattle</h3>
                <p>
                    Try adjusting your region,
                    coat pattern or budget.
                </p>
                <button id="resetFilters">
                    Reset filters
                </button>
            </article>
        `;

        $('resetFilters').onclick = () => {
            $('coat').value = '';
            $('region').value = '';
            $('budget').value = 1500;
            render();
        };

        return;
    }

    $('catalogue').innerHTML = matches.map(([c, i]) => `
        <article class="${cart.has(i) ? 'selected' : ''}">

            <img
                loading="lazy"
                src="assets/cattle-${String(c[3])
                    .padStart(2, '0')}.webp"
                alt="Illustrative ${c[0]} cattle"
            >

            <span class="region-tag">${c[1]}</span>

            <h3>${c[0]}</h3>

            <p>Rearing & cultural livestock</p>

            <div class="price">${money(c[2])}</div>

            <button data-id="${i}"
                    aria-pressed="${cart.has(i)}">
                ${cart.has(i)
                    ? '✓ Added · Remove'
                    : '+ Add to herd'}
            </button>

        </article>
    `).join('');
}

// ======================================================
// HERD BUILDER
// ======================================================

function renderHerd() {

    $('cart').innerHTML = [...cart].map(i => `
        <div class="cart-item">
            <div>
                <strong>${cattle[i][0]}</strong><br>
                ${money(cattle[i][2])}
            </div>

            <button data-id="${i}">
                Remove
            </button>
        </div>
    `).join('') ||
        '<p>Your herd is empty. Explore the marketplace to get started.</p>';

    const standardCows = qty('cows');

    const total = [...cart].reduce(
        (sum, i) => sum + cattle[i][2], 0
    ) + standardCows * 520;

    const totalHead = cart.size + standardCows;

    $('herdTotal').textContent =
        `${totalHead} head\n${money(total)}`;

    $('herdCount').textContent = totalHead;
}

// ======================================================
// WHOLESALE CALCULATOR
// ======================================================

function renderWholesale() {

    const weekly = qty('weekly', 1);

    const discount =
        weekly >= 50 ? 0.10 :
        weekly >= 20 ? 0.05 : 0;

    const price = 600 * (1 - discount);

    $('beefTotal').textContent =
        `${discount * 100}% discount\n` +
        `${money(price * weekly)} weekly\n` +
        `${money(price * weekly * 4)} per four weeks`;
}

// ======================================================
// CLOUD COST CALCULATOR
// ======================================================

function renderCloudCosts() {

    const bill =
        num('host') +
        num('message') +
        extra.reduce(
            (sum, item, i) =>
                sum + ($('extra' + i).checked
                    ? item[1] : 0),
            0
        );

    const volume = qty('volume', 1);

    $('cloudTotal').textContent =
        `${money(bill)} / month\n` +
        `${money(bill / volume)} per head`;
}

// ======================================================
// RENDER APPLICATION
// ======================================================

function render() {

    renderMarketplace();
    renderHerd();
    renderWholesale();
    renderCloudCosts();

    $('currency').textContent =
        ssp ? 'SSP · Switch to USD' : 'USD · Switch to SSP';
}

// ======================================================
// MARKETPLACE INTERACTIONS
// ======================================================

document.addEventListener('click', event => {

    const button = event.target.closest('[data-id]');

    if (!button) {
        return;
    }

    const i = Number(button.dataset.id);

    if (!Number.isInteger(i) ||
        i < 0 ||
        i >= cattle.length) {
        return;
    }

    if (cart.has(i)) {
        cart.delete(i);
    } else {
        cart.add(i);
    }

    renderMarketplace();
    renderHerd();
});

// Marketplace filters

['coat', 'region', 'budget'].forEach(id => {
    $(id).addEventListener('input', renderMarketplace);
    $(id).addEventListener('change', renderMarketplace);
});

// Herd calculator

$('cows').addEventListener('input', renderHerd);

// Wholesale calculator

$('weekly').addEventListener('input', renderWholesale);

// Cloud calculator

['host', 'message', 'volume'].forEach(id => {
    $(id).addEventListener('input', renderCloudCosts);
    $(id).addEventListener('change', renderCloudCosts);
});

$('extras').addEventListener('change', renderCloudCosts);

// Currency switch

$('currency').onclick = () => {
    ssp = !ssp;
    render();
};

// ======================================================
// PREPARE CUSTOMER INQUIRY
// ======================================================

function prepare(text, type) {

    if (submitting) {
        return;
    }

    order = text;
    orderType = type;

    $('orderText').textContent = text;
    $('order').hidden = false;

    cloudStatus.textContent =
        'Review your inquiry before submitting.';

    cloudStatus.style.color = 'inherit';

    submitButton.disabled = false;
    submitButton.textContent = 'Submit inquiry';

    $('order').scrollIntoView({
        behavior: 'smooth'
    });
}

// ======================================================
// HERD INQUIRY
// ======================================================

$('herdOrder').onclick = () => {

    if (!cart.size && !qty('cows')) {
        alert('Please select at least one animal.');
        return;
    }

    if (qty('cows') > 1000) {
        alert('Please enter no more than 1,000 standard cows.');
        return;
    }

    if (!$('destination').value.trim()) {
        alert('Please enter a delivery destination.');
        return;
    }

    const selected = [...cart].map(i =>
        cattle[i][0] + ' — ' + money(cattle[i][2])
    ).join('\n');

    const details =
        'JUNUB CATTLE DEALERSHIP\n' +
        'HERD INQUIRY\n\n' +

        selected +

        '\nStandard cows: ' + qty('cows') +

        '\n' + $('herdTotal').textContent +

        '\nDestination: ' +
        $('destination').value.trim() +

        '\nCurrency: ' + (ssp ? 'SSP' : 'USD') +

        '\n\nDemonstration inquiry. No actual purchase.';

    prepare(details, 'herd');
};

// ======================================================
// WHOLESALE INQUIRY
// ======================================================

$('beefOrder').onclick = () => {

    if (qty('weekly', 1) > 1000) {
        alert('Please enter no more than 1,000 head per week.');
        return;
    }

    const details =
        'JUNUB CATTLE DEALERSHIP\n' +
        'WHOLESALE INQUIRY\n\n' +

        'Market: ' + $('marketName').value +

        '\nWeekly head: ' + qty('weekly', 1) +

        '\n' + $('beefTotal').textContent +

        '\nCurrency: ' + (ssp ? 'SSP' : 'USD') +

        '\n\nDemonstration inquiry. No actual purchase.';

    prepare(details, 'wholesale');
};

// ======================================================
// FIREBASE CLOUD SUBMISSION
// ======================================================

submitButton.onclick = async () => {

    if (!order || !orderType) {
        alert('Please prepare an inquiry first.');
        return;
    }

    if (submitting) {
        return;
    }

    if (!window.JunubCloud) {

        cloudStatus.style.color = '#b45309';

        cloudStatus.textContent =
            'Cloud services are not available yet. ' +
            'Please wait or refresh the page.';

        return;
    }

    submitting = true;

    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';

    cloudStatus.style.color = 'inherit';

    cloudStatus.textContent =
        'Connecting securely to cloud services...';

    try {

        await window.JunubCloud.connectCustomer();

        cloudStatus.textContent =
            'Saving your inquiry...';

        const referenceId =
            await window.JunubCloud.submitInquiry(
                order,
                orderType
            );

        cloudStatus.style.color = '#15803d';

        cloudStatus.textContent =
            '✓ Inquiry successfully submitted!\n' +
            'Reference ID: ' + referenceId + '\n' +
            'Status: Pending\n' +
            'Track your inquiry in My Inquiries.';

        submitButton.textContent = '✓ Inquiry submitted';

        console.log(
            'Junub inquiry saved:',
            referenceId
        );

        loadCustomerDashboard();

    } catch (error) {

        console.error('Firebase submission error:', error);

        cloudStatus.style.color = '#b91c1c';

        cloudStatus.textContent =
            'Unable to submit the inquiry.\n' +
            'Error: ' + (error.code || error.message) +
            '\nPlease check your connection and try again.';

        submitButton.disabled = false;
        submitButton.textContent = 'Retry submission';

    } finally {

        submitting = false;
    }
};

// ======================================================
// DOWNLOAD FUNCTION
// ======================================================

function downloadText(content, filename) {

    const file = new Blob(
        [content],
        { type: 'text/plain' }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement('a');

    link.href = url;
    link.download = filename;

    link.click();

    setTimeout(
        () => URL.revokeObjectURL(url),
        1000
    );
}

$('download').onclick = () => {

    if (!order) {
        return;
    }

    downloadText(
        order,
        'JCD-' + orderType + '-inquiry.txt'
    );
};

// ======================================================
// CUSTOMER DASHBOARD
// ======================================================

function formatOrderDate(timestamp) {

    if (!timestamp) {
        return 'Date unavailable';
    }

    try {

        const date =
            typeof timestamp.toDate === 'function'
                ? timestamp.toDate()
                : new Date(timestamp);

        if (Number.isNaN(date.getTime())) {
            return 'Date unavailable';
        }

        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });

    } catch (error) {

        return 'Date unavailable';
    }
}

// ======================================================
// DASHBOARD STATISTICS
// ======================================================

function updateDashboardStats(orders) {

    $('totalOrders').textContent =
        orders.length;

    $('totalHerd').textContent =
        orders.filter(
            item => item.type === 'herd'
        ).length;

    $('totalWholesale').textContent =
        orders.filter(
            item => item.type === 'wholesale'
        ).length;

    $('totalPending').textContent =
        orders.filter(
            item => item.status === 'pending'
        ).length;
}

// ======================================================
// CREATE INQUIRY CARD
// ======================================================

function createInquiryCard(item) {

    const card = document.createElement('article');
    card.className = 'inquiry-card';

    const header = document.createElement('div');
    header.className = 'dashboard-header';

    const title = document.createElement('h3');

    if (item.type === 'wholesale') {
        title.textContent = 'Wholesale inquiry';
    } else if (item.type === 'herd') {
        title.textContent = 'Herd inquiry';
    } else {
        title.textContent = 'Customer inquiry';
    }

    const allowedStatuses = [
        'pending',
        'approved',
        'rejected',
        'completed'
    ];

    const status = allowedStatuses.includes(item.status)
        ? item.status
        : 'unknown';

    const badge = document.createElement('span');

    badge.className =
        'status-badge status-' + status;

    badge.textContent =
        status.charAt(0).toUpperCase() +
        status.slice(1);

    header.append(title, badge);

    // Reference number

    const reference = document.createElement('p');

    reference.className = 'inquiry-meta';

    reference.textContent =
        'Reference ID: ' + item.id;

    // Submission date

    const date = document.createElement('p');

    date.className = 'inquiry-meta';

    date.textContent =
        'Submitted: ' + formatOrderDate(item.createdAt);

    // Expandable inquiry details

    const expandable = document.createElement('details');

    const summary = document.createElement('summary');

    summary.textContent = 'View inquiry details';

    const details = document.createElement('pre');

    details.textContent =
        typeof item.details === 'string'
            ? item.details
            : 'No inquiry details available.';

    expandable.append(summary, details);

    // Status explanation

    const explanation = document.createElement('p');

    explanation.className = 'inquiry-meta';

    const statusMessages = {
        pending: 'Your inquiry is awaiting review.',
        approved: 'Your demonstration inquiry has been approved.',
        completed: 'Your demonstration inquiry has been completed.',
        rejected: 'Your inquiry was not approved.',
        unknown: 'The inquiry status is unavailable.'
    };

    explanation.textContent = statusMessages[status];

    // Download button

    const downloadButton = document.createElement('button');

    downloadButton.type = 'button';

    downloadButton.textContent = 'Download inquiry';

    downloadButton.onclick = () => {

        const content =
            'JUNUB CATTLE DEALERSHIP\n\n' +
            'Reference ID: ' + item.id + '\n' +
            'Status: ' + status + '\n' +
            'Submitted: ' +
            formatOrderDate(item.createdAt) +
            '\n\n' + details.textContent;

        downloadText(
            content,
            'JCD-inquiry-' + item.id + '.txt'
        );
    };

    card.append(
        header,
        reference,
        date,
        explanation,
        expandable,
        downloadButton
    );

    return card;
}

// ======================================================
// DISPLAY CUSTOMER INQUIRY HISTORY
// ======================================================

function displayCustomerOrders(orders) {

    const container = $('customerOrders');

    container.replaceChildren();

    if (orders.length === 0) {

        const message = document.createElement('article');

        const title = document.createElement('h3');

        title.textContent = 'Your inquiry history is empty';

        const text = document.createElement('p');

        text.textContent =
            'Explore the marketplace or prepare ' +
            'a wholesale inquiry to get started.';

        const link = document.createElement('a');

        link.href = '#market';
        link.className = 'btn';
        link.textContent = 'Explore cattle →';

        message.append(title, text, link);

        container.append(message);

        return;
    }

    orders.forEach(item => {

        container.append(
            createInquiryCard(item)
        );
    });
}

// ======================================================
// LOAD CUSTOMER DASHBOARD FROM FIREBASE
// ======================================================

async function loadCustomerDashboard() {

    if (!$('dashboard')) {
        return;
    }

    if (loadingOrders) {

        dashboardNeedsRefresh = true;

        return;
    }

    const statusMessage = $('dashboardStatus');
    const refreshButton = $('refreshOrders');

    if (!window.JunubCloud) {

        statusMessage.style.color = '#b45309';

        statusMessage.textContent =
            'Waiting for cloud services. ' +
            'Please refresh if this continues.';

        return;
    }

    loadingOrders = true;
    dashboardNeedsRefresh = false;

    refreshButton.disabled = true;
    refreshButton.textContent = 'Loading...';

    statusMessage.style.color = 'inherit';

    statusMessage.textContent =
        'Retrieving your inquiries...';

    try {

        await window.JunubCloud.connectCustomer();

        const orders =
            await window.JunubCloud.getCustomerOrders();

        updateDashboardStats(orders);

        displayCustomerOrders(orders);

        statusMessage.style.color = '#15803d';

        statusMessage.textContent =
            '✓ Connected to Google Cloud Firestore · ' +
            orders.length +
            (orders.length === 1
                ? ' inquiry retrieved'
                : ' inquiries retrieved');

        console.log(
            'Customer dashboard loaded:',
            orders.length,
            'inquiries'
        );

    } catch (error) {

        console.error(
            'Customer dashboard error:',
            error
        );

        statusMessage.style.color = '#b91c1c';

        statusMessage.textContent =
            'Unable to refresh your inquiry history. ' +
            'Previously displayed information may be outdated. ' +
            'Please try again.';

    } finally {

        loadingOrders = false;

        refreshButton.disabled = false;
        refreshButton.textContent = 'Refresh inquiries';

        if (dashboardNeedsRefresh) {

            dashboardNeedsRefresh = false;

            loadCustomerDashboard();
        }
    }
}

// ======================================================
// DASHBOARD REFRESH
// ======================================================

$('refreshOrders').onclick = () => {
    loadCustomerDashboard();
};

// ======================================================
// FIREBASE READY EVENT
// ======================================================

window.addEventListener('junubCloudReady', () => {

    console.log('Firebase cloud services are ready');

    loadCustomerDashboard();
});

// ======================================================
// INITIALIZE APPLICATION
// ======================================================

render();

if (window.JunubCloud) {

    loadCustomerDashboard();

} else {

    $('dashboardStatus').textContent =
        'Waiting for Firebase cloud services...';
}

console.log('Junub Cattle Dealership initialized');
console.log('Marketplace and customer dashboard ready');

// ======================================================
// END OF APPLICATION
// ======================================================
