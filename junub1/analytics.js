
 // ======================================================
 // JUNUB CATTLE DEALERSHIP
 // ECON 3270 FINAL PROJECT
 // Financial Analytics and Business Intelligence
 // ======================================================

const EXCHANGE_RATE = 4577;

const formatMoney = value =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2
    }).format(value);

// ======================================================
// EXTRACT FINANCIAL DATA FROM EXISTING INQUIRIES
// ======================================================

export function parseInquiry(order) {

    const details = String(order.details || "");

    const result = {
        id: order.id,
        type: order.type,
        status: order.status,
        head: 0,
        herdValue: 0,
        weeklyValue: 0,
        fourWeekValue: 0,
        weeklySavings: 0,
        discount: 0,
        valid: false
    };

    // Read a monetary value and normalize it to USD
    function readMoney(text) {

        const match = text.trim().match(
            /^(?:\$([\d,]+(?:\.\d+)?)|([\d,]+(?:\.\d+)?)\s+SSP)$/
        );

        if (!match) return null;

        const amount = Number(
            (match[1] || match[2]).replace(/,/g, "")
        );

        if (!Number.isFinite(amount)) return null;

        return match[2]
            ? amount / EXCHANGE_RATE
            : amount;
    }

    // HERD INQUIRIES
    if (order.type === "herd") {

        const match = details.match(
            /^(\d+) head\r?\n([^\r\n]+)$/m
        );

        if (match) {

            const value = readMoney(match[2]);

            if (value !== null && Number(match[1]) > 0) {

                result.head = Number(match[1]);
                result.herdValue = value;
                result.valid = true;
            }
        }
    }

    // WHOLESALE INQUIRIES
    if (order.type === "wholesale") {

        const headMatch = details.match(
            /^Weekly head:\s*(\d+)$/m
        );

        const weeklyMatch = details.match(
            /^([^\r\n]+) weekly$/m
        );

        const fourWeekMatch = details.match(
            /^([^\r\n]+) per four weeks$/m
        );

        const discountMatch = details.match(
            /^(\d+(?:\.\d+)?)% discount$/m
        );

        if (
            headMatch &&
            weeklyMatch &&
            fourWeekMatch &&
            discountMatch
        ) {

            const head = Number(headMatch[1]);
            const weekly = readMoney(weeklyMatch[1]);
            const fourWeek = readMoney(fourWeekMatch[1]);
            const discount = Number(discountMatch[1]);

            const expectedDiscount =
                head >= 50 ? 10 :
                head >= 20 ? 5 : 0;

            const expectedWeekly =
                head * 600 * (1 - expectedDiscount / 100);

            if (
                head > 0 &&
                head <= 1000 &&
                weekly !== null &&
                fourWeek !== null &&
                discount === expectedDiscount &&
                Math.abs(weekly - expectedWeekly) < 0.01 &&
                Math.abs(fourWeek - weekly * 4) < 0.01
            ) {

                result.head = head;
                result.weeklyValue = weekly;
                result.fourWeekValue = fourWeek;
                result.discount = discount;

                result.weeklySavings =
                    head * 600 - weekly;

                result.valid = true;
            }
        }
    }

    return result;
}

// ======================================================
// CALCULATE FINANCIAL STATISTICS
// ======================================================

export function calculateAnalytics(orders) {

    const records = orders.map(parseInquiry);

    const stats = {

        totalInquiries: records.length,

        validRecords: 0,
        invalidRecords: 0,

        herdHead: 0,
        weeklyWholesaleHead: 0,

        herdValue: 0,
        weeklyWholesaleValue: 0,
        fourWeekWholesaleValue: 0,

        totalInquiryValue: 0,

        pendingValue: 0,
        approvedValue: 0,
        completedValue: 0,
        rejectedValue: 0,

        weeklySavings: 0,

        pending: 0,
        approved: 0,
        completed: 0,
        rejected: 0,

        approvalRate: 0

    };

    records.forEach(record => {

        // Count inquiry statuses
        if (record.status === "pending") {
            stats.pending++;
        }

        if (record.status === "approved") {
            stats.approved++;
        }

        if (record.status === "completed") {
            stats.completed++;
        }

        if (record.status === "rejected") {
            stats.rejected++;
        }

        // Exclude records with unrecognized financial data
        if (!record.valid) {

            stats.invalidRecords++;
            return;
        }

        stats.validRecords++;

        const value =
            record.herdValue + record.fourWeekValue;

        // Separate financial values by status
        if (record.status === "pending") {
            stats.pendingValue += value;
        }

        if (record.status === "approved") {
            stats.approvedValue += value;
        }

        if (record.status === "completed") {
            stats.completedValue += value;
        }

        if (record.status === "rejected") {
            stats.rejectedValue += value;
        }

        // Exclude rejected and unknown-status inquiries
        // from the active and completed inquiry totals
        if (!["pending", "approved", "completed"]
            .includes(record.status)) {
            return;
        }

        if (record.type === "herd") {

            stats.herdHead += record.head;
            stats.herdValue += record.herdValue;

        } else if (record.type === "wholesale") {

            stats.weeklyWholesaleHead += record.head;

            stats.weeklyWholesaleValue +=
                record.weeklyValue;

            stats.fourWeekWholesaleValue +=
                record.fourWeekValue;

            stats.weeklySavings +=
                record.weeklySavings;
        }
    });

    stats.totalInquiryValue =
        stats.herdValue +
        stats.fourWeekWholesaleValue;

    // Approval rate among decided inquiries
    const decided =
        stats.approved +
        stats.completed +
        stats.rejected;

    stats.approvalRate = decided > 0

        ? (
            (stats.approved + stats.completed) /
            decided
        ) * 100

        : null;

    return stats;
}

