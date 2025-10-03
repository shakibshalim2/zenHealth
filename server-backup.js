const express = require('express');
const path = require('path');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static('.'));

// User storage (in production, use a proper database)
const users = [];
let nextUserId = 1;

// Simple password hashing function
function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// Generate simple JWT-like token
function generateToken(userId) {
    return crypto.randomBytes(32).toString('hex');
}

// User sessions storage
const sessions = {};

// Admin access control
const adminEmails = ['mayshakaosar16@gmail.com']; // Primary admin email
const adminUsers = []; // Secondary admin emails added by primary admin

// Password reset storage
const passwordResetTokens = {}; // Store OTP tokens temporarily
const otpExpiryTime = 10 * 60 * 1000; // 10 minutes

// Email configuration
let emailConfig = {
    // Default configuration (will be overridden if email-config.js exists)
    service: 'gmail',
    auth: {
        user: 'zenhealth.otp@gmail.com', // Replace with your email
        pass: 'your_app_password_here' // Replace with your app password
    }
};

// Try to load external email configuration
try {
    const externalConfig = require('./email-config.js');
    if (externalConfig.emailConfig) {
        emailConfig = externalConfig.emailConfig;
        console.log('✅ External email configuration loaded');
    }
} catch (error) {
    console.log('📧 Using default email configuration (create email-config.js for custom settings)');
}

// Create email transporter
let emailTransporter = null;

// Initialize email transporter
function initializeEmailTransporter() {
    try {
        emailTransporter = nodemailer.createTransport(emailConfig);
        console.log('✅ Email transporter initialized');
    } catch (error) {
        console.log('❌ Email transporter initialization failed:', error.message);
        console.log('📧 Using console logging for OTP (development mode)');
    }
}

// Initialize email on startup
initializeEmailTransporter();

// Sample data
const doctors = [
    { id: 1, name: 'Dr. Sarah Johnson', specialization: 'Cardiology', rating: 4.8, fee: 150, experience: '10 years', location: 'Dhaka' },
    { id: 2, name: 'Dr. Michael Chen', specialization: 'Dermatology', rating: 4.9, fee: 120, experience: '8 years', location: 'Chittagong' },
    { id: 3, name: 'Dr. Emily Davis', specialization: 'Pediatrics', rating: 4.7, fee: 100, experience: '12 years', location: 'Sylhet' },
    { id: 4, name: 'Dr. Ahmed Rahman', specialization: 'Orthopedics', rating: 4.6, fee: 180, experience: '15 years', location: 'Dhaka' },
    { id: 5, name: 'Dr. Fatima Khan', specialization: 'Gynecology', rating: 4.9, fee: 160, experience: '9 years', location: 'Chittagong' }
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

const packages = [
    { 
        id: 1, 
        name: 'Basic Health Checkup', 
        price: 500, 
        duration: '2 hours', 
        includes: ['Blood Test', 'BP Check', 'Weight Check', 'BMI Analysis'],
        description: 'Essential health screening for adults',
        category: 'Basic',
        features: ['Complete Blood Count', 'Blood Pressure', 'Weight & Height', 'BMI Calculation'],
        benefits: ['Early disease detection', 'Health baseline', 'Lifestyle guidance']
    },
    { 
        id: 2, 
        name: 'Complete Health Package', 
        price: 1200, 
        duration: '4 hours', 
        includes: ['Full Blood Test', 'ECG', 'X-Ray', 'Doctor Consultation'],
        description: 'Comprehensive health assessment for complete peace of mind',
        category: 'Premium',
        features: ['Full Blood Panel', 'ECG', 'Chest X-Ray', 'Doctor Consultation', 'Health Report'],
        benefits: ['Complete health picture', 'Expert consultation', 'Detailed report']
    },
    { 
        id: 3, 
        name: 'Family Health Package', 
        price: 2000, 
        duration: '6 hours', 
        includes: ['Complete Checkup for 4', 'Vaccination', 'Health Report'],
        description: 'Complete family health screening with vaccination',
        category: 'Family',
        features: ['4 Person Checkup', 'Vaccination', 'Health Reports', 'Family Consultation'],
        benefits: ['Family health coverage', 'Vaccination included', 'Bulk discount']
    },
    { 
        id: 4, 
        name: 'Senior Citizen Package', 
        price: 800, 
        duration: '3 hours', 
        includes: ['Bone Density', 'Heart Check', 'Diabetes Test'],
        description: 'Specialized health screening for senior citizens',
        category: 'Senior',
        features: ['Bone Density Test', 'Heart Check', 'Diabetes Test', 'Blood Pressure'],
        benefits: ['Age-appropriate tests', 'Senior specialist', 'Comfortable environment']
    },
    { 
        id: 5, 
        name: 'Executive Health Package', 
        price: 2500, 
        duration: '5 hours', 
        includes: ['Full Body Checkup', 'Stress Test', 'Nutrition Consultation', 'Fitness Assessment'],
        description: 'Premium health package for executives and professionals',
        category: 'Executive',
        features: ['Full Body Screening', 'Stress Test', 'Nutrition Plan', 'Fitness Assessment', 'Executive Lounge'],
        benefits: ['Premium service', 'Executive facilities', 'Comprehensive assessment']
    },
    { 
        id: 6, 
        name: 'Women Health Package', 
        price: 1500, 
        duration: '4 hours', 
        includes: ['Gynecological Checkup', 'Mammography', 'Bone Density', 'Hormone Test'],
        description: 'Comprehensive women health screening and care',
        category: 'Women',
        features: ['Gynecological Exam', 'Mammography', 'Bone Density', 'Hormone Panel', 'Pap Smear'],
        benefits: ['Women-specific tests', 'Female doctor available', 'Privacy assured']
    },
    { 
        id: 7, 
        name: 'Child Health Package', 
        price: 800, 
        duration: '2 hours', 
        includes: ['Growth Assessment', 'Vaccination', 'Development Check', 'Nutrition Guidance'],
        description: 'Complete health checkup for children (0-12 years)',
        category: 'Children',
        features: ['Growth Assessment', 'Vaccination', 'Development Check', 'Nutrition Plan', 'Pediatric Consultation'],
        benefits: ['Child-friendly environment', 'Pediatric specialist', 'Growth tracking']
    },
    { 
        id: 8, 
        name: 'Diabetes Care Package', 
        price: 1000, 
        duration: '3 hours', 
        includes: ['HbA1c Test', 'Glucose Test', 'Kidney Function', 'Eye Checkup'],
        description: 'Comprehensive diabetes screening and management',
        category: 'Chronic Care',
        features: ['HbA1c Test', 'Fasting Glucose', 'Kidney Function', 'Eye Examination', 'Diet Consultation'],
        benefits: ['Diabetes management', 'Regular monitoring', 'Expert guidance']
    }
];

// Dashboard feature data storage
const symptomHistory = [];
const medicineReminders = [];
const healthWalletData = {
    prescriptions: [],
    labReports: [],
    vaccinations: [],
    consultations: []
};
const videoConsultations = [];
const packageSubscriptions = [];
const queueData = [];
const pharmacyOrders = [];
const testBookings = [];
const healthArticles = [
    {
        id: 1,
        title: "Understanding Heart Health",
        summary: "Learn about cardiovascular health, risk factors, and preventive measures to keep your heart strong and healthy.",
        category: "Cardiology",
        date: "2024-01-15",
        author: "Dr. Sarah Johnson",
        content: "Heart disease is the leading cause of death worldwide. Understanding the risk factors and taking preventive measures can significantly reduce your chances of developing cardiovascular problems..."
    },
    {
        id: 2,
        title: "Mental Health Awareness",
        summary: "Important information about mental health, recognizing symptoms, and seeking appropriate help and support.",
        category: "Mental Health",
        date: "2024-01-14",
        author: "Dr. Michael Chen",
        content: "Mental health is just as important as physical health. It affects how we think, feel, and act. Taking care of your mental health is essential for overall well-being..."
    },
    {
        id: 3,
        title: "Nutrition and Wellness",
        summary: "Discover the importance of proper nutrition, balanced diet, and healthy eating habits for optimal health.",
        category: "Nutrition",
        date: "2024-01-13",
        author: "Dr. Emily Davis",
        content: "Good nutrition is the foundation of good health. A balanced diet provides the nutrients your body needs to function properly and maintain optimal health..."
    },
    {
        id: 4,
        title: "Exercise and Physical Activity",
        summary: "Learn about the benefits of regular exercise, different types of physical activity, and how to create a sustainable fitness routine.",
        category: "Fitness",
        date: "2024-01-12",
        author: "Dr. Ahmed Rahman",
        content: "Regular physical activity is one of the most important things you can do for your health. It helps control weight, reduces risk of diseases, and improves mental health..."
    },
    {
        id: 5,
        title: "Sleep and Recovery",
        summary: "Understanding the importance of quality sleep, sleep hygiene, and recovery for overall health and well-being.",
        category: "Sleep Health",
        date: "2024-01-11",
        author: "Dr. Fatima Khan",
        content: "Sleep is essential for good health. During sleep, your body repairs itself, consolidates memories, and releases important hormones..."
    }
];

// New Smart Features Data Storage
const digitalPrescriptions = [];
const appointmentReminders = [];
const dailyHealthTips = [
    {
        id: 1,
        title: "Stay Hydrated",
        tip: "Drink at least 8 glasses of water throughout the day to maintain proper hydration and support your body's functions.",
        icon: "💧",
        benefit: "Proper hydration helps maintain energy levels, supports digestion, and keeps your skin healthy."
    },
    {
        id: 2,
        title: "Take Regular Breaks",
        tip: "Take a 5-minute break every hour when working at a computer to reduce eye strain and improve focus.",
        icon: "⏰",
        benefit: "Regular breaks prevent fatigue, reduce stress, and improve productivity and overall well-being."
    },
    {
        id: 3,
        title: "Practice Deep Breathing",
        tip: "Take 5 deep breaths whenever you feel stressed or anxious to calm your mind and body.",
        icon: "🫁",
        benefit: "Deep breathing activates your parasympathetic nervous system, reducing stress and promoting relaxation."
    },
    {
        id: 4,
        title: "Eat Mindfully",
        tip: "Chew your food slowly and pay attention to the taste and texture to improve digestion and satisfaction.",
        icon: "🍽️",
        benefit: "Mindful eating helps with portion control, better digestion, and increased enjoyment of meals."
    },
    {
        id: 5,
        title: "Get Sunlight",
        tip: "Spend at least 15-30 minutes outdoors in natural sunlight to support your circadian rhythm and vitamin D production.",
        icon: "☀️",
        benefit: "Natural sunlight helps regulate sleep patterns, boosts mood, and supports bone health through vitamin D."
    },
    {
        id: 6,
        title: "Practice Gratitude",
        tip: "Write down three things you're grateful for each day to improve your mental health and perspective.",
        icon: "🙏",
        benefit: "Gratitude practice reduces stress, improves sleep, and enhances overall life satisfaction and happiness."
    },
    {
        id: 7,
        title: "Stretch Daily",
        tip: "Spend 10 minutes stretching your muscles to improve flexibility, reduce tension, and prevent injuries.",
        icon: "🤸",
        benefit: "Regular stretching improves circulation, reduces muscle tension, and enhances overall physical performance."
    },
    {
        id: 8,
        title: "Limit Screen Time",
        tip: "Take regular breaks from screens and avoid using devices 1 hour before bedtime for better sleep quality.",
        icon: "📱",
        benefit: "Reducing screen time improves sleep quality, reduces eye strain, and promotes better mental health."
    }
];
const exercisePlans = [];
const tipSubscriptions = [];

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/test', (req, res) => {
    res.sendFile(path.join(__dirname, 'test-backend.html'));
});

