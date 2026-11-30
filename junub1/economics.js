
// =============================================
// JUNUB CATTLE DEALERSHIP
// Cloud Economics and Infrastructure Analysis
// ECON 3270
// =============================================

document.addEventListener("DOMContentLoaded", () => {

    const $ = id => document.getElementById(id);

    const money = value =>
        new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD"
        }).format(value);

    const inputIds = [
        "serverCost",
        "installationCost",
        "maintenanceCost",
        "electricityCost",
        "staffCost",
        "cloudSetup",
        "hostingCost",
        "databaseCost",
        "bandwidthCost",
        "cloudSupport",
        "customerVolume",
        "variableCost"
    ];

    const defaults = {};

    inputIds.forEach(id => {
        if ($(id)) {
            defaults[id] = $(id).value;
        }
    });

    let latestResults = null;

    // Read and validate numerical inputs

    function readNumber(id) {

        const element = $(id);

        if (!element) {
            throw new Error("Missing input: " + id);
        }

        const value = Number(element.value);

        if (
            element.value.trim() === "" ||
            !Number.isFinite(value) ||
            value < 0
        ) {
            throw new Error(
                "Please enter valid non-negative values."
            );
        }

        return value;
    }

    // Update dashboard elements

    function display(id, value) {
        if ($(id)) {
            $(id).textContent = value;
        }
    }

    function displayMoney(id, value) {
        display(id, money(value));
    }

    function status(message, error = false) {

        const element = $("calculationStatus");

        if (element) {
            element.textContent = message;
            element.classList.toggle("error", error);
        }
    }

    // =============================================
    // MAIN ECONOMIC CALCULATION ENGINE
    // =============================================

    function calculateEconomics() {

        try {

            // Traditional infrastructure CAPEX

            const traditionalCapex =
                readNumber("serverCost") +
                readNumber("installationCost");

            // Traditional monthly OPEX

            const traditionalOpex =
                readNumber("maintenanceCost") +
                readNumber("electricityCost") +
                readNumber("staffCost");

            // Cloud infrastructure setup expenditure

            const cloudCapex =
                readNumber("cloudSetup");

            // Cloud monthly OPEX

            const cloudOpex =
                readNumber("hostingCost") +
                readNumber("databaseCost") +
                readNumber("bandwidthCost") +
                readNumber("cloudSupport");

            // First-year expenditure

            const traditionalAnnual =
                traditionalCapex +
                traditionalOpex * 12;

            const cloudAnnual =
                cloudCapex +
                cloudOpex * 12;

            const annualSavings =
                traditionalAnnual - cloudAnnual;

            const costReduction =
                traditionalAnnual > 0
                    ? annualSavings /
                      traditionalAnnual * 100
                    : null;

            // Three-year total cost of ownership

            const traditionalTco =
                traditionalCapex +
                traditionalOpex * 36;

            const cloudTco =
                cloudCapex +
                cloudOpex * 36;

            const threeYearSavings =
                traditionalTco - cloudTco;

            // Update key economic indicators

            displayMoney(
                "annualSavings",
                annualSavings
            );

            displayMoney(
                "traditionalAnnual",
                traditionalAnnual
            );

            displayMoney(
                "cloudAnnual",
                cloudAnnual
            );

            display(
                "costReduction",
                costReduction === null
                    ? "N/A"
                    : costReduction.toFixed(1) + "%"
            );

            // Update CAPEX and OPEX

            displayMoney(
                "traditionalCapex",
                traditionalCapex
            );

            displayMoney(
                "cloudCapex",
                cloudCapex
            );

            displayMoney(
                "traditionalOpex",
                traditionalOpex
            );

            displayMoney(
                "cloudOpex",
                cloudOpex
            );

            // Update three-year TCO

            displayMoney(
                "traditionalTco",
                traditionalTco
            );

            displayMoney(
                "cloudTco",
                cloudTco
            );

            displayMoney(
                "threeYearSavings",
                threeYearSavings
            );

            // Build annual expenditure comparison

            const yearlyResults = [];

            for (let year = 1; year <= 3; year++) {

                const traditional =
                    traditionalCapex +
                    traditionalOpex * 12 * year;

                const cloud =
                    cloudCapex +
                    cloudOpex * 12 * year;

                yearlyResults.push({
                    year,
                    traditional,
                    cloud,
                    savings: traditional - cloud
                });
            }

            renderTcoChart(yearlyResults);
            renderTcoTable(yearlyResults);

            // =====================================
            // ECONOMIES OF SCALE
            // =====================================

            const customerVolume =
                readNumber("customerVolume");

            const variableCost =
                readNumber("variableCost");

            if (customerVolume <= 0) {
                throw new Error(
                    "Customer volume must be greater than zero."
                );
            }

            const scaledCloudCost =
                cloudOpex +
                customerVolume * variableCost;

            const traditionalUnitCost =
                traditionalOpex / customerVolume;

            const cloudUnitCost =
                scaledCloudCost / customerVolume;

            displayMoney(
                "scaledCloudCost",
                scaledCloudCost
            );

            displayMoney(
                "traditionalUnitCost",
                traditionalUnitCost
            );

            displayMoney(
                "cloudUnitCost",
                cloudUnitCost
            );

            const growthResults = [];

            [1, 2, 5, 10].forEach(multiplier => {

                const customers =
                    customerVolume * multiplier;

                const traditionalCost =
                    traditionalOpex;

                const cloudCost =
                    cloudOpex +
                    customers * variableCost;

                growthResults.push({
                    customers,
                    traditionalCost,
                    cloudCost,
                    traditionalUnit:
                        traditionalCost / customers,
                    cloudUnit:
                        cloudCost / customers
                });

            });

            renderGrowthTable(growthResults);

            // =====================================
            // TIME-BASED BREAK-EVEN ANALYSIS
            // =====================================

            const initialDifference =
                traditionalCapex - cloudCapex;

            const monthlyDifference =
                traditionalOpex - cloudOpex;

            let breakEvenTime;
            let timeExplanation;

            if (monthlyDifference === 0) {

                if (initialDifference === 0) {

                    breakEvenTime = "Equal costs";

                    timeExplanation =
                        "Both alternatives have identical " +
                        "initial and monthly costs.";

                } else {

                    breakEvenTime = "No crossover";

                    timeExplanation =
                        "Monthly costs are equal, so the " +
                        "initial cost difference remains constant.";
                }

            } else {

                const months =
                    -initialDifference /
                    monthlyDifference;

                if (months >= 0) {

                    breakEvenTime =
                        months.toFixed(1) + " months";

                    timeExplanation =
                        "Cumulative infrastructure costs " +
                        "are equal at approximately " +
                        months.toFixed(1) + " months.";

                } else if (initialDifference >= 0) {

                    breakEvenTime =
                        "Cloud cheaper from start";

                    timeExplanation =
                        "Cloud infrastructure has lower " +
                        "initial and recurring expenditure.";

                } else {

                    breakEvenTime =
                        "Traditional cheaper from start";

                    timeExplanation =
                        "Traditional infrastructure has " +
                        "lower cumulative expenditure.";
                }
            }

            display(
                "breakEvenTime",
                breakEvenTime
            );

            display(
                "breakEvenTimeExplanation",
                timeExplanation
            );

            display(
                "breakEvenExplanation",
                timeExplanation
            );

            // =====================================
            // CUSTOMER-VOLUME BREAK-EVEN ANALYSIS
            // =====================================

            let breakEvenCustomers;
            let customerExplanation;

            if (variableCost === 0) {

                breakEvenCustomers =
                    traditionalOpex === cloudOpex
                        ? "Equal costs"
                        : "No crossover";

                customerExplanation =
                    "Without a variable cloud cost, " +
                    "customer volume does not change " +
                    "the monthly cost difference.";

            } else {

                const customers =
                    (traditionalOpex - cloudOpex) /
                    variableCost;

                if (customers > 0) {

                    breakEvenCustomers =
                        customers.toLocaleString(
                            "en-US",
                            {
                                maximumFractionDigits: 1
                            }
                        );

                    customerExplanation =
                        "Monthly infrastructure costs " +
                        "become equal at approximately " +
                        breakEvenCustomers +
                        " customers. Above this threshold, " +
                        "the modeled cloud cost is higher.";

                } else {

                    breakEvenCustomers =
                        "No positive crossover";

                    customerExplanation =
                        "The modeled cloud cost is not " +
                        "lower than traditional monthly " +
                        "cost at positive customer volumes.";
                }
            }

            display(
                "breakEvenCustomers",
                breakEvenCustomers
            );

            display(
                "breakEvenCustomersExplanation",
                customerExplanation
            );

            display(
                "customerBreakEvenExplanation",
                customerExplanation
            );

            // Save results for report export

            latestResults = {
                traditionalCapex,
                traditionalOpex,
                cloudCapex,
                cloudOpex,
                traditionalAnnual,
                cloudAnnual,
                annualSavings,
                costReduction,
                traditionalTco,
                cloudTco,
                threeYearSavings,
                customerVolume,
                variableCost,
                scaledCloudCost,
                traditionalUnitCost,
                cloudUnitCost,
                breakEvenTime,
                breakEvenCustomers,
                yearlyResults,
                growthResults
            };

            // Apply financial result colors

            applyResultColor(
                "annualSavings",
                annualSavings
            );

            applyResultColor(
                "threeYearSavings",
                threeYearSavings
            );

            status(
                "Economic analysis successfully calculated."
            );

            return latestResults;

        } catch (error) {

            latestResults = null;

            status(error.message, true);

            console.error(error);

            return null;
        }
    }

    // =============================================
    // FINANCIAL RESULT COLORS
    // =============================================

    function applyResultColor(id, value) {

        const element = $(id);

        if (!element) return;

        element.classList.remove(
            "positive",
            "negative",
            "neutral"
        );

        element.classList.add(
            value > 0
                ? "positive"
                : value < 0
                    ? "negative"
                    : "neutral"
        );
    }

    // =============================================
    // THREE-YEAR TCO CHART
    // =============================================

    function renderTcoChart(results) {

        const chart = $("tcoChart");

        if (!chart) return;

        const maximum = Math.max(
            1,
            ...results.map(row => row.traditional),
            ...results.map(row => row.cloud)
        );

        chart.innerHTML = results.map(row => {

            const traditionalWidth =
                row.traditional / maximum * 100;

            const cloudWidth =
                row.cloud / maximum * 100;

            return `
                <div class="chart-year">

                    <div class="chart-year-title">
                        Year ${row.year}
                    </div>

                    <div class="chart-row">

                        <div class="chart-label">
                            <span>Traditional infrastructure</span>
                            <span>${money(row.traditional)}</span>
                        </div>

                        <div class="bar-track">
                            <div
                                class="chart-bar traditional-bar"
                                style="width: ${traditionalWidth}%">
                            </div>
                        </div>

                    </div>

                    <div class="chart-row">

                        <div class="chart-label">
                            <span>Cloud infrastructure</span>
                            <span>${money(row.cloud)}</span>
                        </div>

                        <div class="bar-track">
                            <div
                                class="chart-bar cloud-bar"
                                style="width: ${cloudWidth}%">
                            </div>
                        </div>

                    </div>

                </div>
            `;

        }).join("");
    }

    // Find the correct table body

    function getTableBody(id) {

        const element = $(id);

        if (!element) return null;

        if (element.tagName === "TBODY") {
            return element;
        }

        if (element.tagName === "TABLE") {
            return element.tBodies[0] ||
                element.createTBody();
        }

        return element.querySelector("tbody");
    }

    // =============================================
    // THREE-YEAR TCO TABLE
    // =============================================

    function renderTcoTable(results) {

        const body = getTableBody("tcoTable");

        if (!body) return;

        body.innerHTML = results.map(row => `
            <tr>
                <td>Year ${row.year}</td>
                <td>${money(row.traditional)}</td>
                <td>${money(row.cloud)}</td>
                <td class="${
                    row.savings >= 0
                        ? "positive"
                        : "negative"
                }">
                    ${money(row.savings)}
                </td>
            </tr>
        `).join("");
    }

    // =============================================
    // CUSTOMER GROWTH TABLE
    // =============================================

    function renderGrowthTable(results) {

        const body = getTableBody("growthTable");

        if (!body) return;

        body.innerHTML = results.map(row => `
            <tr>
                <td>${row.customers.toLocaleString()}</td>
                <td>${money(row.traditionalCost)}</td>
                <td>${money(row.cloudCost)}</td>
                <td>${money(row.traditionalUnit)}</td>
                <td>${money(row.cloudUnit)}</td>
            </tr>
        `).join("");
    }

    // =============================================
    // RESET ECONOMIC ASSUMPTIONS
    // =============================================

    function resetAssumptions() {

        Object.entries(defaults).forEach(
            ([id, value]) => {

                if ($(id)) {
                    $(id).value = value;
                }

            }
        );

        calculateEconomics();

        status(
            "Default economic assumptions restored."
        );
    }

    // =============================================
    // DOWNLOAD ECONOMIC REPORT
    // =============================================

    function downloadReport() {

        const r = calculateEconomics();

        if (!r) return;

        const rows = [

            ["JUNUB CATTLE DEALERSHIP"],
            ["Cloud Economics and Infrastructure Analysis"],
            ["ECON 3270 Academic Demonstration"],
            ["Generated", new Date().toISOString()],
            [],

            ["Economic Metric", "Value", "Unit"],

            [
                "Traditional Initial Investment",
                r.traditionalCapex,
                "USD"
            ],

            [
                "Cloud Initial Investment",
                r.cloudCapex,
                "USD"
            ],

            [
                "Traditional Monthly OPEX",
                r.traditionalOpex,
                "USD"
            ],

            [
                "Cloud Monthly OPEX",
                r.cloudOpex,
                "USD"
            ],

            [
                "Traditional First-Year Cost",
                r.traditionalAnnual,
                "USD"
            ],

            [
                "Cloud First-Year Cost",
                r.cloudAnnual,
                "USD"
            ],

            [
                "Estimated First-Year Savings",
                r.annualSavings,
                "USD"
            ],

            [
                "Infrastructure Cost Reduction",
                r.costReduction === null
                    ? "N/A"
                    : r.costReduction.toFixed(2),
                "Percent"
            ],

            [
                "Traditional Three-Year TCO",
                r.traditionalTco,
                "USD"
            ],

            [
                "Cloud Three-Year TCO",
                r.cloudTco,
                "USD"
            ],

            [
                "Three-Year Cumulative Savings",
                r.threeYearSavings,
                "USD"
            ],

            [
                "Monthly Customer Volume",
                r.customerVolume,
                "Customers"
            ],

            [
                "Variable Cloud Cost per Customer",
                r.variableCost,
                "USD"
            ],

            [
                "Scaled Monthly Cloud Cost",
                r.scaledCloudCost,
                "USD"
            ],

            [
                "Traditional Cost per Customer",
                r.traditionalUnitCost.toFixed(2),
                "USD"
            ],

            [
                "Cloud Cost per Customer",
                r.cloudUnitCost.toFixed(2),
                "USD"
            ],

            [
                "Time-Based Break-Even",
                r.breakEvenTime
            ],

            [
                "Customer-Volume Break-Even",
                r.breakEvenCustomers
            ],

            [],

            ["THREE-YEAR TCO COMPARISON"],

            [
                "Year",
                "Traditional Cost USD",
                "Cloud Cost USD",
                "Savings USD"
            ],

            ...r.yearlyResults.map(row => [
                row.year,
                row.traditional,
                row.cloud,
                row.savings
            ]),

            [],

            ["ECONOMIES OF SCALE"],

            [
                "Customers",
                "Traditional Monthly Cost USD",
                "Cloud Monthly Cost USD",
                "Traditional Unit Cost USD",
                "Cloud Unit Cost USD"
            ],

            ...r.growthResults.map(row => [
                row.customers,
                row.traditionalCost,
                row.cloudCost,
                row.traditionalUnit.toFixed(2),
                row.cloudUnit.toFixed(2)
            ]),

            [],

            [
                "Model Classification",
                "Academic simulation only"
            ],

            [
                "Cost Assumptions",
                "Hypothetical estimates, not actual cloud bills"
            ],

            [
                "Model Limitations",
                "Constant costs; no inflation, discounting, " +
                "taxes or hardware replacement"
            ]
        ];

        const csv = rows.map(row =>
            row.map(value =>
                '"' +
                String(value ?? "").replace(/"/g, '""') +
                '"'
            ).join(",")
        ).join("\r\n");

        const blob = new Blob(
            ["\uFEFF", csv],
            {
                type: "text/csv;charset=utf-8;"
            }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        const date = new Date()
            .toISOString()
            .slice(0, 10);

        link.href = url;

        link.download =
            `JCD-Cloud-Economics-${date}.csv`;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        status(
            "Economic report download initiated."
        );
    }

    // =============================================
    // BUTTON EVENT LISTENERS
    // =============================================

    $("calculateBtn")?.addEventListener(
        "click",
        event => {
            event.preventDefault();
            calculateEconomics();
        }
    );

    $("resetBtn")?.addEventListener(
        "click",
        event => {
            event.preventDefault();
            resetAssumptions();
        }
    );

    $("downloadBtn")?.addEventListener(
        "click",
        event => {
            event.preventDefault();
            downloadReport();
        }
    );

    // Automatically calculate when the page loads

    calculateEconomics();

});
