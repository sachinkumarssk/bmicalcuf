# bmicalcuf
BMI Health Tracker - Authentication & History
This is a simple, client-side web application that allows users to register, log in, and track their Body Mass Index (BMI). It uses Firebase for secure user authentication and Firestore for real-time data storage, ensuring that each user's BMI history is private and persistent.

Features:
Secure User Authentication: Users can create an account and log in securely. All user data is managed by Firebase Authentication.

BMI Calculation: A simple interface to calculate BMI based on a user's name, height (in cm), and weight (in kg).

Real-Time History: Every calculation is automatically saved to a personal history for the logged-in user.

Persistent Data: User history is stored in a Firestore database and is available every time they log in.

Delete Records: Users can delete individual records from their history with a single click.

Share via Email: Users can send their latest BMI result to any email address using their device's default email client.


Tech Stack:
Frontend: HTML5, CSS3, JavaScript (ES Modules)

Styling: Tailwind CSS

Backend & Database: Google Firebase

Firebase Authentication: For managing user sign-up and login.

Cloud Firestore: As the real-time NoSQL database for storing user-specific BMI records.


Setup and Installation
To run this project locally, you will need to connect it to your own Firebase project.

1. Clone the Repository:
   git clone https://github.com/sachinkumarssk/bmicalcuf.git
   


2. Set Up Firebase
You need a Firebase project to handle the backend services.

Create a Firebase Project: Go to the Firebase Console and create a new project.

Register a Web App: In your project dashboard, click the web icon (</>) to register a new web application.

Enable Authentication:

In the Firebase console, go to Build > Authentication.

Select the Sign-in method tab.

Click on Email/Password and enable it.

Create a Firestore Database:

In the Firebase console, go to Build > Firestore Database.

Click Create database and start in test mode for this demo.

Get Your Config Keys:

Go to your Project Settings (click the gear icon ⚙️).

In the "Your apps" card, find your web app and copy the firebaseConfig o


3. Add Your Firebase Config to the Code
Open the script.js file and replace the placeholder firebaseConfig object with the one you copied from your Firebase project.
// --- Firebase Configuration ---
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
   };




5. Run the Application
The easiest way to run the project is by using a live server extension in your code editor (like VS Code's "Live Server").

Open the index.html file in your editor.

Right-click and select "Open with Live Server".

The application will now be running in your browser, connected to your Firebase project.


Usage
Register: Create a new account using a valid email and password.

Login: Sign in with your credentials.

Navigate: From the dashboard, go to the BMI Calculator.

Calculate: Enter a name, height, and weight, then click "Calculate & Save".

View History: Your result will appear below the calculator in the history section.

Delete: Click the "DELETE" button on any history item to remove it.

Send Email: After a calculation, fill in the email form and click "Send Email" to open a pre-filled draft in your mail client.
