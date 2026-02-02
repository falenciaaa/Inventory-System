document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            try {
                const result = await apiRequest('/auth/login', 'POST', {
                    username,
                    password
                });

                setToken(result.token);
                setUsername(result.username);
                window.location.href = 'dashboard.html';
            } catch (error) {
                console.error('Login failed:', error);
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                await apiRequest('/auth/register', 'POST', {
                    username,
                    email,
                    password
                });

                alert('Registration successful! Please login.');
                window.location.href = 'login.html';
            } catch (error) {
                console.error('Registration failed:', error);
            }
        });
    }
});
