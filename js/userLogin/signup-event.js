

import { customerSignup } from './signup.js'

document.addEventListener('DOMContentLoaded', () => {
    const registerBtn = document.getElementById('ConfirmForm');
    registerBtn.addEventListener('submit', (event)=> {
        // Prevent the default form submission behavior
        event.preventDefault();
        customerSignup();

    });
});