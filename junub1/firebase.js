// JUNUB CATTLE DEALERSHIP
// Firebase cloud integration
// ECON 3270 Final Project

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

// Establish customer identity
async function connectCustomer() {
    await auth.authStateReady();

    if (auth.currentUser) {
        return auth.currentUser;
    }

    const result = await signInAnonymously(auth);
    return result.user;
}

// Save a demonstration inquiry
async function submitInquiry(details, type) {
    const user = await connectCustomer();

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

// Retrieve the customer's own inquiries
async function getCustomerOrders() {
    const user = await connectCustomer();

    const orderQuery = query(
        collection(db, "orders"),
        where("userId", "==", user.uid)
    );

    const snapshot = await getDocs(orderQuery);

    return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
}

// Monitor authentication
onAuthStateChanged(auth, user => {
    if (user) {
        console.log("Junub customer authenticated");
    }
});

// Make functions available to app.js
window.JunubCloud = {
    connectCustomer,
    submitInquiry,
    getCustomerOrders
};

console.log("Junub Firebase module loaded");