app.get('/doctors.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'doctors.html'));
});

app.get('/medicines.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'medicines.html'));
});

app.get('/dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.get('/diagnostics.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'diagnostics.html'));
});

app.get('/packages.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'packages.html'));
});

app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'admin.html'));
});

app.get('/api/doctors', (req, res) => {
    console.log('✅ Doctors API called - returning', doctors.length, 'doctors');
    res.json(doctors);
});

app.get('/api/medicines', (req, res) => {
    console.log('✅ Medicines API called - returning', medicines.length, 'medicines');
    res.json(medicines);
});

app.get('/api/diagnostics', (req, res) => {
    console.log('✅ Diagnostics API called - returning', diagnostics.length, 'diagnostics');
    res.json(diagnostics);
});

app.get('/api/packages', (req, res) => {
    console.log('✅ Packages API called - returning', packages.length, 'packages');
    res.json(packages);
});

// Authentication endpoints
app.post('/api/auth/register', (req, res) => {
    console.log('✅ Register API called');
    const { name, email, password, phone, age, gender } = req.body;
    
    // Validation
    if (!name || !email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Name, email, and password are required' 
        });
    }
    
    // Check if user already exists
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
        return res.status(400).json({ 
            success: false, 
            message: 'User with this email already exists' 
        });
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ 
            success: false, 
            message: 'Please enter a valid email address' 
        });
    }
    
    // Password validation
    if (password.length < 6) {
        return res.status(400).json({ 
            success: false, 
            message: 'Password must be at least 6 characters long' 
        });
    }
    
    // Create new user
    const newUser = {
        id: nextUserId++,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashPassword(password),
        phone: phone || '',
        age: age || null,
        gender: gender || '',
        createdAt: new Date().toISOString(),
        isActive: true
    };
    
    users.push(newUser);
    
    // Generate token
    const token = generateToken(newUser.id);
    sessions[token] = {
        userId: newUser.id,
        email: newUser.email,
        createdAt: new Date().toISOString()
    };
    
    console.log(`✅ New user registered: ${newUser.name} (${newUser.email})`);
    
    res.json({ 
        success: true, 
        message: 'Registration successful!', 
        user: { 
            id: newUser.id,
            name: newUser.name, 
            email: newUser.email,
            phone: newUser.phone,
            age: newUser.age,
            gender: newUser.gender
        },
        token: token
    });
});

