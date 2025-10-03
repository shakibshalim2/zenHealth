const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files
app.use(express.static('.'));

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API endpoints for demo
app.get('/api/doctors', (req, res) => {
    res.json([
        {
            id: 1,
            name: 'Dr. Sarah Johnson',
            specialization: 'Cardiology',
            experience: 10,
            rating: 4.8,
            consultationFee: 150,
            available: true
        },
        {
            id: 2,
            name: 'Dr. Michael Chen',
            specialization: 'Dermatology',
            experience: 8,
            rating: 4.9,
            consultationFee: 120,
            available: true
        },
        {
            id: 3,
            name: 'Dr. Emily Davis',
            specialization: 'Pediatrics',
            experience: 12,
            rating: 4.7,
            consultationFee: 100,
            available: true
        }
    ]);
});

app.get('/api/medicines', (req, res) => {
    res.json([
        {
            id: 1,
            name: 'Paracetamol 500mg',
            genericName: 'Acetaminophen',
            manufacturer: 'MediCorp',
            price: 25.99,
            stock: 100,
            category: 'Pain Relief'
        },
        {
            id: 2,
            name: 'Amoxicillin 250mg',
            genericName: 'Amoxicillin',
            manufacturer: 'PharmaPlus',
            price: 45.50,
            stock: 50,
            category: 'Antibiotic'
        },
        {
            id: 3,
            name: 'Vitamin D3',
            genericName: 'Cholecalciferol',
            manufacturer: 'HealthFirst',
            price: 35.75,
            stock: 75,
            category: 'Supplements'
        }
    ]);
});

app.get('/api/diagnostics', (req, res) => {
    res.json([
        {
            id: 1,
            name: 'Complete Blood Count (CBC)',
            category: 'Blood Test',
            price: 150,
            duration: '24 hours',
            homeCollection: true
        },
        {
            id: 2,
            name: 'Lipid Profile',
            category: 'Blood Test',
            price: 200,
            duration: '24 hours',
            homeCollection: true
        },
        {
            id: 3,
            name: 'ECG',
            category: 'Heart Test',
            price: 300,
            duration: '2 hours',
            homeCollection: false
        }
    ]);
});

app.get('/api/packages', (req, res) => {
    res.json([
        {
            id: 1,
            name: 'Basic Health Plan',
            price: 299,
            duration: 12,
            consultations: 5,
            diagnostics: 2,
            medicineDiscount: 10,
            features: [
                '5 Video Consultations',
                '2 Diagnostic Tests',
                '10% Medicine Discount',
                '24/7 Support'
            ]
        },
        {
            id: 2,
            name: 'Premium Health Plan',
            price: 599,
            duration: 12,
            consultations: 15,
            diagnostics: 5,
            medicineDiscount: 20,
            features: [
                '15 Video Consultations',
                '5 Diagnostic Tests',
                '20% Medicine Discount',
                'Priority Support',
                'Health Records'
            ],
            isPopular: true
        },
        {
            id: 3,
            name: 'Family Health Plan',
            price: 999,
            duration: 12,
            consultations: 30,
            diagnostics: 10,
            medicineDiscount: 25,
            features: [
                '30 Video Consultations',
                '10 Diagnostic Tests',
                '25% Medicine Discount',
                'Family Coverage',
                'Health Records',
                'Priority Support'
            ]
        }
    ]);
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 DocTime Healthcare Platform is running!`);
    console.log(`📱 Open your browser and go to: http://localhost:${PORT}`);
    console.log(`🎨 Beautiful olive green and yellowish theme applied!`);
    console.log(`✨ All features are working and ready to use!`);
});
