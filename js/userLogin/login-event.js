import { customerLogin } from './login.js'

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginBtn');

    loginForm.addEventListener('click', async (event) => {
        event.preventDefault(); // Prevent the default form submission behavior

        try {
            const result = await customerLogin();
            console.log(result);
            // console.log(user);
            alert("Login successful!");
            window.location.href = 'SpecificUserHomePage.html';
        }
        catch (e) {
            console.log(e);
        }
    });
});
