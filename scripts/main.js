/**
 * Registers a new user, saves to localStorage and redirects to the play.
 * @param {Event} event
 */
const handleSignUp = (event) => {
    event.preventDefault();

    const name = document.querySelector('#sig-name').value;
    const email = document.querySelector('#sig-email').value;
    const password = document.querySelector('#sig-pass').value;

    const newUser = {
        name: name,
        email: email,
        password: password
    };

    localStorage.setItem('user', JSON.stringify(newUser));
    localStorage.setItem('active_user', name); 
    window.location.href = 'pages/play.html';
};

const signupForm = document.querySelector('#signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', handleSignUp);
}


/**
 * Handles user login by verifying credentials against localStorage.
 * @param {Event} event
 */
const handleLogin = (event) => {
    event.preventDefault();

    const errorElement = document.querySelector('#login-error');
    if (errorElement) errorElement.textContent = '';

    const nameInput = document.querySelector('#log-name').value;
    const passwordInput = document.querySelector('#log-pass').value;

    const savedUser = JSON.parse(localStorage.getItem('user'));

    if (!savedUser) {
        if (errorElement) errorElement.textContent = "No user found. Please sign up first.";
        return;
    }

    if (savedUser.name === nameInput && savedUser.password === passwordInput) {
        localStorage.setItem('active_user', savedUser.name);
        window.location.href = 'pages/play.html';
    } 
    else {
        if (errorElement) errorElement.textContent = "Invalid name or password.";
    }
};


const passwordInput = document.querySelector('#sig-pass');
if (passwordInput) {
    passwordInput.addEventListener('input', (e) => {

        e.target.style.outline = 'none';
        e.target.style.borderWidth = '2px';
        e.target.style.borderStyle = 'solid';

        if (e.target.value.length < 6) {
            e.target.style.borderColor = 'red';
        } 
        else {
            e.target.style.borderColor = 'green';
        }
    });
}

const loginForm = document.querySelector('#login-form');
if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
}

const showSignupLink = document.querySelector('#show-signup');
const loginSection = document.querySelector('#login-side');
const signupSection = document.querySelector('#signup-side');

if (showSignupLink) {

    showSignupLink.onclick = (e) => {
        e.preventDefault();
        loginSection.style.display = 'none';
        signupSection.style.display = 'block';
    };
} 