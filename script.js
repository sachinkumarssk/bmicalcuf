// Import Firebase modules
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore, setLogLevel, collection, addDoc, query, onSnapshot, serverTimestamp, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// --- Firebase Configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyA_-fE5K6Dw5gcJhDJkQuG1Z44yR7Mcucw",
  authDomain: "myauthentication-2ef07.firebaseapp.com",
  projectId: "myauthentication-2ef07",
  storageBucket: "myauthentication-2ef07.firebasestorage.app",
  messagingSenderId: "361192959146",
  appId: "1:361192959146:web:76161ce201a51d345ff4d3",
  measurementId: "G-RYHGRD53J9"
};

// --- Initialize Firebase ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
setLogLevel('debug');

// --- DOM Elements ---
const pages = document.querySelectorAll('.page');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const logoutButton = document.getElementById('logout-button');
const userEmailDisplay = document.getElementById('user-email');
const gotoRegisterLink = document.getElementById('goto-register');
const gotoLoginLink = document.getElementById('goto-login');
const gotoBmiButton = document.getElementById('goto-bmi');
const backToDashboardButton = document.getElementById('back-to-dashboard');
const loadingSpinner = document.getElementById('loading');
const messageBox = document.getElementById('message-box');
const bmiForm = document.getElementById('bmi-form');
const bmiResultEl = document.getElementById('bmi-result');
const bmiHistoryEl = document.getElementById('bmi-history');
const emailForm = document.getElementById('email-form'); // Added for email functionality

// --- Application State ---
let bmiHistoryUnsubscribe = null;
let lastBmiResult = null; // Added to store the last result for emailing

// --- UI Management ---
function showPage(pageId) {
    pages.forEach(page => page.classList.toggle('active', page.id === pageId));
    loadingSpinner.style.display = 'none';
}

function showMessage(message, isError = true) {
    messageBox.textContent = message;
    messageBox.style.backgroundColor = isError ? '#ef4444' : '#22c55e';
    messageBox.style.display = 'block';
    setTimeout(() => { messageBox.style.display = 'none'; }, 3000);
}

// --- Authentication Logic ---
onAuthStateChanged(auth, user => {
    if (user) {
        console.log('User is signed in:', user);
        userEmailDisplay.textContent = `Logged in as: ${user.email}`;
        showPage('dashboard-page');
        listenToBmiHistory(user.uid);
    } else {
        console.log('User is signed out.');
        showPage('login-page');
        if (bmiHistoryUnsubscribe) {
            bmiHistoryUnsubscribe();
        }
    }
});

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    try {
        await createUserWithEmailAndPassword(auth, email, password);
        showMessage('Registration successful! Please log in.', false);
        showPage('login-page');
        registerForm.reset();
    } catch (error) {
        showMessage(error.message);
    }
});

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
        showMessage(error.message);
    }
});

logoutButton.addEventListener('click', async () => {
    try {
        await signOut(auth);
    } catch (error) {
        showMessage(error.message);
    }
});

// --- BMI Calculator Logic ---
bmiForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) {
        showMessage("You must be logged in to save data.");
        return;
    }

    const name = document.getElementById('bmi-name').value;
    const height = parseFloat(document.getElementById('bmi-height').value);
    const weight = parseFloat(document.getElementById('bmi-weight').value);

    if (isNaN(height) || isNaN(weight) || height <= 0 || weight <= 0) {
        showMessage("Please enter valid height and weight.");
        return;
    }

    const heightInMeters = height / 100;
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(2);
    const { category, className } = getBmiCategory(bmi);

    bmiResultEl.innerHTML = `Your BMI: <span class="${className}">${bmi}</span> (${category})`;
    
    // Store the result for emailing
    lastBmiResult = { name, height, weight, bmi, category };

    // Save to Firestore
    try {
        const bmiCollectionRef = collection(db, 'users', user.uid, 'bmiRecords');
        await addDoc(bmiCollectionRef, { ...lastBmiResult, bmi: parseFloat(bmi), createdAt: serverTimestamp() });
        showMessage("Record saved successfully!", false);
    } catch (error) {
        console.error("Error saving BMI record: ", error);
        showMessage("Failed to save record.");
    }
});

