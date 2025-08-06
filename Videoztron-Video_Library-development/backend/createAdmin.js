const axios = require('axios');

const createAdmin = async () => {
    try {
        const response = await axios.post('http://localhost:5000/api/auth/setup', {
            username: 'admin',
            password: 'admin123'
        });
        console.log('Admin user created successfully:', response.data);
    } catch (error) {
        console.error('Error creating admin user:', error.response?.data || error.message);
    }
};

createAdmin(); 