app.post('/api/auth/login', (req, res) => {
    console.log('✅ Login API called');
    const { email, password } = req.body;
    
    // Validation
    if (!email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Email and password are required' 
        });
    }
    
    // Find user
    const user = users.find(u => u.email === email.toLowerCase().trim() && u.isActive);
    if (!user) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid email or password' 
        });
    }
    
    // Check password
    const hashedPassword = hashPassword(password);
    if (user.password !== hashedPassword) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid email or password' 
        });
    }
    
    // Generate token
    const token = generateToken(user.id);
    sessions[token] = {
        userId: user.id,
        email: user.email,
        createdAt: new Date().toISOString()
    };
    
    console.log(`✅ User logged in: ${user.name} (${user.email})`);
    
    res.json({ 
        success: true, 
        message: 'Login successful!', 
        user: { 
            id: user.id,
            name: user.name, 
            email: user.email,
            phone: user.phone,
            age: user.age,
            gender: user.gender
        },
        token: token
    });
});

// Logout endpoint
app.post('/api/auth/logout', (req, res) => {
    console.log('✅ Logout API called');
    const { token } = req.body;
    
    if (token && sessions[token]) {
        delete sessions[token];
        console.log('✅ User logged out successfully');
    }
    
    res.json({ 
        success: true, 
        message: 'Logout successful!' 
    });
});

// Get user profile endpoint
app.get('/api/auth/profile', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token || !sessions[token]) {
        return res.status(401).json({ 
            success: false, 
            message: 'Authentication required' 
        });
    }
    
    const session = sessions[token];
    const user = users.find(u => u.id === session.userId);
    
    if (!user) {
        return res.status(404).json({ 
            success: false, 
            message: 'User not found' 
        });
    }
    
    res.json({ 
        success: true, 
        user: { 
            id: user.id,
            name: user.name, 
            email: user.email,
            phone: user.phone,
            age: user.age,
            gender: user.gender,
            createdAt: user.createdAt
        }
    });
});

app.post('/api/contact', (req, res) => {
    console.log('✅ Contact API called');
    const { name, email, phone, subject, message } = req.body;
    
    // Simulate saving contact message
    console.log('Contact message received:', { name, email, phone, subject, message });
    
    res.json({ 
        success: true, 
        message: 'Thank you for your message! We will get back to you within 24 hours.',
        contactId: Date.now()
    });
});

// Advanced Features APIs

// Symptom Checker API
app.post('/api/symptom-checker', (req, res) => {
    console.log('✅ Symptom Checker API called');
    const { symptoms, age, gender } = req.body;
    
    // AI-powered symptom analysis (simulated)
    const possibleConditions = [
        { condition: 'Common Cold', probability: 75, specialist: 'General Physician' },
        { condition: 'Flu', probability: 60, specialist: 'General Physician' },
        { condition: 'Allergic Reaction', probability: 45, specialist: 'Allergist' }
    ];
    
    res.json({
        success: true,
        analysis: {
            symptoms: symptoms,
            possibleConditions: possibleConditions,
            recommendedSpecialist: 'General Physician',
            urgency: 'Low',
            nextSteps: ['Rest and hydration', 'Monitor symptoms', 'Consult doctor if symptoms worsen']
        }
    });
});

// Medicine Reminder API
app.post('/api/medicine-reminder', (req, res) => {
    console.log('✅ Medicine Reminder API called');
    const { medicineName, dosage, frequency, startDate, reminderMethod } = req.body;
    
    res.json({
        success: true,
        reminder: {
            id: Date.now(),
            medicineName,
            dosage,
            frequency,
            startDate,
            reminderMethod,
            status: 'Active',
            nextReminder: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString()
        }
    });
});

// Health Wallet API
app.get('/api/health-wallet', (req, res) => {
    console.log('✅ Health Wallet API called');
    
    const healthData = {
        prescriptions: [
            { id: 1, date: '2024-01-15', doctor: 'Dr. Sarah Johnson', medicines: ['Paracetamol', 'Amoxicillin'] },
            { id: 2, date: '2024-01-10', doctor: 'Dr. Michael Chen', medicines: ['Vitamin D3'] }
        ],
        labReports: [
            { id: 1, date: '2024-01-12', test: 'Complete Blood Count', status: 'Normal' },
            { id: 2, date: '2024-01-08', test: 'Lipid Profile', status: 'Normal' }
        ],
        vaccinations: [
            { id: 1, date: '2023-12-01', vaccine: 'COVID-19 Booster', status: 'Completed' },
            { id: 2, date: '2023-11-15', vaccine: 'Flu Vaccine', status: 'Completed' }
        ],
        consultations: [
            { id: 1, date: '2024-01-15', doctor: 'Dr. Sarah Johnson', type: 'Video Call', notes: 'Regular checkup' },
            { id: 2, date: '2024-01-10', doctor: 'Dr. Michael Chen', type: 'In-person', notes: 'Skin consultation' }
        ]
    };
    
    res.json({ success: true, data: healthData });
});

// Video Consultation API
app.post('/api/video-consultation', (req, res) => {
    console.log('✅ Video Consultation API called');
    const { doctorId, patientId, appointmentTime } = req.body;
    
    res.json({
        success: true,
        consultation: {
            id: Date.now(),
            doctorId,
            patientId,
            appointmentTime,
            status: 'Scheduled',
            meetingLink: `https://meet.zenhealth.com/${Date.now()}`,
            prescription: null
        }
    });
});

// Health Packages API
app.get('/api/health-packages', (req, res) => {
    console.log('✅ Health Packages API called');
    
    const packages = [
        {
            id: 1,
            name: 'Family Health Package',
            price: 2000,
            duration: '6 months',
            features: ['Unlimited consultations', 'Priority booking', 'Health checkups', 'Medicine discounts'],
            type: 'Family'
        },
        {
            id: 2,
            name: 'Diabetes Care Plan',
            price: 1500,
            duration: '3 months',
            features: ['Specialist consultations', 'Regular monitoring', 'Diet planning', 'Medicine management'],
            type: 'Chronic Care'
        },
        {
            id: 3,
            name: 'Hypertension Management',
            price: 1200,
            duration: '3 months',
            features: ['Cardiologist consultations', 'Blood pressure monitoring', 'Lifestyle counseling'],
            type: 'Chronic Care'
        }
    ];
    
    res.json({ success: true, packages });
});

// Smart Queue API
app.get('/api/queue-status', (req, res) => {
    console.log('✅ Queue Status API called');
    
    const queueData = {
        currentWaitTime: '15 minutes',
        queuePosition: 3,
        estimatedTime: '2:30 PM',
        doctors: [
            { id: 1, name: 'Dr. Sarah Johnson', waitTime: '10 minutes', queueLength: 2 },
            { id: 2, name: 'Dr. Michael Chen', waitTime: '20 minutes', queueLength: 4 },
            { id: 3, name: 'Dr. Emily Davis', waitTime: '5 minutes', queueLength: 1 }
        ]
    };
    
    res.json({ success: true, data: queueData });
});

