document.addEventListener('DOMContentLoaded', function() {
    const ConfirmForm = document.getElementById('ConfirmForm');

    ConfirmForm.addEventListener('submit', function(event) {
        // If you want to perform additional actions before submitting the form,
        // you can add your logic here.

        // For example, you can prevent the default form submission behavior
        // to perform custom actions before submitting the form.
        event.preventDefault();

        // Your navigation logic here
        // For testing purposes, let's log a message to the console
        console.log('Form submitted. Redirecting to the next page...');

        // Then, manually navigate to the next page using JavaScript
        window.location.href = 'changepass.html';
    });
});