function getBmiCategory(bmi) {
    if (bmi < 18.5) return { category: 'Underweight', className: 'bmi-underweight' };
    if (bmi >= 18.5 && bmi <= 24.9) return { category: 'Normal weight', className: 'bmi-normal' };
    if (bmi >= 25 && bmi <= 29.9) return { category: 'Overweight', className: 'bmi-overweight' };
    return { category: 'Obese', className: 'bmi-obese' };
}

async function deleteBmiRecord(userId, recordId) {
    try {
        const docRef = doc(db, 'users', userId, 'bmiRecords', recordId);
        await deleteDoc(docRef);
        showMessage("Record deleted.", false);
    } catch (error) {
        console.error("Error deleting record: ", error);
        showMessage("Failed to delete record.");
    }
}

// --- Email Sending Logic ---
emailForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!lastBmiResult) {
        showMessage("Please calculate a BMI result first.");
        return;
    }
    
    const recipient = document.getElementById('email-recipient').value;
    const message = document.getElementById('email-message').value;

    const subject = `BMI Result for ${lastBmiResult.name}`;
    let body = `Hello,\n\nHere are the BMI calculation details:\n\n`;
    body += `Name: ${lastBmiResult.name}\n`;
    body += `Height: ${lastBmiResult.height} cm\n`;
    body += `Weight: ${lastBmiResult.weight} kg\n`;
    body += `BMI: ${lastBmiResult.bmi}\n`;
    body += `Category: ${lastBmiResult.category}\n\n`;
    if (message) {
        body += `Message:\n${message}\n\n`;
    }
    body += `Calculated using the BMI Health App.`;

    // This opens the user's default email client
    window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

// --- Firestore Real-time History ---
function listenToBmiHistory(userId) {
    const bmiCollectionRef = collection(db, 'users', userId, 'bmiRecords');
    const q = query(bmiCollectionRef);

    bmiHistoryUnsubscribe = onSnapshot(q, (querySnapshot) => {
        bmiHistoryEl.innerHTML = '';
        if (querySnapshot.empty) {
            bmiHistoryEl.innerHTML = '<p class="text-gray-500 text-center">No history yet.</p>';
            return;
        }
        const records = [];
        querySnapshot.forEach((doc) => {
            records.push({ id: doc.id, ...doc.data() });
        });
        
        records.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

        records.forEach(record => {
            const { category, className } = getBmiCategory(record.bmi);
            const date = record.createdAt ? new Date(record.createdAt.seconds * 1000).toLocaleDateString() : 'N/A';
            const historyItem = `
                <div class="p-2 border-b grid grid-cols-4 gap-2 items-center text-sm">
                    <div><strong>${record.name}</strong><br><span class="text-xs text-gray-500">${date}</span></div>
                    <div class="text-center">${record.weight}kg / ${record.height}cm</div>
                    <div class="text-center font-bold ${className}">${record.bmi}</div>
                    <div class="text-right">
                        <button data-id="${record.id}" class="delete-btn text-red-500 hover:text-red-700 text-xs font-semibold">DELETE</button>
                    </div>
                </div>
            `;
            bmiHistoryEl.innerHTML += historyItem;
        });
    });
}

// --- Event Delegation for Delete Buttons ---
bmiHistoryEl.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
        const recordId = e.target.dataset.id;
        const user = auth.currentUser;
        if (user && recordId) {
            deleteBmiRecord(user.uid, recordId);
        }
    }
});

// --- Navigation ---
gotoRegisterLink.addEventListener('click', (e) => { e.preventDefault(); showPage('register-page'); });
gotoLoginLink.addEventListener('click', (e) => { e.preventDefault(); showPage('login-page'); });
gotoBmiButton.addEventListener('click', (e) => { e.preventDefault(); showPage('bmi-page'); });
backToDashboardButton.addEventListener('click', (e) => { e.preventDefault(); showPage('dashboard-page'); });