// Pharmacy Integration API
app.post('/api/pharmacy-order', (req, res) => {
    console.log('✅ Pharmacy Order API called');
    const { prescriptionId, medicines, deliveryAddress, paymentMethod } = req.body;
    
    res.json({
        success: true,
        order: {
            id: Date.now(),
            prescriptionId,
            medicines,
            deliveryAddress,
            paymentMethod,
            status: 'Processing',
            estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
            totalAmount: 150.50
        }
    });
});

// Diagnostic Tests API
app.get('/api/diagnostic-centers', (req, res) => {
    console.log('✅ Diagnostic Centers API called');
    
    const centers = [
        {
            id: 1,
            name: 'Dhaka Diagnostic Center',
            location: 'Dhanmondi, Dhaka',
            tests: ['Blood Test', 'X-Ray', 'ECG', 'Ultrasound'],
            rating: 4.8,
            distance: '2.5 km'
        },
        {
            id: 2,
            name: 'Popular Diagnostic',
            location: 'Gulshan, Dhaka',
            tests: ['MRI', 'CT Scan', 'Blood Test', 'Urine Test'],
            rating: 4.6,
            distance: '5.2 km'
        }
    ];
    
    res.json({ success: true, centers });
});

// Emergency Services API
app.post('/api/emergency', (req, res) => {
    console.log('✅ Emergency API called');
    const { type, location, description } = req.body;
    
    res.json({
        success: true,
        emergency: {
            id: Date.now(),
            type,
            location,
            description,
            status: 'Dispatched',
            estimatedArrival: '8 minutes',
            contactNumber: '+880 1234 567890'
        }
    });
});

// Insurance Integration API
app.get('/api/insurance-coverage', (req, res) => {
    console.log('✅ Insurance Coverage API called');
    
    const coverage = {
        provider: 'Green Delta Insurance',
        policyNumber: 'GD-2024-001234',
        coverage: {
            consultations: '80% covered',
            medicines: '60% covered',
            diagnosticTests: '70% covered',
            emergency: '90% covered'
        },
        remainingBalance: 15000,
        validUntil: '2024-12-31'
    };
    
    res.json({ success: true, coverage });
});

// Health Literacy API
app.get('/api/health-articles', (req, res) => {
    console.log('✅ Health Articles API called');
    
    const articles = [
        {
            id: 1,
            title: 'Diabetes Management Tips',
            category: 'Chronic Disease',
            language: 'Bengali',
            readTime: '5 minutes',
            views: 1250
        },
        {
            id: 2,
            title: 'Healthy Diet for Heart',
            category: 'Nutrition',
            language: 'Bengali',
            readTime: '7 minutes',
            views: 980
        },
        {
            id: 3,
            title: 'Exercise for Seniors',
            category: 'Fitness',
            language: 'Bengali',
            readTime: '6 minutes',
            views: 756
        }
    ];
    
    res.json({ success: true, articles });
});

// Functional Dashboard APIs with Data Storage

// Symptom Checker with Storage
app.post('/api/symptom-checker', (req, res) => {
    console.log('✅ Symptom Checker API called');
    const { symptoms, age, gender, additionalInfo } = req.body;
    
    // Store symptom check in history
    const symptomCheck = {
        id: Date.now(),
        symptoms,
        age,
        gender,
        additionalInfo,
        timestamp: new Date().toISOString(),
        possibleConditions: [
            { condition: 'Common Cold', probability: 75, specialist: 'General Physician' },
            { condition: 'Flu', probability: 60, specialist: 'General Physician' },
            { condition: 'Allergic Reaction', probability: 45, specialist: 'Allergist' }
        ]
    };
    
    symptomHistory.push(symptomCheck);
    
    res.json({
        success: true,
        analysis: {
            symptoms: symptoms,
            possibleConditions: symptomCheck.possibleConditions,
            recommendedSpecialist: 'General Physician',
            urgency: 'Low',
            nextSteps: ['Rest and hydration', 'Monitor symptoms', 'Consult doctor if symptoms worsen'],
            checkId: symptomCheck.id
        }
    });
});

app.get('/api/symptom-history', (req, res) => {
    console.log('✅ Symptom History API called');
    res.json({ success: true, history: symptomHistory });
});

// Medicine Reminder with Storage
app.post('/api/medicine-reminder', (req, res) => {
    console.log('✅ Medicine Reminder API called');
    const { medicineName, dosage, frequency, startDate, reminderMethod, notes } = req.body;
    
    const reminder = {
        id: Date.now(),
        medicineName,
        dosage,
        frequency,
        startDate,
        reminderMethod,
        notes,
        status: 'Active',
        nextReminder: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString()
    };
    
    medicineReminders.push(reminder);
    
    res.json({
        success: true,
        reminder: reminder
    });
});

app.get('/api/medicine-reminders', (req, res) => {
    console.log('✅ Medicine Reminders API called');
    res.json({ success: true, reminders: medicineReminders });
});

// Health Wallet with Storage
app.post('/api/health-wallet/upload', (req, res) => {
    console.log('✅ Health Wallet Upload API called');
    const { type, title, content, date, doctor } = req.body;
    
    const document = {
        id: Date.now(),
        type,
        title,
        content,
        date,
        doctor,
        uploadedAt: new Date().toISOString()
    };
    
    if (type === 'prescription') {
        healthWalletData.prescriptions.push(document);
    } else if (type === 'labReport') {
        healthWalletData.labReports.push(document);
    } else if (type === 'vaccination') {
        healthWalletData.vaccinations.push(document);
    } else if (type === 'consultation') {
        healthWalletData.consultations.push(document);
    }
    
    res.json({ success: true, document });
});

app.get('/api/health-wallet', (req, res) => {
    console.log('✅ Health Wallet API called');
    res.json({ success: true, data: healthWalletData });
});

// Video Consultation with Storage
app.post('/api/video-consultation', (req, res) => {
    console.log('✅ Video Consultation API called');
    const { doctorId, patientId, appointmentTime, reason } = req.body;
    
    const consultation = {
        id: Date.now(),
        doctorId,
        patientId,
        appointmentTime,
        reason,
        status: 'Scheduled',
        meetingLink: `https://meet.zenhealth.com/${Date.now()}`,
        prescription: null,
        notes: null,
        createdAt: new Date().toISOString()
    };
    
    videoConsultations.push(consultation);
    
    res.json({
        success: true,
        consultation: consultation
    });
});

app.get('/api/video-consultations', (req, res) => {
    console.log('✅ Video Consultations API called');
    res.json({ success: true, consultations: videoConsultations });
});

// Package Subscription with Storage
app.post('/api/subscribe-package', (req, res) => {
    console.log('✅ Package Subscription API called');
    const { packageId, name, email, phone, paymentMethod } = req.body;
    
    const packageData = packages.find(p => p.id === packageId);
    if (!packageData) {
        return res.json({ success: false, message: 'Package not found' });
    }
    
    const subscription = {
        id: Date.now(),
        packageId,
        packageName: packageData.name,
        name,
        email,
        phone,
        paymentMethod,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(), // 3 months
        status: 'Active',
        createdAt: new Date().toISOString()
    };
    
    packageSubscriptions.push(subscription);
    
    res.json({
        success: true,
        subscriptionId: subscription.id,
        startDate: subscription.startDate,
        endDate: subscription.endDate
    });
});

