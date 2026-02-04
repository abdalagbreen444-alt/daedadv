import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAppointmentSchema, insertContactRequestSchema, insertAvailableSlotSchema, insertUpdateSchema } from "@shared/schema";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import bcrypt from "bcryptjs";
import { containsProhibitedContent } from "./contentFilter";

const bookingRateLimiter: Map<string, number> = new Map();

const isAdminAuthenticated = async (req: Request, res: Response, next: NextFunction) => {
  const adminId = (req.session as any)?.adminId;
  if (!adminId) {
    return res.status(401).json({ error: "Admin authentication required" });
  }
  const admin = await storage.getAdminById(adminId);
  if (!admin) {
    return res.status(401).json({ error: "Admin authentication required" });
  }
  (req as any).admin = admin;
  next();
};

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  await setupAuth(app);
  registerAuthRoutes(app);
  registerObjectStorageRoutes(app);
  
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password, rememberMe } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }
      const admin = await storage.getAdminByUsername(username);
      if (!admin) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const isValidPassword = await bcrypt.compare(password, admin.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      req.session.regenerate((err) => {
        if (err) {
          console.error("Session regeneration failed:", err);
          return res.status(500).json({ error: "Login failed" });
        }
        (req.session as any).adminId = admin.id;
        
        if (rememberMe && req.session.cookie) {
          req.session.cookie.maxAge = 30 * 24 * 60 * 60 * 1000;
        }
        
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error("Session save failed:", saveErr);
            return res.status(500).json({ error: "Login failed" });
          }
          res.json({ success: true, admin: { id: admin.id, username: admin.username } });
        });
      });
    } catch (error) {
      console.error("Error during admin login:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.get("/api/admin/session", async (req, res) => {
    const adminId = (req.session as any)?.adminId;
    if (!adminId) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const admin = await storage.getAdminById(adminId);
    if (!admin) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    res.json({ admin: { id: admin.id, username: admin.username } });
  });

  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error("Session destruction failed:", err);
        return res.status(500).json({ error: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });

  app.post("/api/appointments", async (req, res) => {
    try {
      const validatedData = insertAppointmentSchema.parse(req.body);
      
      if (!validatedData.fullName || !validatedData.phone || !validatedData.serviceType || 
          !validatedData.preferredDate || !validatedData.preferredTime || !validatedData.notes) {
        return res.status(400).json({ error: "MISSING_FIELDS" });
      }
      
      if ((validatedData.notes?.length || 0) < 10) {
        return res.status(400).json({ error: "NOTES_TOO_SHORT" });
      }
      
      if (containsProhibitedContent(validatedData.notes || '') || 
          containsProhibitedContent(validatedData.fullName)) {
        return res.status(400).json({ error: "PROHIBITED_CONTENT" });
      }
      
      const clientIdentifier = (req.session as any)?.clientId || req.ip || 'anonymous';
      const lastBookingTime = bookingRateLimiter.get(clientIdentifier);
      const oneHour = 60 * 60 * 1000;
      
      if (lastBookingTime && (Date.now() - lastBookingTime) < oneHour) {
        const remainingMinutes = Math.ceil((oneHour - (Date.now() - lastBookingTime)) / (60 * 1000));
        return res.status(429).json({ error: "RATE_LIMIT", remainingMinutes });
      }
      
      const userId = (req.session as any)?.clientId || null;
      const appointment = await storage.createAppointment({ ...validatedData, userId });
      
      bookingRateLimiter.set(clientIdentifier, Date.now());
      
      res.status(201).json(appointment);
    } catch (error) {
      console.error("Error creating appointment:", error);
      res.status(400).json({ error: "INVALID_DATA" });
    }
  });

  app.get("/api/my-appointments", async (req, res) => {
    try {
      const userId = (req.session as any)?.clientId;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const appointments = await storage.getAppointmentsByUserId(userId);
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching user appointments:", error);
      res.status(500).json({ error: "Failed to fetch appointments" });
    }
  });

  app.get("/api/appointments", isAdminAuthenticated, async (req, res) => {
    try {
      const appointments = await storage.getAppointments();
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ error: "Failed to fetch appointments" });
    }
  });

  app.get("/api/appointments/:id", isAdminAuthenticated, async (req, res) => {
    try {
      const appointment = await storage.getAppointment(req.params.id);
      if (!appointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      console.error("Error fetching appointment:", error);
      res.status(500).json({ error: "Failed to fetch appointment" });
    }
  });

  app.patch("/api/appointments/:id", isAdminAuthenticated, async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }
      const updated = await storage.updateAppointmentStatus(req.params.id, status);
      if (!updated) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating appointment:", error);
      res.status(500).json({ error: "Failed to update appointment" });
    }
  });

  app.delete("/api/appointments/:id", isAdminAuthenticated, async (req, res) => {
    try {
      await storage.deleteAppointment(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting appointment:", error);
      res.status(500).json({ error: "Failed to delete appointment" });
    }
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactRequestSchema.parse(req.body);
      const contact = await storage.createContactRequest(validatedData);
      res.status(201).json(contact);
    } catch (error) {
      console.error("Error creating contact request:", error);
      res.status(400).json({ error: "Invalid contact data" });
    }
  });

  app.get("/api/contact", isAdminAuthenticated, async (req, res) => {
    try {
      const contacts = await storage.getContactRequests();
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  app.get("/api/contact/:id", isAdminAuthenticated, async (req, res) => {
    try {
      const contact = await storage.getContactRequest(req.params.id);
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.json(contact);
    } catch (error) {
      console.error("Error fetching contact:", error);
      res.status(500).json({ error: "Failed to fetch contact" });
    }
  });

  app.patch("/api/contact/:id", isAdminAuthenticated, async (req, res) => {
    try {
      const { status, adminReply } = req.body;
      
      if (adminReply !== undefined) {
        const updated = await storage.updateContactRequestReply(req.params.id, adminReply);
        if (!updated) {
          return res.status(404).json({ error: "Contact not found" });
        }
        return res.json(updated);
      }
      
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }
      const updated = await storage.updateContactRequestStatus(req.params.id, status);
      if (!updated) {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating contact:", error);
      res.status(500).json({ error: "Failed to update contact" });
    }
  });

  app.delete("/api/contact/:id", isAdminAuthenticated, async (req, res) => {
    try {
      await storage.deleteContactRequest(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting contact:", error);
      res.status(500).json({ error: "Failed to delete contact" });
    }
  });

  app.post("/api/available-slots", isAdminAuthenticated, async (req, res) => {
    try {
      const validatedData = insertAvailableSlotSchema.parse(req.body);
      const slot = await storage.createAvailableSlot(validatedData);
      res.status(201).json(slot);
    } catch (error) {
      console.error("Error creating available slot:", error);
      res.status(400).json({ error: "Invalid slot data" });
    }
  });

  app.get("/api/available-slots", isAdminAuthenticated, async (req, res) => {
    try {
      const slots = await storage.getAvailableSlots();
      res.json(slots);
    } catch (error) {
      console.error("Error fetching slots:", error);
      res.status(500).json({ error: "Failed to fetch slots" });
    }
  });

  app.get("/api/available-slots/active", async (req, res) => {
    try {
      const slots = await storage.getActiveAvailableSlots();
      res.json(slots);
    } catch (error) {
      console.error("Error fetching active slots:", error);
      res.status(500).json({ error: "Failed to fetch active slots" });
    }
  });

  app.patch("/api/available-slots/:id", isAdminAuthenticated, async (req, res) => {
    try {
      const updated = await storage.updateAvailableSlot(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Slot not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating slot:", error);
      res.status(500).json({ error: "Failed to update slot" });
    }
  });

  app.delete("/api/available-slots/:id", isAdminAuthenticated, async (req, res) => {
    try {
      await storage.deleteAvailableSlot(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting slot:", error);
      res.status(500).json({ error: "Failed to delete slot" });
    }
  });

  app.post("/api/updates", isAdminAuthenticated, async (req, res) => {
    try {
      const validatedData = insertUpdateSchema.parse(req.body);
      const update = await storage.createUpdate(validatedData);
      res.status(201).json(update);
    } catch (error) {
      console.error("Error creating update:", error);
      res.status(400).json({ error: "Invalid update data" });
    }
  });

  app.get("/api/updates", isAdminAuthenticated, async (req, res) => {
    try {
      const updates = await storage.getUpdates();
      res.json(updates);
    } catch (error) {
      console.error("Error fetching updates:", error);
      res.status(500).json({ error: "Failed to fetch updates" });
    }
  });

  app.get("/api/updates/published", async (req, res) => {
    try {
      const updates = await storage.getPublishedUpdates();
      res.json(updates);
    } catch (error) {
      console.error("Error fetching published updates:", error);
      res.status(500).json({ error: "Failed to fetch updates" });
    }
  });

  app.patch("/api/updates/:id", isAdminAuthenticated, async (req, res) => {
    try {
      const updated = await storage.updateUpdate(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "Update not found" });
      }
      res.json(updated);
    } catch (error) {
      console.error("Error updating update:", error);
      res.status(500).json({ error: "Failed to update" });
    }
  });

  app.delete("/api/updates/:id", isAdminAuthenticated, async (req, res) => {
    try {
      await storage.deleteUpdate(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting update:", error);
      res.status(500).json({ error: "Failed to delete update" });
    }
  });

  return httpServer;
}
