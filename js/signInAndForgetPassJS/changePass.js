document.addEventListener('DOMContentLoaded', function() {
    const ConfirmForm = document.getElementById('ConfirmForm');
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    ConfirmForm.addEventListener('submit', function(event) {
        // Prevent the default form submission behavior
        event.preventDefault();

        // Check if the passwords match
        if (newPasswordInput.value !== confirmPasswordInput.value) {
            // If passwords don't match, display an error message
            alert('Passwords do not match. Please make sure the passwords match before proceeding.');
        } else {
            // If passwords match, display a success message and redirect to the next page
            alert('Password successfully changed!');
            // Navigate to the next page
            window.location.href = 'changepass.html';
        }
    });
});