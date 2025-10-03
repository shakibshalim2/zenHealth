// 📧 Email Configuration for Zen Health OTP System
// Update this file with your email credentials

module.exports = {
    // Email service configuration
    emailConfig: {
        // Gmail configuration
        service: 'gmail',
        auth: {
            user: 'mayshakaosar16@gmail.com',     // Your Gmail address
            pass: 'your-app-password-here'        // 16-character Gmail App Password
        }
    },
    
    // Email settings
    fromEmail: 'Zen Health <mayshakaosar16@gmail.com>',
    fromName: 'Zen Health',
    
    // 📧 INSTRUCTIONS TO ENABLE EMAIL SENDING:
    // ═══════════════════════════════════════════════════════════════
    // 
    // STEP 1: Enable 2-Factor Authentication on Gmail
    // ------------------------------------------------
    // 1. Go to https://myaccount.google.com/security
    // 2. Click "2-Step Verification"
    // 3. Follow the steps to enable 2FA
    //
    // STEP 2: Create Gmail App Password
    // ----------------------------------
    // 1. Go to https://myaccount.google.com/apppasswords
    // 2. Select "App": Choose "Mail"
    // 3. Select "Device": Choose "Windows Computer" or "Other"
    // 4. Click "Generate"
    // 5. Copy the 16-character password (format: xxxx xxxx xxxx xxxx)
    // 6. Paste it above as 'pass' value (remove spaces)
    //
    // STEP 3: Update and Restart Server
    // ----------------------------------
    // 1. Replace 'your-app-password-here' with your App Password
    // 2. Save this file
    // 3. Restart the server: node server.js
    // 4. Test the forgot password feature
    //
    // ═══════════════════════════════════════════════════════════════
    //
    // EXAMPLE:
    // auth: {
    //     user: 'mayshakaosar16@gmail.com',
    //     pass: 'abcd efgh ijkl mnop'  // Your 16-char App Password
    // }
    //
    // NOTE: If email is not configured, OTP will be shown in the
    // server console for testing purposes.
    //
    // ═══════════════════════════════════════════════════════════════
};
