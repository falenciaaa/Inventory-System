const API_URL = 'http://localhost:8080/api';

function getToken() {
    return localStorage.getItem('token');
}

function setToken(token) {
    localStorage.setItem('token', token);
}

function removeToken() {
    localStorage.removeItem('token');
}

function getUsername() {
    return localStorage.getItem('username');
}

function setUsername(username) {
    localStorage.setItem('username', username);
}

function isAuthenticated() {
    return !!getToken();
}

function checkAuth() {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
    }
}

function logout() {
    removeToken();
    localStorage.removeItem('username');
    window.location.href = 'index.html';
}
