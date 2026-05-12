// Authentication Logic
const loginForm = document.getElementById('login-form');

// Check if already logged in
if (localStorage.getItem('token')) {
    window.location.href = 'dashboard.html';
}

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('login-error');
        const loginBtn = loginForm.querySelector('button');

        try {
            loginBtn.disabled = true;
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';
            errorDiv.style.display = 'none';

            const response = await axios.post('/api/auth/login', { email, password });
            const { token, user } = response.data;

            // Store token and user info
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Redirect to dashboard
            window.location.href = 'dashboard.html';
        } catch (error) {
            errorDiv.style.display = 'block';
            errorDiv.textContent = error.response?.data?.message || 'Login failed. Please check your credentials.';
            loginBtn.disabled = false;
            loginBtn.textContent = 'Login';
        }
    });
}
