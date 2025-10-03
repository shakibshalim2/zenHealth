# DocTime - Healthcare Platform

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) healthcare platform inspired by DocTime, featuring online consultations, medicine ordering, diagnostic services, and healthcare packages.

## 🎨 Design Theme

The application uses a beautiful olive green and yellowish color scheme:
- **Primary Color**: Olive Green (#6B8E23)
- **Secondary Color**: Khaki/Yellowish (#F0E68C)
- **Accent Color**: Gold (#FFD700)
- **Background**: Clean white with light gray accents

## ✨ Features

### Core Functionality
- **User Authentication**: Secure registration and login system
- **Doctor Consultations**: Video consultation booking and management
- **Medicine Ordering**: Online medicine ordering with home delivery
- **Diagnostic Services**: Book diagnostic tests with home sample collection
- **Healthcare Packages**: Subscription-based healthcare plans
- **User Dashboard**: Comprehensive dashboard for managing health services

### User Roles
- **Patients**: Book consultations, order medicines, book diagnostics
- **Doctors**: Manage consultations, update patient records
- **Admin**: Platform management and oversight

### Key Pages
- **Home**: Landing page with service overview
- **Doctors**: Browse and search for healthcare professionals
- **Medicines**: Search and order medicines online
- **Diagnostics**: Book diagnostic tests
- **Packages**: Healthcare subscription plans
- **Dashboard**: User-specific dashboard with activity overview

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd doctime-clone
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/doctime
   JWT_SECRET=your_jwt_secret_key_here
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   PORT=5000
   ```

5. **Start the application**
   
   **Development mode (both frontend and backend):**
   ```bash
   npm run dev
   ```
   
   **Or start separately:**
   
   Backend only:
   ```bash
   npm run server
   ```
   
   Frontend only:
   ```bash
   npm run client
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🏗️ Project Structure

```
doctime-clone/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   └── index.js        # Entry point
│   └── package.json
├── models/                 # MongoDB models
├── routes/                 # API routes
├── middleware/             # Custom middleware
├── server.js              # Express server
└── package.json           # Backend dependencies
```

## 🛠️ Technology Stack

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: ODM for MongoDB
- **JWT**: Authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation

### Frontend
- **React.js**: UI library
- **React Router**: Client-side routing
- **Axios**: HTTP client
- **React Hook Form**: Form management
- **React Toastify**: Notifications
- **React Icons**: Icon library

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor by ID
- `POST /api/doctors` - Create doctor profile
- `GET /api/doctors/specializations` - Get specializations

### Consultations
- `POST /api/consultations` - Book consultation
- `GET /api/consultations` - Get user consultations
- `GET /api/consultations/:id` - Get consultation details
- `PUT /api/consultations/:id/status` - Update consultation status

### Medicines
- `GET /api/medicines` - Get all medicines
- `GET /api/medicines/:id` - Get medicine details
- `POST /api/medicines/order` - Place order
- `GET /api/medicines/orders` - Get user orders

### Diagnostics
- `GET /api/diagnostics` - Get diagnostic tests
- `POST /api/diagnostics/book` - Book diagnostic test
- `GET /api/diagnostics/bookings` - Get user bookings

### Packages
- `GET /api/packages` - Get healthcare packages
- `POST /api/packages/subscribe` - Subscribe to package
- `GET /api/packages/my-packages` - Get user packages

## 🎨 UI Components

### Design System
- **Color Palette**: Olive green primary with yellowish accents
- **Typography**: Inter font family for modern readability
- **Components**: Card-based layout with smooth animations
- **Responsive**: Mobile-first design approach

### Key Components
- **Navbar**: Navigation with user authentication
- **Footer**: Links and contact information
- **Cards**: Service and content display
- **Forms**: User input with validation
- **Buttons**: Consistent styling with hover effects

## 🔧 Development

### Available Scripts

**Backend:**
- `npm start` - Start production server
- `npm run server` - Start development server with nodemon
- `npm run dev` - Start both frontend and backend

**Frontend:**
- `npm start` - Start React development server
- `npm run build` - Build for production
- `npm test` - Run tests

### Code Style
- ESLint configuration for consistent code style
- Prettier for code formatting
- Component-based architecture
- Responsive design principles

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_secure_jwt_secret
EMAIL_USER=your_production_email
EMAIL_PASS=your_production_email_password
PORT=5000
```

### Deployment Platforms
- **Frontend**: Vercel, Netlify, or any static hosting
- **Backend**: Heroku, DigitalOcean, AWS, or any Node.js hosting
- **Database**: MongoDB Atlas for cloud database

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the existing issues in the repository
2. Create a new issue with detailed information
3. Contact the development team

## 🙏 Acknowledgments

- Inspired by DocTime healthcare platform
- Built with modern web technologies
- Designed for accessibility and user experience
- Follows healthcare industry best practices

---

**Note**: This is a demonstration project. For production use, ensure proper security measures, data validation, and compliance with healthcare regulations.