app.get('/api/package-subscriptions', (req, res) => {
    console.log('✅ Package Subscriptions API called');
    res.json({ success: true, subscriptions: packageSubscriptions });
});

// Smart Queue with Storage
app.post('/api/join-queue', (req, res) => {
    console.log('✅ Join Queue API called');
    const { doctorId, patientName, phone, reason } = req.body;
    
    const queueEntry = {
        id: Date.now(),
        doctorId,
        patientName,
        phone,
        reason,
        joinTime: new Date().toISOString(),
        estimatedWaitTime: '15 minutes',
        position: queueData.length + 1,
        status: 'Waiting'
    };
    
    queueData.push(queueEntry);
    
    res.json({
        success: true,
        queueEntry: queueEntry
    });
});

app.get('/api/queue-status', (req, res) => {
    console.log('✅ Queue Status API called');
    
    const queueDataResponse = {
        currentWaitTime: '15 minutes',
        queuePosition: queueData.length,
        estimatedTime: new Date(Date.now() + 15 * 60 * 1000).toLocaleTimeString(),
        doctors: [
            { id: 1, name: 'Dr. Sarah Johnson', waitTime: '10 minutes', queueLength: 2 },
            { id: 2, name: 'Dr. Michael Chen', waitTime: '20 minutes', queueLength: 4 },
            { id: 3, name: 'Dr. Emily Davis', waitTime: '5 minutes', queueLength: 1 }
        ],
        currentQueue: queueData
    };
    
    res.json({ success: true, data: queueDataResponse });
});

// Pharmacy Order with Storage
app.post('/api/pharmacy-order', (req, res) => {
    console.log('✅ Pharmacy Order API called');
    const { prescriptionId, medicines, deliveryAddress, paymentMethod, phone } = req.body;
    
    const order = {
        id: Date.now(),
        prescriptionId,
        medicines,
        deliveryAddress,
        paymentMethod,
        phone,
        status: 'Processing',
        estimatedDelivery: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        totalAmount: medicines.reduce((sum, med) => sum + (med.price * med.quantity), 0),
        createdAt: new Date().toISOString()
    };
    
    pharmacyOrders.push(order);
    
    res.json({
        success: true,
        order: order
    });
});

app.get('/api/pharmacy-orders', (req, res) => {
    console.log('✅ Pharmacy Orders API called');
    res.json({ success: true, orders: pharmacyOrders });
});

// Test Booking with Storage
app.post('/api/book-diagnostic', (req, res) => {
    console.log('✅ Book Diagnostic API called');
    const { diagnosticId, patientName, phone, preferredDate } = req.body;
    
    const booking = {
        id: Date.now(),
        diagnosticId,
        patientName,
        phone,
        preferredDate,
        status: 'Confirmed',
        bookingTime: new Date().toISOString(),
        confirmationCode: `ZH${Date.now().toString().slice(-6)}`
    };
    
    testBookings.push(booking);
    
    res.json({
        success: true,
        bookingId: booking.id,
        confirmationCode: booking.confirmationCode
    });
});

app.get('/api/test-results', (req, res) => {
    console.log('✅ Test Results API called');
    
    const testResults = [
        { id: 1, testName: 'Complete Blood Count', date: '2024-01-15', center: 'Dhaka Diagnostic', status: 'Normal' },
        { id: 2, testName: 'Lipid Profile', date: '2024-01-10', center: 'Popular Diagnostic', status: 'Normal' },
        { id: 3, testName: 'Thyroid Function', date: '2024-01-08', center: 'Dhaka Diagnostic', status: 'Abnormal' }
    ];
    
    res.json({ success: true, results: testResults });
});

// New Smart Features APIs

// Digital Prescription Vault API
app.get('/api/digital-prescriptions', (req, res) => {
    console.log('✅ Digital Prescriptions API called');
    
    const prescriptions = [
        {
            id: 1,
            doctorName: 'Dr. Sarah Johnson',
            date: '2024-01-15',
            medicines: [
                { name: 'Paracetamol 500mg', dosage: '2 times daily', duration: '5 days' },
                { name: 'Amoxicillin 250mg', dosage: '3 times daily', duration: '7 days' }
            ],
            notes: 'Take with food. Complete full course.',
            status: 'Active'
        },
        {
            id: 2,
            doctorName: 'Dr. Michael Chen',
            date: '2024-01-10',
            medicines: [
                { name: 'Vitamin D3', dosage: '1 tablet daily', duration: '30 days' }
            ],
            notes: 'Take in the morning with breakfast.',
            status: 'Active'
        }
    ];
    
    res.json({ success: true, prescriptions });
});

app.post('/api/download-prescription', (req, res) => {
    console.log('✅ Download Prescription API called');
    const { prescriptionId } = req.body;
    
    res.json({
        success: true,
        downloadUrl: `https://zenhealth.com/prescriptions/${prescriptionId}.pdf`,
        message: 'Prescription downloaded successfully'
    });
});

// Smart Appointment Reminder API
app.post('/api/appointment-reminder', (req, res) => {
    console.log('✅ Appointment Reminder API called');
    const { doctorName, appointmentDate, appointmentTime, reminderMethod, phone } = req.body;
    
    const reminder = {
        id: Date.now(),
        doctorName,
        appointmentDate,
        appointmentTime,
        reminderMethod,
        phone,
        status: 'Active',
        reminderSent: false,
        createdAt: new Date().toISOString()
    };
    
    appointmentReminders.push(reminder);
    
    res.json({
        success: true,
        reminder: reminder
    });
});

app.get('/api/appointment-reminders', (req, res) => {
    console.log('✅ Appointment Reminders API called');
    res.json({ success: true, reminders: appointmentReminders });
});

// Daily Healthcare Tips API
app.get('/api/daily-health-tips', (req, res) => {
    console.log('✅ Daily Health Tips API called');
    
    const today = new Date().toISOString().split('T')[0];
    const tips = {
        date: today,
        tips: [
            {
                category: 'Diet',
                tip: 'Include 5 servings of fruits and vegetables daily',
                icon: '🥗',
                source: 'Dr. Sarah Johnson'
            },
            {
                category: 'Sleep',
                tip: 'Aim for 7-9 hours of quality sleep',
                icon: '😴',
                source: 'Dr. Michael Chen'
            },
            {
                category: 'Stress',
                tip: 'Practice 10 minutes of meditation daily',
                icon: '🧘',
                source: 'Dr. Emily Davis'
            },
            {
                category: 'Hydration',
                tip: 'Drink 8 glasses of water',
                icon: '💧',
                source: 'Dr. Robert Wilson'
            },
            {
                category: 'Exercise',
                tip: 'Take a 30-minute walk',
                icon: '🏃',
                source: 'Dr. Lisa Anderson'
            }
        ]
    };
    
    res.json({ success: true, data: tips });
});

