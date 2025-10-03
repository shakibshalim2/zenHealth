# 📧 Email OTP System Setup Guide

## ✅ Current Status

**The OTP system is NOW WORKING in development mode!**

- ✅ Server is configured with your email: `mayshakaosar16@gmail.com`
- ⚠️ Email sending is NOT yet configured (App Password needed)
- 🧪 OTP is shown in the **SERVER CONSOLE** for testing

---

## 🧪 How to Test Right Now (Development Mode)

### Step 1: Go to Your Website
- Open `http://localhost:3000` in your browser
- Click on **Login** or **Register**

### Step 2: Request Password Reset
- Click **"Forgot Password?"**
- Enter email: `mayshakaosar16@gmail.com`
- Click **"Send OTP"**

### Step 3: Get OTP from Console
- Look at your **SERVER CONSOLE** (PowerShell/CMD window)
- You'll see a box like this:
```
═══════════════════════════════════════
📧 DEVELOPMENT MODE - OTP FOR TESTING
═══════════════════════════════════════
Email: mayshakaosar16@gmail.com
OTP: 123456
Valid for: 10 minutes
═══════════════════════════════════════
```

### Step 4: Enter OTP
- Copy the 6-digit OTP from console
- Paste it in the website
- Click **"Verify OTP"**

### Step 5: Reset Password
- Enter your new password
- Click **"Reset Password"**
- Done! ✅

---

## 🔧 How to Enable Real Email Sending

### Step 1: Enable 2-Factor Authentication

1. Go to: https://myaccount.google.com/security
2. Find **"2-Step Verification"**
3. Click **"Get Started"** and follow the steps
4. Complete 2FA setup with your phone

### Step 2: Create Gmail App Password

1. Go to: https://myaccount.google.com/apppasswords
   - If the link doesn't work, search "App Passwords" in Google Account settings
2. You might need to verify your identity
3. Select options:
   - **App**: Choose "Mail"
   - **Device**: Choose "Windows Computer" or "Other (Custom name)"
   - Type: "Zen Health"
4. Click **"Generate"**
5. Google will show a 16-character password like: `abcd efgh ijkl mnop`
6. **COPY THIS PASSWORD** (you won't see it again!)

### Step 3: Update Configuration

1. Open `email-config.js` file in your project
2. Find this line:
   ```javascript
   pass: 'your-app-password-here'
   ```
3. Replace it with your App Password (remove spaces):
   ```javascript
   pass: 'abcdefghijklmnop'
   ```
4. Save the file

### Step 4: Restart Server

1. Stop the current server (Ctrl+C in the console)
2. Start it again:
   ```bash
   node server.js
   ```
3. You should see: `✅ Email transporter initialized`

### Step 5: Test Email Sending

1. Go to `http://localhost:3000`
2. Click **"Forgot Password?"**
3. Enter: `mayshakaosar16@gmail.com`
4. Check your **Gmail inbox** for the OTP email!

---

## 📧 Email Configuration Example

Your `email-config.js` should look like this after configuration:

```javascript
module.exports = {
    emailConfig: {
        service: 'gmail',
        auth: {
            user: 'mayshakaosar16@gmail.com',
            pass: 'abcdefghijklmnop'  // Your 16-char App Password (no spaces)
        }
    },
    fromEmail: 'Zen Health <mayshakaosar16@gmail.com>',
    fromName: 'Zen Health'
};
```

---

## 🎨 What the OTP Email Looks Like

When configured, users will receive a beautiful email with:
- 🏥 Zen Health branding
- 🔑 Large, clear 6-digit OTP code
- ⏰ Expiry warning (10 minutes)
- 📧 Contact information
- 🎨 Professional gradient design

---

## 🔧 Troubleshooting

### Problem: "Failed to send OTP"
**Solution**: 
- Check if 2FA is enabled on your Gmail
- Verify App Password is correct (16 characters, no spaces)
- Make sure you're using `mayshakaosar16@gmail.com` as the email

### Problem: Not receiving emails
**Solution**:
- Check your Gmail's **Spam** folder
- Verify the App Password is saved correctly
- Restart the server after making changes
- Check server console for error messages

### Problem: "Invalid credentials"
**Solution**:
- Generate a NEW App Password
- Make sure to copy it exactly (no spaces)
- Update `email-config.js`
- Restart server

### Problem: OTP not showing in console
**Solution**:
- Make sure server is running (check console)
- Email should be registered in the system
- Check for any error messages in red

---

## 🚀 Quick Commands

### Start Server
```bash
node server.js
```

### Restart Server (Windows)
```bash
taskkill /F /IM node.exe
node server.js
```

### Check if Server is Running
- Open: http://localhost:3000
- Server console should show: `🚀 Zen Health is running at http://localhost:3000`

---

## ✅ Success Indicators

**Development Mode (Current):**
- OTP appears in server console
- Message says "DEVELOPMENT MODE"
- No actual email sent

**Production Mode (After Setup):**
- Console shows: `✅ OTP email sent successfully`
- Email received in inbox
- Console shows: `📧 Message ID: <message-id>`

---

## 🔐 Security Notes

1. **Never share your App Password** - it's like your Gmail password
2. **Don't commit email-config.js to Git** - add it to .gitignore
3. **Use different App Passwords** for different applications
4. **Revoke unused App Passwords** from Google Account settings
5. **OTPs expire after 10 minutes** - security feature

---

## 📞 Need Help?

If you're still having issues:

1. Check the server console for detailed error messages
2. Verify all steps were followed correctly
3. Try creating a new App Password
4. Make sure Gmail account is active and accessible
5. Check if your antivirus/firewall is blocking the connection

---

## 🎉 That's It!

Your OTP system is fully functional! It works in development mode now (console OTP) and can be upgraded to send real emails by following the setup steps above.

**Current Status**: ✅ Working (Development Mode)
**Next Step**: Set up Gmail App Password for real email sending

---

*Last Updated: 2025*
*Zen Health - Your Complete Healthcare Solution*