// ======================================================
// DISPLAY FINANCIAL ANALYTICS
// ======================================================

export function renderAnalytics(orders) {

    const container =
        document.getElementById("financialAnalytics");

    if (!container) return;

    const stats = calculateAnalytics(orders);

    const values = {

        financeTotal:
            formatMoney(stats.totalInquiryValue),

        financeHerd:
            formatMoney(stats.herdValue),

        financeWeekly:
            formatMoney(stats.weeklyWholesaleValue),

        financeFourWeek:
            formatMoney(stats.fourWeekWholesaleValue),

        financePending:
            formatMoney(stats.pendingValue),

        financeApproved:
            formatMoney(stats.approvedValue),

        financeCompleted:
            formatMoney(stats.completedValue),

        financeRejected:
            formatMoney(stats.rejectedValue),

        financeHerdHead:
            stats.herdHead.toLocaleString("en-US"),

        financeWeeklyHead:
            stats.weeklyWholesaleHead.toLocaleString("en-US"),

        financeSavings:
            formatMoney(stats.weeklySavings),

        financeApprovalRate:
            stats.approvalRate === null
                ? "N/A"
                : stats.approvalRate.toFixed(1) + "%",

        financeValid:
            stats.validRecords,

        financeInvalid:
            stats.invalidRecords

    };

    Object.entries(values).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }
    });

    const status =
        document.getElementById("financeStatus");

    if (status) {

        status.textContent =
            stats.validRecords +
            " financial records analyzed. " +
            stats.invalidRecords +
            " records excluded due to missing or " +
            "unrecognized financial information. " +
            "All values are academic estimates.";
    }

    renderFinancialBars(stats);
}

// ======================================================
// BUSINESS SEGMENT VISUALIZATION
// ======================================================

function renderFinancialBars(stats) {

    const container =
        document.getElementById("financeChart");

    if (!container) return;

    container.replaceChildren();

    const segments = [

        ["Herd marketplace", stats.herdValue],

        ["Wholesale — four weeks",
            stats.fourWeekWholesaleValue]

    ];

    const maximum = Math.max(
        stats.herdValue,
        stats.fourWeekWholesaleValue,
        1
    );

    segments.forEach(([name, value]) => {

        const row = document.createElement("div");
        row.className = "finance-chart-row";

        const label = document.createElement("p");

        label.textContent =
            name + " — " + formatMoney(value);

        const track = document.createElement("div");
        track.className = "finance-chart-track";

        const bar = document.createElement("div");
        bar.className = "finance-chart-bar";

        bar.style.width =
            (value / maximum * 100) + "%";

        track.append(bar);
        row.append(label, track);
        container.append(row);
    });
}

// ======================================================
// DOWNLOAD FINANCIAL REPORT
// ======================================================

export function downloadFinancialReport(orders) {

    const stats = calculateAnalytics(orders);

    const rows = [

        ["Financial Metric", "Value"],

        ["Total Inquiries", stats.totalInquiries],

        ["Valid Financial Records", stats.validRecords],

        ["Excluded Records", stats.invalidRecords],

        ["Total Inquiry Value USD",
            stats.totalInquiryValue.toFixed(2)],

        ["Herd Inquiry Value USD",
            stats.herdValue.toFixed(2)],

        ["Weekly Wholesale Value USD",
            stats.weeklyWholesaleValue.toFixed(2)],

        ["Four Week Wholesale Value USD",
            stats.fourWeekWholesaleValue.toFixed(2)],

        ["Pending Inquiry Value USD",
            stats.pendingValue.toFixed(2)],

        ["Approved Inquiry Value USD",
            stats.approvedValue.toFixed(2)],

        ["Completed Demo Value USD",
            stats.completedValue.toFixed(2)],

        ["Rejected Inquiry Value USD",
            stats.rejectedValue.toFixed(2)],

        ["Herd Demand Head", stats.herdHead],

        ["Weekly Wholesale Demand Head",
            stats.weeklyWholesaleHead],

        ["Weekly Discount Savings USD",
            stats.weeklySavings.toFixed(2)],

        ["Approval Rate Percent",
            stats.approvalRate === null
                ? "N/A"
                : stats.approvalRate.toFixed(2)],

        ["Report Classification",
            "Academic demonstration only"]

    ];

    const csv = rows.map(row =>
        row.join(",")
    ).join("\n");

    const file = new Blob(
        [csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        "JCD-Financial-Analytics-" +
        new Date().toISOString().slice(0, 10) +
        ".csv";

    link.click();

    setTimeout(
        () => URL.revokeObjectURL(url),
        1000
    );
}

// ======================================================
// END OF FINANCIAL ANALYTICS MODULE
// ======================================================