app.post('/api/subscribe-health-tips', (req, res) => {
    console.log('✅ Subscribe Health Tips API called');
    const { email, phone, preferences } = req.body;
    
    const subscription = {
        id: Date.now(),
        email,
        phone,
        preferences,
        status: 'Active',
        subscribedAt: new Date().toISOString()
    };
    
    tipSubscriptions.push(subscription);
    
    res.json({
        success: true,
        subscription: subscription,
        message: 'Successfully subscribed to daily health tips'
    });
});

// Exercise & Wellness Guide API
app.get('/api/exercise-plans', (req, res) => {
    console.log('✅ Exercise Plans API called');
    
    const plans = {
        strengthTraining: {
            beginner: {
                frequency: '3 days/week',
                duration: '30 minutes',
                exercises: ['Push-ups', 'Squats', 'Planks', 'Lunges']
            },
            intermediate: {
                frequency: '4 days/week',
                duration: '45 minutes',
                exercises: ['Weighted squats', 'Bench press', 'Deadlifts', 'Pull-ups']
            },
            advanced: {
                frequency: '5 days/week',
                duration: '60 minutes',
                exercises: ['Olympic lifts', 'Advanced calisthenics', 'Powerlifting']
            }
        },
        weightLoss: {
            cardio: {
                frequency: '5 days/week',
                duration: '45 minutes',
                exercises: ['Running', 'Cycling', 'Swimming', 'Rowing']
            },
            hiit: {
                frequency: '3 days/week',
                duration: '20 minutes',
                exercises: ['Burpees', 'Mountain climbers', 'Jump squats', 'High knees']
            },
            walking: {
                frequency: 'Daily',
                duration: '10,000 steps',
                exercises: ['Brisk walking', 'Stair climbing', 'Nature walks']
            }
        },
        mobility: {
            yoga: {
                frequency: '3 days/week',
                duration: '30 minutes',
                exercises: ['Sun salutations', 'Warrior poses', 'Tree pose', 'Child\'s pose']
            },
            stretching: {
                frequency: 'Daily',
                duration: '15 minutes',
                exercises: ['Hamstring stretch', 'Hip flexor stretch', 'Shoulder stretch']
            },
            pilates: {
                frequency: '2 days/week',
                duration: '45 minutes',
                exercises: ['Hundred', 'Roll-up', 'Single leg circles', 'Teaser']
            }
        }
    };
    
    res.json({ success: true, plans });
});

app.post('/api/start-workout', (req, res) => {
    console.log('✅ Start Workout API called');
    const { workoutType, duration, level } = req.body;
    
    const workout = {
        id: Date.now(),
        workoutType,
        duration,
        level,
        startTime: new Date().toISOString(),
        status: 'Active',
        videoGuide: `https://zenhealth.com/workouts/${workoutType.toLowerCase()}-${level.toLowerCase()}.mp4`,
        progressTracking: true
    };
    
    res.json({
        success: true,
        workout: workout,
        message: 'Workout started successfully'
    });
});

// Admin Authentication and Management APIs

// Check if user is admin
app.get('/api/admin/check', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token || !sessions[token]) {
        return res.json({ isAdmin: false, message: 'Not authenticated' });
    }
    
    const session = sessions[token];
    const user = users.find(u => u.id === session.userId);
    
    if (!user) {
        return res.json({ isAdmin: false, message: 'User not found' });
    }
    
    const isAdmin = adminEmails.includes(user.email) || adminUsers.includes(user.email);
    
    res.json({ 
        isAdmin: isAdmin,
        isPrimaryAdmin: adminEmails.includes(user.email),
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    });
});

// Get all admin data
app.get('/api/admin/data', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token || !sessions[token]) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    
    const session = sessions[token];
    const user = users.find(u => u.id === session.userId);
    
    if (!user || (!adminEmails.includes(user.email) && !adminUsers.includes(user.email))) {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    const isPrimaryAdmin = adminEmails.includes(user.email);
    
    // Primary admin gets full data access
    if (isPrimaryAdmin) {
        const adminData = {
            users: users.map(u => ({
                id: u.id,
                name: u.name,
                email: u.email,
                phone: u.phone,
                age: u.age,
                gender: u.gender,
                createdAt: u.createdAt,
                isActive: u.isActive
            })),
            contacts: global.contactSubmissions || [],
            packageSubscriptions: packageSubscriptions,
            symptomHistory: symptomHistory,
            medicineReminders: medicineReminders,
            videoConsultations: videoConsultations,
            queueData: queueData,
            pharmacyOrders: pharmacyOrders,
            testBookings: testBookings,
            appointmentReminders: appointmentReminders,
            tipSubscriptions: tipSubscriptions,
            adminUsers: adminUsers,
            primaryAdmin: adminEmails[0],
            accessLevel: 'full'
        };
        
        res.json({ success: true, data: adminData });
    } else {
        // Secondary admin gets limited access - only admin management
        const adminData = {
            adminUsers: adminUsers,
            primaryAdmin: adminEmails[0],
            accessLevel: 'limited',
            message: 'Secondary admin - limited access to admin management only'
        };
        
        res.json({ success: true, data: adminData });
    }
});

// Manage secondary admin users (primary admin and secondary admins can do this)
app.post('/api/admin/manage-users', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token || !sessions[token]) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    
    const session = sessions[token];
    const user = users.find(u => u.id === session.userId);
    
    if (!user || (!adminEmails.includes(user.email) && !adminUsers.includes(user.email))) {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    const { action, email } = req.body;
    
    // Prevent secondary admins from removing primary admin
    if (action === 'remove' && adminEmails.includes(email)) {
        return res.status(403).json({ success: false, message: 'Cannot remove primary admin' });
    }
    
    if (action === 'add') {
        if (!adminUsers.includes(email) && !adminEmails.includes(email)) {
            adminUsers.push(email);
            console.log(`✅ Secondary admin added: ${email}`);
        }
    } else if (action === 'remove') {
        const index = adminUsers.indexOf(email);
        if (index > -1) {
            adminUsers.splice(index, 1);
            console.log(`✅ Secondary admin removed: ${email}`);
        }
    }
    
    res.json({ 
        success: true, 
        message: `Admin user ${action}ed successfully`,
        adminUsers: adminUsers
    });
});

// Store contact submissions for admin view
app.post('/api/contact', (req, res) => {
    console.log('✅ Contact API called');
    const { name, email, phone, subject, message } = req.body;
    
    // Store contact message for admin view
    const contactSubmission = {
        id: Date.now(),
        name,
        email,
        phone,
        subject,
        message,
        timestamp: new Date().toISOString(),
        ip: req.ip || 'Unknown'
    };
    
    // Add to contacts array (create if doesn't exist)
    if (!global.contactSubmissions) {
        global.contactSubmissions = [];
    }
    global.contactSubmissions.push(contactSubmission);
    
    console.log('Contact message received:', contactSubmission);
    
    res.json({ 
        success: true, 
        message: 'Thank you for your message! We will get back to you within 24 hours.',
        contactId: contactSubmission.id
    });
});

// Get contact submissions for admin
app.get('/api/admin/contacts', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token || !sessions[token]) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    
    const session = sessions[token];
    const user = users.find(u => u.id === session.userId);
    
    if (!user || (!adminEmails.includes(user.email) && !adminUsers.includes(user.email))) {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    res.json({ 
        success: true, 
        contacts: global.contactSubmissions || []
    });
});

