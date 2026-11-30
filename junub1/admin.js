
/* ======================================================
   JUNUB CATTLE DEALERSHIP
   ECON 3270 FINAL PROJECT
   Administration and Financial Analytics
   ====================================================== */

import {
    renderAnalytics,
    downloadFinancialReport
} from "./analytics.js";

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";

import {
    initializeAuth,
    inMemoryPersistence,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";

import {
    getFirestore,
    collection,
    getDocs,
    doc,
    updateDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// ======================================================
// FIREBASE CONFIGURATION
// ======================================================

const firebaseConfig = {
    apiKey: "AIzaSyBWgU29AM3XW8lh4TWCqWO0HdpCfLArPps",
    authDomain: "junub-cattle-dealership.firebaseapp.com",
    projectId: "junub-cattle-dealership",
    storageBucket: "junub-cattle-dealership.firebasestorage.app",
    messagingSenderId: "314004039852",
    appId: "1:314004039852:web:d670b11f9308f1f9699709"
};

const ADMIN_UID = "QWCJgpkGuKcuCkhDHuoALSzAXkv1";

// ======================================================
// INITIALIZE FIREBASE
// ======================================================

const app = initializeApp(
    firebaseConfig,
    "junub-admin"
);

const auth = initializeAuth(app, {
    persistence: inMemoryPersistence
});

const db = getFirestore(app);

const $ = id => document.getElementById(id);

let allOrders = [];
let loading = false;
let updating = false;
let sessionVersion = 0;

// ======================================================
// ADMINISTRATOR AUTHORIZATION
// ======================================================

function isAdministrator(user) {
    return Boolean(
        user && user.uid === ADMIN_UID
    );
}

// ======================================================
// STATUS MESSAGES
// ======================================================

function setLoginStatus(message, type = "") {
    $("loginStatus").textContent = message;
    $("loginStatus").className = type;
}

function setAdminStatus(message, type = "") {
    $("adminStatus").textContent = message;
    $("adminStatus").className =
        "connection-status " + type;
}

// ======================================================
// ADMINISTRATOR LOGIN
// ======================================================

$("loginForm").addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        const email = $("adminEmail").value.trim();
        const password = $("adminPassword").value;

        $("loginButton").disabled = true;
        $("loginButton").textContent = "Signing in...";

        setLoginStatus(
            "Connecting to Firebase Authentication..."
        );

        try {

            const result =
                await signInWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            if (!isAdministrator(result.user)) {

                await signOut(auth);

                setLoginStatus(
                    "Access denied. This account is not authorized.",
                    "error-message"
                );

                return;
            }

            setLoginStatus("");

        } catch (error) {

            console.error("Login error:", error.code);

            setLoginStatus(
                "Unable to sign in. Check your credentials and try again.",
                "error-message"
            );

        } finally {

            $("adminPassword").value = "";
            $("loginButton").disabled = false;

            $("loginButton").textContent =
                "Sign in securely";
        }
    }
);

// ======================================================
// ADMINISTRATOR LOGOUT
// ======================================================

$("logoutButton").onclick = async () => {

    try {

        await signOut(auth);

        setLoginStatus(
            "You have successfully signed out.",
            "success-message"
        );

    } catch (error) {

        setAdminStatus(
            "Unable to sign out. Please try again.",
            "error-message"
        );
    }
};

// ======================================================
// AUTHENTICATION STATE MANAGEMENT
// ======================================================

onAuthStateChanged(auth, user => {

    sessionVersion++;

    if (isAdministrator(user)) {

        $("loginSection").hidden = true;
        $("adminDashboard").hidden = false;
        $("logoutButton").hidden = false;

        $("adminIdentity").textContent =
            "Signed in as: " + user.email;

        loadAdminDashboard();

    } else {

        allOrders = [];

        $("adminOrders").replaceChildren();
        $("adminOrderCount").textContent = "";
        $("adminIdentity").textContent = "";

        updateStatistics([]);

        // Clear financial information on logout
        renderAnalytics([]);

        if (financialDownloadButton) {
            financialDownloadButton.disabled = true;
        }

        $("loginSection").hidden = false;
        $("adminDashboard").hidden = true;
        $("logoutButton").hidden = true;

        if (user) {

            signOut(auth).catch(console.error);

            setLoginStatus(
                "Administrator access required.",
                "error-message"
            );
        }
    }
});

// ======================================================
// FORMAT FIRESTORE TIMESTAMPS
// ======================================================

