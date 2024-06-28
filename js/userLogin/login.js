import { collection, query, onSnapshot, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db, auth } from '../firebaseconfig.js'


function customerLogin() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    return new Promise((resolve, reject) => {
        signInWithEmailAndPassword(auth, email, password)
            .then((userCredentials) => {
                const user = userCredentials.user;
                resolve(user);
            })
            .catch((error) => {
                reject((error));
            })
    });

}

export { customerLogin };