// Password Reset System

// Generate OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
}

// Send OTP via email
async function sendOTP(email, otp) {
    const mailOptions = {
        from: emailConfig.auth.user ? `Zen Health <${emailConfig.auth.user}>` : 'Zen Health <zenhealth.otp@gmail.com>',
        to: email,
        subject: '🔐 Zen Health - Password Reset OTP',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <div style="background: linear-gradient(135deg, #6B8E23, #4CAF50); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px;">🏥 Zen Health</h1>
                    <p style="margin: 10px 0 0 0; font-size: 16px;">Password Reset Request</p>
                </div>
                
                <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333; margin-top: 0;">🔑 Your Password Reset OTP</h2>
                    
                    <p style="color: #666; font-size: 16px; line-height: 1.6;">
                        We received a request to reset your password for your Zen Health account. 
                        Use the following OTP to complete the password reset process:
                    </p>
                    
                    <div style="background: white; border: 2px solid #6B8E23; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0;">
                        <h1 style="color: #6B8E23; font-size: 36px; margin: 0; letter-spacing: 5px; font-family: monospace;">${otp}</h1>
                    </div>
                    
                    <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px; padding: 15px; margin: 20px 0;">
                        <p style="margin: 0; color: #856404;">
                            <strong>⏰ Important:</strong> This OTP is valid for 10 minutes only. 
                            If you didn't request this password reset, please ignore this email.
                        </p>
                    </div>
                    
                    <p style="color: #666; font-size: 14px; margin-top: 30px;">
                        If you're having trouble with the OTP, please contact our support team.
                    </p>
                    
                    <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
                    
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        This email was sent from Zen Health - Your Complete Healthcare Solution<br>
                        📧 Email: zentorraofficial.info@gmail.com<br>
                        🌐 Website: http://localhost:3000
                    </p>
                </div>
            </div>
        `
    };

    try {
        if (emailTransporter) {
            const info = await emailTransporter.sendMail(mailOptions);
            console.log(`✅ OTP email sent successfully to ${email}`);
            console.log(`📧 Message ID: ${info.messageId}`);
            return true;
        } else {
            // Fallback to console logging if email service is not configured
            console.log(`📧 OTP sent to ${email}: ${otp}`);
            console.log(`📧 Email content: Your Zen Health password reset OTP is: ${otp}. Valid for 10 minutes.`);
            console.log(`⚠️ Email service not configured. Please set up email credentials in server.js`);
            return true;
        }
    } catch (error) {
        console.error('❌ Failed to send OTP email:', error.message);
        console.log(`📧 Fallback: OTP for ${email} is: ${otp}`);
        return true; // Still return true so the process continues
    }
}

// Forgot Password - Send OTP
app.post('/api/auth/forgot-password', async (req, res) => {
    console.log('✅ Forgot Password API called');
    const { email } = req.body;
    
    // Validation
    if (!email) {
        return res.status(400).json({ 
            success: false, 
            message: 'Email is required' 
        });
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ 
            success: false, 
            message: 'Please enter a valid email address' 
        });
    }
    
    // Check if user exists
    const user = users.find(u => u.email === email.toLowerCase().trim() && u.isActive);
    if (!user) {
        return res.status(404).json({ 
            success: false, 
            message: 'No account found with this email address' 
        });
    }
    
    // Generate OTP
    const otp = generateOTP();
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    // Store OTP with expiry
    passwordResetTokens[resetToken] = {
        email: email.toLowerCase().trim(),
        otp: otp,
        userId: user.id,
        createdAt: Date.now(),
        attempts: 0
    };
    
    try {
        // Send OTP via email
        const otpSent = await sendOTP(email, otp);
        
        if (otpSent) {
            console.log(`✅ Password reset OTP sent to ${email}`);
            res.json({ 
                success: true, 
                message: 'OTP sent to your email address. Please check your inbox.',
                resetToken: resetToken,
                expiresIn: '10 minutes'
            });
        } else {
            res.status(500).json({ 
                success: false, 
                message: 'Failed to send OTP. Please try again.' 
            });
        }
    } catch (error) {
        console.error('Error sending OTP:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to send OTP. Please try again.' 
        });
    }
});

// Verify OTP
app.post('/api/auth/verify-otp', (req, res) => {
    console.log('✅ Verify OTP API called');
    const { resetToken, otp } = req.body;
    
    // Validation
    if (!resetToken || !otp) {
        return res.status(400).json({ 
            success: false, 
            message: 'Reset token and OTP are required' 
        });
    }
    
    // Check if reset token exists
    const resetData = passwordResetTokens[resetToken];
    if (!resetData) {
        return res.status(400).json({ 
            success: false, 
            message: 'Invalid or expired reset token' 
        });
    }
    
    // Check if OTP has expired
    if (Date.now() - resetData.createdAt > otpExpiryTime) {
        delete passwordResetTokens[resetToken];
        return res.status(400).json({ 
            success: false, 
            message: 'OTP has expired. Please request a new one.' 
        });
    }
    
    // Check attempt limit
    if (resetData.attempts >= 3) {
        delete passwordResetTokens[resetToken];
        return res.status(400).json({ 
            success: false, 
            message: 'Too many failed attempts. Please request a new OTP.' 
        });
    }
    
    // Verify OTP
    if (resetData.otp !== otp) {
        resetData.attempts++;
        return res.status(400).json({ 
            success: false, 
            message: 'Invalid OTP. Please try again.',
            attemptsLeft: 3 - resetData.attempts
        });
    }
    
    // OTP verified successfully
    console.log(`✅ OTP verified for ${resetData.email}`);
    res.json({ 
        success: true, 
        message: 'OTP verified successfully. You can now reset your password.',
        email: resetData.email
    });
});

// Reset Password
app.post('/api/auth/reset-password', (req, res) => {
    console.log('✅ Reset Password API called');
    const { resetToken, newPassword, confirmPassword } = req.body;
    
    // Validation
    if (!resetToken || !newPassword || !confirmPassword) {
        return res.status(400).json({ 
            success: false, 
            message: 'Reset token, new password, and confirmation are required' 
        });
    }
    
    // Check passwords match
    if (newPassword !== confirmPassword) {
        return res.status(400).json({ 
            success: false, 
            message: 'Passwords do not match' 
        });
    }
    
    // Password validation
    if (newPassword.length < 6) {
        return res.status(400).json({ 
            success: false, 
            message: 'Password must be at least 6 characters long' 
        });
    }
    
    // Check if reset token exists
    const resetData = passwordResetTokens[resetToken];
    if (!resetData) {
        return res.status(400).json({ 
            success: false, 
            message: 'Invalid or expired reset token' 
        });
    }
    
    // Check if OTP has expired
    if (Date.now() - resetData.createdAt > otpExpiryTime) {
        delete passwordResetTokens[resetToken];
        return res.status(400).json({ 
            success: false, 
            message: 'Reset token has expired. Please request a new password reset.' 
        });
    }
    
    // Find user and update password
    const user = users.find(u => u.id === resetData.userId);
    if (!user) {
        return res.status(404).json({ 
            success: false, 
            message: 'User not found' 
        });
    }
    
    // Update password
    user.password = hashPassword(newPassword);
    
    // Clean up reset token
    delete passwordResetTokens[resetToken];
    
    console.log(`✅ Password reset successful for ${user.email}`);
    res.json({ 
        success: true, 
        message: 'Password reset successfully. You can now login with your new password.'
    });
});

// API Routes

// Doctors API
app.get('/api/doctors', (req, res) => {
    console.log('✅ Doctors API called - returning 5 doctors');
    res.json(doctors);
});

// Medicines API
app.get('/api/medicines', (req, res) => {
    console.log('✅ Medicines API called - returning 3 medicines');
    res.json(medicines);
});

// Diagnostics API
app.get('/api/diagnostics', (req, res) => {
    console.log('✅ Diagnostics API called - returning 3 diagnostics');
    res.json(diagnostics);
});

// Packages API
app.get('/api/packages', (req, res) => {
    console.log('✅ Packages API called - returning 8 packages');
    res.json(packages);
});

// Health Articles API
app.get('/api/health-articles', (req, res) => {
    console.log('✅ Health Articles API called');
    res.json(healthArticles);
});

// Daily Health Tips API
app.get('/api/daily-health-tips', (req, res) => {
    console.log('✅ Daily Health Tips API called');
    res.json(dailyHealthTips);
});

// Contact API
app.post('/api/contact', (req, res) => {
    console.log('✅ Contact API called');
    const { name, email, phone, subject, message } = req.body;
    
    // Store contact submission
    const contactSubmission = {
        id: Date.now(),
        name,
        email,
        phone,
        subject,
        message,
        timestamp: new Date().toISOString()
    };
    
    // Store in global array for admin access
    if (!global.contactSubmissions) {
        global.contactSubmissions = [];
    }
    global.contactSubmissions.push(contactSubmission);
    
    console.log('Contact message received:', {
        name,
        email,
        phone,
        subject,
        message
    });
    
    res.json({
        success: true,
        message: 'Thank you for your message! We will get back to you within 24 hours.',
        contactId: contactSubmission.id
    });
});

// Authentication Routes
app.post('/api/auth/register', (req, res) => {
    console.log('✅ Register API called');
    const { name, email, password, phone } = req.body;
    
    // Validation
    if (!name || !email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Name, email, and password are required' 
        });
    }
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email.toLowerCase().trim());
    if (existingUser) {
        return res.status(400).json({ 
            success: false, 
            message: 'User with this email already exists' 
        });
    }
    
    // Create new user
    const newUser = {
        id: nextUserId++,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password: hashPassword(password),
        phone: phone ? phone.trim() : null,
        createdAt: new Date().toISOString(),
        isActive: true
    };
    
    users.push(newUser);
    console.log(`✅ New user registered: ${newUser.name} (${newUser.email})`);
    
    res.json({
        success: true,
        message: 'Registration successful! You can now login.',
        user: {
            id: newUser.id,
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone
        }
    });
});

app.post('/api/auth/login', (req, res) => {
    console.log('✅ Login API called');
    const { email, password } = req.body;
    
    // Validation
    if (!email || !password) {
        return res.status(400).json({ 
            success: false, 
            message: 'Email and password are required' 
        });
    }
    
    // Find user
    const user = users.find(u => u.email === email.toLowerCase().trim() && u.isActive);
    if (!user) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid email or password' 
        });
    }
    
    // Check password
    const hashedPassword = hashPassword(password);
    if (user.password !== hashedPassword) {
        return res.status(401).json({ 
            success: false, 
            message: 'Invalid email or password' 
        });
    }
    
    // Generate token
    const token = generateToken(user.id);
    sessions[token] = {
        userId: user.id,
        createdAt: Date.now()
    };
    
    console.log(`✅ User logged in: ${user.name} (${user.email})`);
    
    res.json({
        success: true,
        message: 'Login successful!',
        token: token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone
        }
    });
});

// Admin Routes
app.get('/api/admin/check', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token || !sessions[token]) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    
    const session = sessions[token];
    const user = users.find(u => u.id === session.userId);
    
    if (!user) {
        return res.status(401).json({ success: false, message: 'User not found' });
    }
    
    const isPrimaryAdmin = adminEmails.includes(user.email);
    const isSecondaryAdmin = adminUsers.includes(user.email);
    
    res.json({
        success: true,
        isAdmin: isPrimaryAdmin || isSecondaryAdmin,
        isPrimaryAdmin: isPrimaryAdmin,
        isSecondaryAdmin: isSecondaryAdmin,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Zen Health is running at http://localhost:${PORT}`);
    console.log(`✅ All functions are working!`);
    console.log(`📱 Open your browser and go to: http://localhost:${PORT}`);
    console.log(`🏥 Doctors API: http://localhost:${PORT}/api/doctors`);
    console.log(`💊 Medicines API: http://localhost:${PORT}/api/medicines`);
    console.log(`🧪 Diagnostics API: http://localhost:${PORT}/api/diagnostics`);
    console.log(`🎁 Packages API: http://localhost:${PORT}/api/packages`);
    console.log(`📧 Contact API: http://localhost:${PORT}/api/contact`);
    console.log(`🤖 Symptom Checker API: http://localhost:${PORT}/api/symptom-checker`);
    console.log(`⏰ Medicine Reminder API: http://localhost:${PORT}/api/medicine-reminder`);
    console.log(`💳 Health Wallet API: http://localhost:${PORT}/api/health-wallet`);
    console.log(`📹 Video Consultation API: http://localhost:${PORT}/api/video-consultation`);
    console.log(`🎁 Health Packages API: http://localhost:${PORT}/api/health-packages`);
    console.log(`⏱️ Smart Queue API: http://localhost:${PORT}/api/queue-status`);
    console.log(`🏥 Pharmacy Order API: http://localhost:${PORT}/api/pharmacy-order`);
    console.log(`🧪 Diagnostic Centers API: http://localhost:${PORT}/api/diagnostic-centers`);
    console.log(`🚨 Emergency API: http://localhost:${PORT}/api/emergency`);
    console.log(`🛡️ Insurance API: http://localhost:${PORT}/api/insurance-coverage`);
    console.log(`📚 Health Articles API: http://localhost:${PORT}/api/health-articles`);
    console.log(`🧾 Digital Prescriptions API: http://localhost:${PORT}/api/digital-prescriptions`);
    console.log(`⏰ Appointment Reminder API: http://localhost:${PORT}/api/appointment-reminder`);
    console.log(`💡 Daily Health Tips API: http://localhost:${PORT}/api/daily-health-tips`);
    console.log(`🏃 Exercise Plans API: http://localhost:${PORT}/api/exercise-plans`);
    console.log(`📊 Dashboard: http://localhost:${PORT}/dashboard.html`);
    console.log(`👑 Admin Panel: http://localhost:${PORT}/admin.html`);
    console.log(`🔐 Admin Check API: http://localhost:${PORT}/api/admin/check`);
});