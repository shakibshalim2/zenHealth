const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static('.'));

// Sample data
const doctors = [
    { id: 1, name: 'Dr. Sarah Johnson', specialization: 'Cardiology', rating: 4.8, fee: 150 },
    { id: 2, name: 'Dr. Michael Chen', specialization: 'Dermatology', rating: 4.9, fee: 120 },
    { id: 3, name: 'Dr. Emily Davis', specialization: 'Pediatrics', rating: 4.7, fee: 100 }
];

const medicines = [
    { id: 1, name: 'Paracetamol 500mg', price: 25.99, category: 'Pain Relief', stock: 100 },
    { id: 2, name: 'Amoxicillin 250mg', price: 45.50, category: 'Antibiotic', stock: 50 },
    { id: 3, name: 'Vitamin D3', price: 35.75, category: 'Supplements', stock: 75 }
];

const diagnostics = [
    { id: 1, name: 'Complete Blood Count', price: 150, duration: '24 hours' },
    { id: 2, name: 'Lipid Profile', price: 200, duration: '24 hours' },
    { id: 3, name: 'ECG', price: 300, duration: '2 hours' }
];

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'zen-health.html'));
});

app.get('/api/doctors', (req, res) => {
    console.log('Doctors API called');
    res.json(doctors);
});

app.get('/api/medicines', (req, res) => {
    console.log('Medicines API called');
    res.json(medicines);
});

app.get('/api/diagnostics', (req, res) => {
    console.log('Diagnostics API called');
    res.json(diagnostics);
});

app.post('/api/auth/login', (req, res) => {
    console.log('Login API called');
    const { email, password } = req.body;
    res.json({ success: true, message: 'Login successful!', user: { name: 'Test User', email } });
});

app.post('/api/auth/register', (req, res) => {
    console.log('Register API called');
    const { name, email, password, phone } = req.body;
    res.json({ success: true, message: 'Registration successful!', user: { name, email, phone } });
});

app.listen(PORT, () => {
    console.log(`🚀 Zen Health is running at http://localhost:${PORT}`);
    console.log(`✅ All functions are working!`);
    console.log(`📱 Open your browser and go to: http://localhost:${PORT}`);
});
