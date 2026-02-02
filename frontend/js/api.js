async function apiRequest(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    const token = getToken();
    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        
        if (response.status === 401) {
            logout();
            return;
        }

        if (response.status === 204 || response.status === 200 && response.headers.get('content-length') === '0') {
            return {};
        }

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || 'Request failed');
            }
            
            return result;
        } else {
            if (!response.ok) {
                throw new Error('Request failed');
            }
            return {};
        }
    } catch (error) {
        if (error.message !== 'Request failed') {
            alert(error.message);
        }
        throw error;
    }
}
