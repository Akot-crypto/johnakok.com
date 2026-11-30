
// ======================================================
// JUNUB CATTLE DEALERSHIP
// ECON 3270 FINAL PROJECT
// Marketplace, Herd Builder, Wholesale and Cloud Integration
// ======================================================

const $ = id => document.getElementById(id);

// Cattle catalogue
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

// Application state
let cart = new Set();
let ssp = false;
let order = '';
let orderType = '';
let submitting = false;

// Number formatting
const num = (id, min = 0) =>
    Math.max(min, Number($(id).value) || 0);

const qty = (id, min = 0) =>
    Math.floor(num(id, min));

// Illustrative currency conversion
const money = n =>
    ssp
        ? Math.round(n * 4577).toLocaleString('en-US') + ' SSP'
        : '$' + n.toLocaleString('en-US', {
            maximumFractionDigits: 2
        });

// Additional technology expenses
const extra = [
    ['Truck tracking', 15],
    ['Google Workspace', 42],
    ['QuickBooks', 38],
    ['DocuSign', 30],
    ['Starlink connectivity', 50]
];

// Populate cattle filter
cattle.forEach(c => {
    let option = document.createElement('option');
    option.textContent = c[0];
    $('coat').append(option);
});

// Populate technology expenses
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
submitButton.textContent = 'Submit inquiry to cloud';
submitButton.style.margin = '10px';

$('download').after(submitButton);

// Cloud submission status
const cloudStatus = document.createElement('p');

cloudStatus.id = 'cloudStatus';
cloudStatus.setAttribute('role', 'status');
cloudStatus.setAttribute('aria-live', 'polite');
cloudStatus.style.whiteSpace = 'pre-line';

submitButton.after(cloudStatus);

// Update the old local-only message
const orderNote = $('order').querySelector('article > p:not(#cloudStatus)');

if (orderNote) {
    orderNote.textContent =
        'Academic demonstration only. Inquiries may be saved ' +
        'to Cloud Firestore. No real purchases or payments occur.';
}

// ======================================================
// RENDER MARKETPLACE AND CALCULATORS
// ======================================================

function render() {

    // Filter cattle
    let matches = cattle
        .map((c, i) => [c, i])
        .filter(([c]) =>
            (!$('coat').value || c[0] === $('coat').value) &&
            (!$('region').value || c[1] === $('region').value) &&
            c[2] <= num('budget')
        );

    $('count').textContent =
        matches.length + ' matching cattle';

    // Display cattle catalogue
    $('catalogue').innerHTML = matches.map(([c, i]) => `
        <article>
            <img
                loading="lazy"
                src="assets/cattle-${String(c[3]).padStart(2, '0')}.webp"
                alt="Illustrative ${c[0]} cattle"
            >

            <h3>${c[0]}</h3>

            <p>${c[1]} · Sample listing</p>

            <h3>${money(c[2])}</h3>

            <button data-id="${i}">
                ${cart.has(i) ? 'Remove from herd' : 'Add to herd'}
            </button>
        </article>
    `).join('');

    // Display selected cattle
    $('cart').innerHTML = [...cart].map(i => `
        <p>
            ${cattle[i][0]} — ${money(cattle[i][2])}
            <button data-id="${i}">Remove</button>
        </p>
    `).join('') ||
        '<p>Select individual cattle from the marketplace.</p>';

    // Calculate herd total
    let total = [...cart].reduce(
        (sum, i) => sum + cattle[i][2], 0
    ) + qty('cows') * 520;

    $('herdTotal').textContent =
        `${cart.size + qty('cows')} head\n${money(total)}`;

    // Calculate wholesale discounts
    let weekly = qty('weekly', 1);

    let discount =
        weekly >= 50 ? 0.10 :
        weekly >= 20 ? 0.05 : 0;

    let price = 600 * (1 - discount);

    $('beefTotal').textContent =
        `${discount * 100}% discount\n` +
        `${money(price * weekly)} weekly\n` +
        `${money(price * weekly * 4)} per four weeks`;

    // Calculate cloud infrastructure costs
    let bill =
        num('host') +
        num('message') +
        extra.reduce(
            (sum, item, i) =>
                sum + ($('extra' + i).checked ? item[1] : 0),
            0
        );

    $('cloudTotal').textContent =
        `${money(bill)} / month\n` +
        `${money(bill / qty('volume', 1))} per head`;
}

