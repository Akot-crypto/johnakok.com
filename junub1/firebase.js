
 // JUNUB CATTLE DEALERSHIP
// Firebase cloud integration
// ECON 3270 Final Project
// Customer dashboard integration

import { initializeApp } from
    "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";

import {
    getAuth,
    signInAnonymously,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    query,
    where,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Firebase project configuration
const firebaseConfig = {
    apiKey: "AIzaSyBWgU29AM3XW8lh4TWCqWO0HdpCfLArPps",
    authDomain: "junub-cattle-dealership.firebaseapp.com",
    projectId: "junub-cattle-dealership",
    storageBucket: "junub-cattle-dealership.firebasestorage.app",
    messagingSenderId: "314004039852",
    appId: "1:314004039852:web:d670b11f9308f1f9699709"
};

// Initialize Firebase services
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Prevent simultaneous anonymous sign-in requests
let customerConnection = null;

// Establish customer identity
async function connectCustomer() {

    await auth.authStateReady();

    if (auth.currentUser) {
        return auth.currentUser;
    }

    if (!customerConnection) {
        customerConnection = signInAnonymously(auth)
            .then(result => result.user)
            .finally(() => {
                customerConnection = null;
            });
    }

    return customerConnection;
}

// Save a demonstration inquiry
async function submitInquiry(details, type) {

    const user = await connectCustomer();

    if (!["herd", "wholesale"].includes(type)) {
        throw new Error("Invalid inquiry type.");
    }

    if (typeof details !== "string" || !details.trim()) {
        throw new Error("Inquiry details are required.");
    }

    const collectionName =
        type === "wholesale" ? "wholesale" : "orders";

    const reference = await addDoc(
        collection(db, collectionName),
        {
            userId: user.uid,
            type: type,
            details: details,
            status: "pending",
            demo: true,
            createdAt: serverTimestamp()
        }
    );

    return reference.id;
}

// Retrieve the customer's herd inquiries
async function getHerdOrders() {

    const user = await connectCustomer();

    const orderQuery = query(
        collection(db, "orders"),
        where("userId", "==", user.uid)
    );

    const snapshot = await getDocs(orderQuery);

    return snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
        collectionName: "orders"
    }));
}

// Retrieve the customer's wholesale inquiries
async function getWholesaleOrders() {

    const user = await connectCustomer();

    const wholesaleQuery = query(
        collection(db, "wholesale"),
        where("userId", "==", user.uid)
    );

    const snapshot = await getDocs(wholesaleQuery);

    return snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id,
        collectionName: "wholesale"
    }));
}

// Retrieve all customer inquiries
async function getCustomerOrders() {

    const [herdOrders, wholesaleOrders] =
        await Promise.all([
            getHerdOrders(),
            getWholesaleOrders()
        ]);

    const allOrders = [
        ...herdOrders,
        ...wholesaleOrders
    ];

    // Sort inquiries from newest to oldest
    allOrders.sort((a, b) => {

        const timeA = a.createdAt?.toMillis() || 0;
        const timeB = b.createdAt?.toMillis() || 0;

        return timeB - timeA;
    });

    return allOrders;
}

// Calculate customer dashboard statistics
async function getCustomerStats() {

    const orders = await getCustomerOrders();

    return {
        total: orders.length,

        herd: orders.filter(
            order => order.type === "herd"
        ).length,

        wholesale: orders.filter(
            order => order.type === "wholesale"
        ).length,

        pending: orders.filter(
            order => order.status === "pending"
        ).length,

        approved: orders.filter(
            order => order.status === "approved"
        ).length,

        rejected: orders.filter(
            order => order.status === "rejected"
        ).length,

        completed: orders.filter(
            order => order.status === "completed"
        ).length
    };
}

// Monitor customer authentication
onAuthStateChanged(auth, user => {

    if (user) {
        console.log("Junub customer authenticated");
    }

});

// Make cloud functions available to app.js
window.JunubCloud = {
    connectCustomer,
    submitInquiry,
    getHerdOrders,
    getWholesaleOrders,
    getCustomerOrders,
    getCustomerStats
};

// Notify the website that Firebase is ready
window.dispatchEvent(new Event("junubCloudReady"));

console.log("Junub Firebase module loaded");
console.log("Customer dashboard services ready");
