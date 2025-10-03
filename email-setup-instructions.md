# 📧 Email Setup Instructions for Zen Health OTP System

## 🔧 Current Status
The OTP system is now configured to send actual emails, but you need to set up email credentials.

## 📋 Setup Options

### Option 1: Gmail Setup (Recommended)
1. **Create a Gmail account** for sending OTPs (e.g., `zenhealth.otp@gmail.com`)
2. **Enable 2-Factor Authentication** on the Gmail account
3. **Generate an App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
4. **Update server.js**:
   ```javascript
   const emailConfig = {
       service: 'gmail',
       auth: {
           user: 'your-email@gmail.com',
           pass: 'your-16-character-app-password'
       }
   };
   ```

### Option 2: Other Email Services
You can use any SMTP service:

```javascript
const emailConfig = {
    host: 'smtp.your-provider.com',
    port: 587,
    secure: false,
    auth: {
        user: 'your-email@domain.com',
        pass: 'your-password'
    }
};
```

### Option 3: Development Mode (Current)
If you don't want to set up email right now, the system will:
- Log OTPs to the server console
- Show OTPs in the terminal
- Still work for testing purposes

## 🚀 Quick Test Setup

For immediate testing, you can use these temporary credentials:

1. **Update server.js** with your Gmail credentials
2. **Restart the server**: `node server.js`
3. **Test forgot password** on the website
4. **Check your email** for the OTP

## 📧 Email Template Features

The OTP emails include:
- ✅ Professional Zen Health branding
- ✅ Large, clear OTP display
- ✅ Security warnings
- ✅ Expiry time information
- ✅ Contact information
- ✅ Responsive design

## 🔒 Security Notes

- Never commit email credentials to version control
- Use environment variables for production
- Consider using email service providers like SendGrid, Mailgun, or AWS SES
- Implement rate limiting for OTP requests

## 🛠️ Troubleshooting

**If emails aren't sending:**
1. Check Gmail app password is correct
2. Verify 2FA is enabled
3. Check server console for error messages
4. Ensure firewall allows SMTP connections

**Common errors:**
- `Invalid login`: Wrong app password
- `Connection timeout`: Network/firewall issue
- `Authentication failed`: 2FA not enabled

## 📞 Support

If you need help setting up email, the system will fall back to console logging, so the forgot password feature will still work for testing.