function formatDate(timestamp) {

    if (!timestamp) {
        return "Not available";
    }

    try {

        const date = timestamp.toDate();

        return date.toLocaleString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });

    } catch {

        return "Not available";
    }
}

// ======================================================
// RETRIEVE ALL CUSTOMER INQUIRIES
// ======================================================

async function getAllOrders() {

    if (!isAdministrator(auth.currentUser)) {

        throw new Error(
            "Administrator authorization required."
        );
    }

    const [herdSnapshot, wholesaleSnapshot] =
        await Promise.all([

            getDocs(collection(db, "orders")),

            getDocs(collection(db, "wholesale"))

        ]);

    const herdOrders =
        herdSnapshot.docs.map(record => ({

            ...record.data(),

            id: record.id,

            collectionName: "orders"

        }));

    const wholesaleOrders =
        wholesaleSnapshot.docs.map(record => ({

            ...record.data(),

            id: record.id,

            collectionName: "wholesale"

        }));

    const orders = [

        ...herdOrders,

        ...wholesaleOrders

    ];

    // Sort inquiries from newest to oldest
    orders.sort((a, b) =>

        (b.createdAt?.toMillis() || 0) -

        (a.createdAt?.toMillis() || 0)

    );

    return orders;
}

// ======================================================
// UPDATE ADMINISTRATION STATISTICS
// ======================================================

function updateStatistics(orders) {

    $("adminTotal").textContent =
        orders.length;

    $("adminPending").textContent =
        orders.filter(
            order => order.status === "pending"
        ).length;

    $("adminApproved").textContent =
        orders.filter(
            order => order.status === "approved"
        ).length;

    $("adminRejected").textContent =
        orders.filter(
            order => order.status === "rejected"
        ).length;

    $("adminCompleted").textContent =
        orders.filter(
            order => order.status === "completed"
        ).length;

    $("adminHerd").textContent =
        orders.filter(
            order => order.type === "herd"
        ).length;

    $("adminWholesale").textContent =
        orders.filter(
            order => order.type === "wholesale"
        ).length;
}

// ======================================================
// LOAD ADMINISTRATION AND FINANCIAL DASHBOARD
// ======================================================

async function loadAdminDashboard() {

    if (!isAdministrator(auth.currentUser)) {
        return;
    }

    if (loading) {
        return;
    }

    const currentSession = sessionVersion;

    loading = true;

    $("refreshAdmin").disabled = true;

    $("refreshAdmin").textContent =
        "Loading dashboard...";

    setAdminStatus(
        "Retrieving customer inquiries from Cloud Firestore..."
    );

    try {

        const orders = await getAllOrders();

        if (
            currentSession !== sessionVersion ||
            !isAdministrator(auth.currentUser)
        ) {
            return;
        }

        allOrders = orders;

        // Update administration statistics
        updateStatistics(allOrders);

        // Display customer inquiries
        displayOrders();

        // Update financial analytics and charts
        renderAnalytics(allOrders);

        // Enable financial report download
        if (financialDownloadButton) {

            financialDownloadButton.disabled = false;
        }

        setAdminStatus(

            "Successfully connected to Cloud Firestore. " +

            allOrders.length +

            " customer inquiries retrieved.",

            "success-message"

        );

    } catch (error) {

        if (currentSession !== sessionVersion) {
            return;
        }

        console.error("Dashboard error:", error);

        setAdminStatus(

            "Unable to retrieve inquiries. Error: " +

            (error.code || error.message),

            "error-message"

        );

    } finally {

        loading = false;

        $("refreshAdmin").disabled = false;

        $("refreshAdmin").textContent =
            "Refresh dashboard";

        if (
            currentSession !== sessionVersion &&
            isAdministrator(auth.currentUser)
        ) {

            loadAdminDashboard();
        }
    }
}

// ======================================================
// SAFE HTML ELEMENT CREATION
// ======================================================

function createElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {

        element.className = className;
    }

    if (text !== undefined) {

        element.textContent = text;
    }

    return element;
}

// ======================================================
// UPDATE CUSTOMER INQUIRY STATUS
// ======================================================

