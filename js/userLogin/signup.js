import { collection, query, onSnapshot, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db, auth } from '../firebaseconfig.js'

function customerSignup() {
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const phoneNumber = document.getElementById("phoneNumber").value;
    const address = document.getElementById("address").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const passwordConfirmation = document.getElementById("confirmPassword").value;

    if(password !== passwordConfirmation) {
        alert("Password did not match! Please try again!");
        return;
    }

    console.log(phoneNumber);

    fetch('/createUser', {
        method: "POST",
        body: JSON.stringify({
            firstName,
            lastName,
            phoneNumber,
            address,
            email,
            password
        }),
        headers: {
            "Content-Type": "application/json",
        }
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(error => { throw new Error(error.message); });
        }
        return response.json();
    })
    .then((data) => {
        alert(data.message || "User created successfully!");
        window.location.href = '/';
    })
    .catch((error) =>{
        alert(error.message || error);
    });
}

export { customerSignup };