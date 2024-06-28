document.addEventListener('DOMContentLoaded', function() {
    const ConfirmForm = document.getElementById('ConfirmForm');
    const PasswordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    ConfirmForm.addEventListener('submit', function(event) {
        // Prevent the default form submission behavior
        event.preventDefault();

        if (password.length < 8) {
        alert('Password must be at least 8 characters long.');
        return; // Stop further execution
    }
        // Check if the passwords match
        if (PasswordInput.value !== confirmPasswordInput.value) {
            // If passwords don't match, display an error message
            alert('Passwords do not match. Please make sure the passwords match before proceeding.');
        } else {
            // If passwords match, display a success message and redirect to the next page
            alert('Login successfully!');
            // Navigate to the next page
            window.location.href = 'sign-in.html';
        }
    });
});