async function changeOrderStatus(order, newStatus) {

    if (!isAdministrator(auth.currentUser)) {
        return;
    }

    if (updating || loading) {
        return;
    }

    // Validate permitted status transitions
    const validTransition =

        (
            order.status === "pending" &&
            ["approved", "rejected"].includes(newStatus)
        )

        ||

        (
            order.status === "approved" &&
            newStatus === "completed"
        );

    if (!validTransition) {

        alert("This status change is not permitted.");

        return;
    }

    // Validate the Firestore collection
    if (
        !["orders", "wholesale"].includes(
            order.collectionName
        )
    ) {

        return;
    }

    const confirmed = window.confirm(

        "Change inquiry " + order.id +

        " from " + order.status +

        " to " + newStatus + "?\n\n" +

        "This is an academic demonstration inquiry."

    );

    if (!confirmed) {
        return;
    }

    const currentSession = sessionVersion;

    updating = true;

    $("refreshAdmin").disabled = true;

    document.querySelectorAll(
        ".status-action"
    ).forEach(button => {

        button.disabled = true;

    });

    setAdminStatus(
        "Updating inquiry status in Cloud Firestore..."
    );

    try {

        const reference = doc(

            db,

            order.collectionName,

            order.id

        );

        await updateDoc(reference, {

            status: newStatus,

            updatedAt: serverTimestamp(),

            updatedBy: auth.currentUser.uid

        });

        if (currentSession !== sessionVersion) {
            return;
        }

        // Refresh administration and financial analytics
        await loadAdminDashboard();

        if (currentSession !== sessionVersion) {
            return;
        }

        const refreshedOrder = allOrders.find(item =>

            item.id === order.id &&

            item.collectionName === order.collectionName

        );

        if (refreshedOrder?.status === newStatus) {

            setAdminStatus(

                "Inquiry " + order.id +

                " successfully updated to " +

                newStatus + ".",

                "success-message"

            );

        } else {

            setAdminStatus(

                "Status update saved. Refresh the dashboard " +

                "to retrieve the latest record.",

                "warning-message"

            );
        }

    } catch (error) {

        if (currentSession !== sessionVersion) {
            return;
        }

        console.error("Status update error:", error);

        setAdminStatus(

            "Unable to update inquiry. Error: " +

            (error.code || error.message),

            "error-message"

        );

    } finally {

        updating = false;

        $("refreshAdmin").disabled = false;

        document.querySelectorAll(
            ".status-action"
        ).forEach(button => {

            button.disabled = false;

        });
    }
}

// ======================================================
// CREATE ACTION BUTTONS
// ======================================================

function createActionButton(
    label,
    className,
    callback
) {

    const button = createElement(

        "button",

        className,

        label

    );

    button.type = "button";

    button.onclick = callback;

    return button;
}

// ======================================================
// DOWNLOAD INDIVIDUAL CUSTOMER INQUIRY
// ======================================================

function downloadOrder(order) {

    if (!isAdministrator(auth.currentUser)) {
        return;
    }

    const content =

        "JUNUB CATTLE DEALERSHIP\n" +

        "ADMINISTRATION RECORD\n\n" +

        "Reference ID: " + order.id + "\n" +

        "Customer UID: " + order.userId + "\n" +

        "Type: " + order.type + "\n" +

        "Status: " + order.status + "\n" +

        "Submitted: " +
        formatDate(order.createdAt) + "\n" +

        "Last updated: " +
        formatDate(order.updatedAt) + "\n\n" +

        (order.details || "") +

        "\n\nAcademic demonstration only.";

    const file = new Blob(

        [content],

        { type: "text/plain" }

    );

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        "JCD-admin-" + order.id + ".txt";

    link.click();

    setTimeout(

        () => URL.revokeObjectURL(url),

        1000

    );
}

// ======================================================
// CREATE CUSTOMER INQUIRY CARDS
// ======================================================

