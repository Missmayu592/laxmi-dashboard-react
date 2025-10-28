const fetchApi = async (...args) => {
    const [method, url, token, body] = args;
    let mainHeader = {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        },
    }

    if (token) {
        mainHeader.headers['Authorization'] = "Bearer " + token
    }

    if (body) {
        mainHeader['body'] = JSON.stringify(body);
    }

    const response = await fetch(url, { ...mainHeader })
    return response?.json();
}



export const POSTEXCELBLOB = async (url, token, body) => {
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` // Add the token if required
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        return await response.blob(); // Convert response to Blob
    } catch (error) {
        console.error('Error in POSTEXCELBLOB:', error);
        throw error;
    }
};

export {
    fetchApi
}