// ======================================================
// MARKETPLACE INTERACTIONS
// ======================================================

document.addEventListener('click', event => {

    let button = event.target.closest('[data-id]');

    if (button) {

        let i = Number(button.dataset.id);

        if (cart.has(i)) {
            cart.delete(i);
        } else {
            cart.add(i);
        }

        render();
    }
});

// Update calculations when inputs change
document.addEventListener('input', render);

// Currency switch
$('currency').onclick = () => {
    ssp = !ssp;
    render();
};

// ======================================================
// PREPARE CUSTOMER INQUIRIES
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
        'Review your demonstration inquiry before submitting.';

    cloudStatus.style.color = 'inherit';

    submitButton.disabled = false;
    submitButton.textContent = 'Submit inquiry to cloud';

    $('order').scrollIntoView({
        behavior: 'smooth'
    });
}

// ======================================================
// HERD PURCHASE INQUIRY
// ======================================================

$('herdOrder').onclick = () => {

    if (!cart.size && !qty('cows')) {
        alert('Select at least one animal.');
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

    let details =
        'JCD DEMO HERD INQUIRY\n\n' +

        [...cart].map(i =>
            cattle[i][0] + ' — ' + money(cattle[i][2])
        ).join('\n') +

        '\nStandard cows: ' + qty('cows') +

        '\n' + $('herdTotal').textContent +

        '\nDestination: ' + $('destination').value.trim() +

        '\nCurrency: ' + (ssp ? 'SSP' : 'USD') +

        '\n\nAcademic demonstration only.';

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

    let details =
        'JCD DEMO WHOLESALE INQUIRY\n\n' +

        'Market: ' + $('marketName').value +

        '\nWeekly head: ' + qty('weekly', 1) +

        '\n' + $('beefTotal').textContent +

        '\nCurrency: ' + (ssp ? 'SSP' : 'USD') +

        '\n\nAcademic demonstration only.';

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

    // Check whether Firebase has loaded
    if (!window.JunubCloud) {

        cloudStatus.style.color = '#b45309';

        cloudStatus.textContent =
            'Firebase is not available yet. ' +
            'Please wait a moment or refresh the page.';

        return;
    }

    submitting = true;

    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';

    cloudStatus.style.color = 'inherit';

    cloudStatus.textContent =
        'Connecting securely to Firebase...';

    try {

        // Authenticate the customer
        await window.JunubCloud.connectCustomer();

        cloudStatus.textContent =
            'Saving your inquiry to Cloud Firestore...';

        // Submit the inquiry to Firebase
        const referenceId =
            await window.JunubCloud.submitInquiry(
                order,
                orderType
            );

        // Confirm successful submission
        cloudStatus.style.color = '#15803d';

        cloudStatus.textContent =
            'Inquiry successfully submitted!\n' +
            'Reference ID: ' + referenceId + '\n' +
            'Status: Pending\n' +
            'This is an academic demonstration request.';

        submitButton.textContent = 'Inquiry submitted';

        console.log(
            'Junub inquiry saved successfully:',
            referenceId
        );

    } catch (error) {

        console.error(
            'Firebase submission error:',
            error
        );

        cloudStatus.style.color = '#b91c1c';

        cloudStatus.textContent =
            'Unable to submit the inquiry.\n' +
            'Error: ' + (error.code || error.message) +
            '\nPlease check your connection and try again.';

        submitButton.disabled = false;

        submitButton.textContent = 'Retry cloud submission';

    } finally {

        submitting = false;
    }
};

// ======================================================
// DOWNLOAD INQUIRY
// ======================================================

$('download').onclick = () => {

    if (!order) {
        return;
    }

    let url = URL.createObjectURL(
        new Blob([order], {
            type: 'text/plain'
        })
    );

    let link = document.createElement('a');

    link.href = url;
    link.download = 'jcd-demo-inquiry.txt';

    link.click();

    setTimeout(
        () => URL.revokeObjectURL(url),
        1000
    );
};

// ======================================================
// INITIALIZE APPLICATION
// ======================================================

render();

console.log('Junub Cattle Dealership application loaded');