function createOrderCard(order) {

    const card = createElement(

        "article",

        "admin-order-card"

    );

    const header = createElement(

        "div",

        "order-header"

    );

    const title = createElement(

        "h3",

        "",

        order.type === "wholesale"

            ? "Wholesale inquiry"

            : "Herd inquiry"

    );

    const validStatuses = [

        "pending",

        "approved",

        "rejected",

        "completed"

    ];

    const status = validStatuses.includes(
        order.status
    )

        ? order.status

        : "unknown";

    const badge = createElement(

        "span",

        "status-badge status-" + status,

        status.charAt(0).toUpperCase() +
        status.slice(1)

    );

    header.append(title, badge);

    // Reference number
    const reference = createElement(

        "p",

        "order-meta",

        "Reference ID: " + order.id

    );

    // Customer identity
    const customer = createElement(

        "p",

        "order-meta",

        "Customer UID: " + order.userId

    );

    // Submission date
    const date = createElement(

        "p",

        "order-meta",

        "Submitted: " + formatDate(order.createdAt)

    );

    // Inquiry details
    const details = createElement(

        "pre",

        "order-details",

        order.details || "No details available."

    );

    card.append(

        header,

        reference,

        customer,

        date,

        details

    );

    // Administrator audit information
    if (order.updatedAt) {

        card.append(

            createElement(

                "p",

                "order-meta",

                "Last updated: " +
                formatDate(order.updatedAt)

            ),

            createElement(

                "p",

                "order-meta",

                "Updated by: " +
                (order.updatedBy || "Not available")

            )

        );
    }

    const actions = createElement(

        "div",

        "order-actions"

    );

    // Pending inquiries can be approved or rejected
    if (status === "pending") {

        actions.append(

            createActionButton(

                "Approve inquiry",

                "approve-button status-action",

                () => changeOrderStatus(
                    order,
                    "approved"
                )

            ),

            createActionButton(

                "Reject inquiry",

                "reject-button status-action",

                () => changeOrderStatus(
                    order,
                    "rejected"
                )

            )

        );
    }

    // Approved inquiries can be completed
    if (status === "approved") {

        actions.append(

            createActionButton(

                "Mark as completed",

                "complete-button status-action",

                () => changeOrderStatus(
                    order,
                    "completed"
                )

            )

        );
    }

    // Download inquiry record
    actions.append(

        createActionButton(

            "Download record",

            "download-button",

            () => downloadOrder(order)

        )

    );

    card.append(actions);

    return card;
}

// ======================================================
// FILTER AND DISPLAY CUSTOMER INQUIRIES
// ======================================================

function displayOrders() {

    if (!isAdministrator(auth.currentUser)) {
        return;
    }

    const typeFilter = $("typeFilter").value;

    const statusFilter = $("statusFilter").value;

    const search = $("searchOrders")

        .value

        .trim()

        .toLowerCase();

    const filtered = allOrders.filter(order => {

        const matchesType =

            typeFilter === "all" ||

            order.type === typeFilter;

        const matchesStatus =

            statusFilter === "all" ||

            order.status === statusFilter;

        const searchableText = [

            order.id,

            order.userId,

            order.type,

            order.status,

            order.details

        ].join(" ").toLowerCase();

        const matchesSearch =

            searchableText.includes(search);

        return (

            matchesType &&

            matchesStatus &&

            matchesSearch

        );
    });

    $("adminOrderCount").textContent =

        "Showing " + filtered.length +

        " of " + allOrders.length +

        " customer inquiries.";

    const container = $("adminOrders");

    container.replaceChildren();

    if (filtered.length === 0) {

        container.append(

            createElement(

                "p",

                "empty-state",

                "No inquiries match your selection."

            )

        );

        return;
    }

    filtered.forEach(order => {

        container.append(

            createOrderCard(order)

        );

    });

    if (updating) {

        container.querySelectorAll(
            ".status-action"
        ).forEach(button => {

            button.disabled = true;

        });
    }
}

// ======================================================
// DASHBOARD EVENT LISTENERS
// ======================================================

$("refreshAdmin").onclick = () => {

    if (!updating) {

        loadAdminDashboard();
    }
};

$("typeFilter").addEventListener(

    "change",

    displayOrders

);

$("statusFilter").addEventListener(

    "change",

    displayOrders

);

$("searchOrders").addEventListener(

    "input",

    displayOrders

);

// ======================================================
// FINANCIAL REPORT DOWNLOAD
// ======================================================

// Locate the financial report button by its visible text
const financialDownloadButton = Array.from(

    document.querySelectorAll("button")

).find(button =>

    button.textContent.trim() ===
    "Download financial report"

);

if (financialDownloadButton) {

    financialDownloadButton.disabled = true;

    financialDownloadButton.addEventListener(

        "click",

        () => {

            if (
                isAdministrator(auth.currentUser) &&
                !loading &&
                !updating
            ) {

                downloadFinancialReport(allOrders);
            }
        }

    );

} else {

    console.warn(
        "Financial report button not found."
    );
}

// ======================================================
// APPLICATION INITIALIZATION
// ======================================================

console.log(
    "Junub administration portal initialized"
);

console.log(
    "Firebase administrator services loaded"
);

// ======================================================
// END OF ADMINISTRATION APPLICATION
// ======================================================
