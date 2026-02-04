import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import bcrypt from "bcryptjs";
import { generateVerificationCode, sendVerificationWhatsApp, formatIsraeliPhone } from "../../twilio";

export function registerAuthRoutes(app: Express): void {
  app.post("/api/client/register", async (req, res) => {
    try {
      const { phone: rawPhone, password, firstName, lastName } = req.body;
      
      if (!rawPhone || !password || !firstName || !lastName) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      // Normalize phone number to international format
      const phone = formatIsraeliPhone(rawPhone);

      if (password.length < 6) {
        return res.status(400).json({ error: "PASSWORD_TOO_SHORT" });
      }

      const existingPhone = await authStorage.getUserByPhone(phone);
      if (existingPhone) {
        return res.status(400).json({ error: "PHONE_EXISTS" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      
      const user = await authStorage.createUser({
        phone,
        password: hashedPassword,
        firstName,
        lastName,
        isVerified: false,
      });

      await authStorage.invalidatePreviousCodes(phone, 'registration');
      
      const code = generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      
      await authStorage.createVerificationCode({
        phone,
        code,
        type: 'registration',
        expiresAt,
      });

      const smsSent = await sendVerificationWhatsApp(phone, code);
      
      if (!smsSent) {
        // In development, continue even if SMS fails and log the code
        if (process.env.NODE_ENV === 'development') {
          console.log(`[DEV MODE] Registration verification code for ${phone}: ${code}`);
          return res.status(201).json({ 
            success: true, 
            message: "Verification code sent (dev mode - check server logs)",
            userId: user.id,
            requiresVerification: true,
            devCode: code // Only in development
          });
        }
        return res.status(500).json({ error: "SMS_FAILED" });
      }

      res.status(201).json({ 
        success: true, 
        message: "Verification code sent",
        userId: user.id,
        requiresVerification: true
      });
    } catch (error) {
      console.error("Error during client registration:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/client/verify-registration", async (req, res) => {
    try {
      const { phone: rawPhone, code } = req.body;
      
      if (!rawPhone || !code) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      // Normalize phone number to international format
      const phone = formatIsraeliPhone(rawPhone);

      const verificationCode = await authStorage.getValidVerificationCode(phone, code, 'registration');
      
      if (!verificationCode) {
        return res.status(400).json({ error: "INVALID_CODE" });
      }

      await authStorage.markVerificationCodeUsed(verificationCode.id);
      
      const user = await authStorage.getUserByPhone(phone);
      if (!user) {
        return res.status(404).json({ error: "USER_NOT_FOUND" });
      }

      await authStorage.updateUserVerified(user.id, true);

      req.session.regenerate((err) => {
        if (err) {
          console.error("Session regeneration failed:", err);
          return res.status(500).json({ error: "Verification failed" });
        }
        (req.session as any).clientId = user.id;
        
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error("Session save failed:", saveErr);
            return res.status(500).json({ error: "Verification failed" });
          }
          res.json({ 
            success: true, 
            user: { 
              id: user.id, 
              phone: user.phone,
              firstName: user.firstName,
              lastName: user.lastName
            } 
          });
        });
      });
    } catch (error) {
      console.error("Error during verification:", error);
      res.status(500).json({ error: "Verification failed" });
    }
  });

  app.post("/api/client/login", async (req, res) => {
    try {
      const { phone: rawPhone, password } = req.body;
      
      if (!rawPhone || !password) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      // Normalize phone number to international format
      const phone = formatIsraeliPhone(rawPhone);

      const user = await authStorage.getUserByPhone(phone);
      if (!user) {
        return res.status(401).json({ error: "INVALID_CREDENTIALS" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "INVALID_CREDENTIALS" });
      }

      await authStorage.invalidatePreviousCodes(phone, 'login');
      
      const code = generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      
      await authStorage.createVerificationCode({
        phone,
        code,
        type: 'login',
        expiresAt,
      });

      const smsSent = await sendVerificationWhatsApp(phone, code);
      
      if (!smsSent) {
        // In development, continue even if SMS fails and log the code
        if (process.env.NODE_ENV === 'development') {
          console.log(`[DEV MODE] Verification code for ${phone}: ${code}`);
          return res.json({ 
            success: true, 
            message: "Verification code sent (dev mode - check server logs)",
            requiresOTP: true,
            devCode: code // Only in development
          });
        }
        return res.status(500).json({ error: "SMS_FAILED" });
      }

      res.json({ 
        success: true, 
        message: "Verification code sent",
        requiresOTP: true
      });
    } catch (error) {
      console.error("Error during client login:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/client/verify-login", async (req, res) => {
    try {
      const { phone: rawPhone, code, rememberMe } = req.body;
      
      if (!rawPhone || !code) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      // Normalize phone number to international format
      const phone = formatIsraeliPhone(rawPhone);

      const verificationCode = await authStorage.getValidVerificationCode(phone, code, 'login');
      
      if (!verificationCode) {
        return res.status(400).json({ error: "INVALID_CODE" });
      }

      await authStorage.markVerificationCodeUsed(verificationCode.id);
      
      const user = await authStorage.getUserByPhone(phone);
      if (!user) {
        return res.status(404).json({ error: "USER_NOT_FOUND" });
      }

      req.session.regenerate((err) => {
        if (err) {
          console.error("Session regeneration failed:", err);
          return res.status(500).json({ error: "Login failed" });
        }
        (req.session as any).clientId = user.id;
        
        if (rememberMe && req.session.cookie) {
          req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
        }
        
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error("Session save failed:", saveErr);
            return res.status(500).json({ error: "Login failed" });
          }
          res.json({ 
            success: true, 
            user: { 
              id: user.id, 
              phone: user.phone,
              firstName: user.firstName,
              lastName: user.lastName
            } 
          });
        });
      });
    } catch (error) {
      console.error("Error during login verification:", error);
      res.status(500).json({ error: "Login verification failed" });
    }
  });

  app.post("/api/client/resend-code", async (req, res) => {
    try {
      const { phone: rawPhone, type } = req.body;
      
      if (!rawPhone || !type) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      // Normalize phone number to international format
      const phone = formatIsraeliPhone(rawPhone);

      if (type !== 'registration' && type !== 'login' && type !== 'password_reset') {
        return res.status(400).json({ error: "INVALID_TYPE" });
      }

      await authStorage.invalidatePreviousCodes(phone, type);
      
      const code = generateVerificationCode();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      
      await authStorage.createVerificationCode({
        phone,
        code,
        type,
        expiresAt,
      });

      const smsSent = await sendVerificationWhatsApp(phone, code);
      
      if (!smsSent) {
        // In development, continue even if SMS fails and log the code
        if (process.env.NODE_ENV === 'development') {
          console.log(`[DEV MODE] Resent verification code for ${phone}: ${code}`);
          return res.json({ 
            success: true, 
            message: "Verification code resent (dev mode)",
            devCode: code
          });
        }
        return res.status(500).json({ error: "SMS_FAILED" });
      }

      res.json({ success: true, message: "Verification code resent" });
    } catch (error) {
      console.error("Error resending code:", error);
      res.status(500).json({ error: "Failed to resend code" });
    }
  });

  app.post("/api/client/forgot-password", async (req, res) => {
    try {
      const { phone: rawPhone } = req.body;
      
      if (!rawPhone) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      // Normalize phone number to international format
      const phone = formatIsraeliPhone(rawPhone);

      const user = await authStorage.getUserByPhone(phone);
      
      if (user) {
        await authStorage.invalidatePreviousCodes(phone, 'password_reset');
        
        const code = generateVerificationCode();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        
        await authStorage.createVerificationCode({
          phone,
          code,
          type: 'password_reset',
          expiresAt,
        });

        const smsSent = await sendVerificationWhatsApp(phone, code);
        
        // In development, log and return the code for testing
        if (!smsSent && process.env.NODE_ENV === 'development') {
          console.log(`[DEV MODE] Password reset code for ${phone}: ${code}`);
          return res.json({ 
            success: true, 
            message: "If this phone number is registered, you will receive a reset code",
            devCode: code
          });
        }
      }

      res.json({ success: true, message: "If this phone number is registered, you will receive a reset code" });
    } catch (error) {
      console.error("Error processing reset request:", error);
      res.json({ success: true, message: "If this phone number is registered, you will receive a reset code" });
    }
  });

  app.post("/api/client/verify-reset-code", async (req, res) => {
    try {
      const { phone: rawPhone, code } = req.body;
      
      if (!rawPhone || !code) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      // Normalize phone number to international format
      const phone = formatIsraeliPhone(rawPhone);

      const verificationCode = await authStorage.getValidVerificationCode(phone, code, 'password_reset');
      
      if (!verificationCode) {
        return res.status(400).json({ error: "INVALID_CODE" });
      }

      res.json({ success: true, message: "Code verified" });
    } catch (error) {
      console.error("Error verifying reset code:", error);
      res.status(500).json({ error: "Verification failed" });
    }
  });

  app.post("/api/client/reset-password", async (req, res) => {
    try {
      const { phone: rawPhone, code, newPassword } = req.body;
      
      if (!rawPhone || !code || !newPassword) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      // Normalize phone number to international format
      const phone = formatIsraeliPhone(rawPhone);

      if (newPassword.length < 6) {
        return res.status(400).json({ error: "PASSWORD_TOO_SHORT" });
      }

      const verificationCode = await authStorage.getValidVerificationCode(phone, code, 'password_reset');
      
      if (!verificationCode) {
        return res.status(400).json({ error: "INVALID_CODE" });
      }

      await authStorage.markVerificationCodeUsed(verificationCode.id);
      
      const user = await authStorage.getUserByPhone(phone);
      if (!user) {
        return res.status(404).json({ error: "USER_NOT_FOUND" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await authStorage.updateUserPassword(user.id, hashedPassword);

      res.json({ success: true, message: "Password reset successfully" });
    } catch (error) {
      console.error("Error resetting password:", error);
      res.status(500).json({ error: "Failed to reset password" });
    }
  });

  app.post("/api/client/change-password", isAuthenticated, async (req: any, res) => {
    try {
      const clientId = (req.session as any)?.clientId;
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ error: "PASSWORD_TOO_SHORT" });
      }

      const user = await authStorage.getUser(clientId);
      if (!user) {
        return res.status(404).json({ error: "USER_NOT_FOUND" });
      }

      const isValidPassword = await bcrypt.compare(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "WRONG_PASSWORD" });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await authStorage.updateUserPassword(user.id, hashedPassword);

      res.json({ success: true, message: "Password changed successfully" });
    } catch (error) {
      console.error("Error changing password:", error);
      res.status(500).json({ error: "Failed to change password" });
    }
  });

  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const clientId = (req.session as any)?.clientId;
      const user = await authStorage.getUser(clientId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ 
        id: user.id, 
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  app.post("/api/client/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Session destruction failed:", err);
        return res.status(500).json({ error: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });
}
