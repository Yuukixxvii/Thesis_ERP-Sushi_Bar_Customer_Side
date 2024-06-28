function toggleDrawer() {
    var drawer = document.getElementById("mega-menu-full-image");
    drawer.classList.toggle("hidden");
    drawer.classList.toggle("block");
}

document.addEventListener('DOMContentLoaded', function() {
const carousel = document.querySelector('[data-carousel="slide"]');
if (carousel) {
  new Carousel(carousel);
}
});

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('authentication-modal');

    loginForm.addEventListener('submit', function(event) {
        event.preventDefault(); 

        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

    
        if (!email.endsWith('@gmail.com')) {
            alert('Please enter a valid Gmail address.');
            return; 
        }


        if (password.length < 4) {
            alert('Password must be at least 8 characters long.');
            return;n
        }


        alert('Login successful!');

    
        window.location.href = 'SpecificUserHomePage.html';
    });
});