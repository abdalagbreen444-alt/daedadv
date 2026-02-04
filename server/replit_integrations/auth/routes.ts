import type { Express } from "express";
import { authStorage } from "./storage";
import { isAuthenticated } from "./replitAuth";
import bcrypt from "bcryptjs";

export function registerAuthRoutes(app: Express): void {
  app.post("/api/client/register", async (req, res) => {
    try {
      const { username, password, phone, fullName, email } = req.body;
      
      if (!username || !password || !phone) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }

      if (username.length < 3) {
        return res.status(400).json({ error: "USERNAME_TOO_SHORT" });
      }

      if (password.length < 6) {
        return res.status(400).json({ error: "PASSWORD_TOO_SHORT" });
      }

      const existingUsername = await authStorage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ error: "USERNAME_EXISTS" });
      }

      const existingPhone = await authStorage.getUserByPhone(phone);
      if (existingPhone) {
        return res.status(400).json({ error: "PHONE_EXISTS" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      
      const user = await authStorage.createUser({
        username,
        password: hashedPassword,
        phone,
        fullName: fullName || null,
        email: email || null,
      });

      req.session.regenerate((err) => {
        if (err) {
          console.error("Session regeneration failed:", err);
          return res.status(500).json({ error: "Registration failed" });
        }
        (req.session as any).clientId = user.id;
        
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error("Session save failed:", saveErr);
            return res.status(500).json({ error: "Registration failed" });
          }
          res.status(201).json({ 
            success: true, 
            user: { 
              id: user.id, 
              username: user.username, 
              phone: user.phone,
              fullName: user.fullName 
            } 
          });
        });
      });
    } catch (error) {
      console.error("Error during client registration:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/client/login", async (req, res) => {
    try {
      const { username, password, rememberMe } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      const user = await authStorage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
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
              username: user.username, 
              phone: user.phone,
              fullName: user.fullName 
            } 
          });
        });
      });
    } catch (error) {
      console.error("Error during client login:", error);
      res.status(500).json({ error: "Login failed" });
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
        username: user.username, 
        phone: user.phone,
        fullName: user.fullName 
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
