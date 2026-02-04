import { 
  adminUsers, 
  appointments, 
  contactRequests,
  availableSlots,
  updates,
  type AdminUser, 
  type InsertAdminUser,
  type Appointment,
  type InsertAppointment,
  type ContactRequest,
  type InsertContactRequest,
  type AvailableSlot,
  type InsertAvailableSlot,
  type Update,
  type InsertUpdate
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, gte } from "drizzle-orm";

export interface IStorage {
  getAdminById(id: string): Promise<AdminUser | undefined>;
  getAdminByUsername(username: string): Promise<AdminUser | undefined>;
  createAdmin(user: InsertAdminUser): Promise<AdminUser>;
  
  createAppointment(appointment: InsertAppointment & { userId?: string | null }): Promise<Appointment>;
  getAppointments(): Promise<Appointment[]>;
  getAppointment(id: string): Promise<Appointment | undefined>;
  getAppointmentsByUserId(userId: string): Promise<Appointment[]>;
  updateAppointmentStatus(id: string, status: string): Promise<Appointment | undefined>;
  deleteAppointment(id: string): Promise<boolean>;
  
  createContactRequest(contact: InsertContactRequest): Promise<ContactRequest>;
  getContactRequests(): Promise<ContactRequest[]>;
  getContactRequest(id: string): Promise<ContactRequest | undefined>;
  updateContactRequestStatus(id: string, status: string): Promise<ContactRequest | undefined>;
  updateContactRequestReply(id: string, adminReply: string): Promise<ContactRequest | undefined>;
  deleteContactRequest(id: string): Promise<boolean>;
  
  createAvailableSlot(slot: InsertAvailableSlot): Promise<AvailableSlot>;
  getAvailableSlots(): Promise<AvailableSlot[]>;
  getActiveAvailableSlots(): Promise<AvailableSlot[]>;
  getAvailableSlot(id: string): Promise<AvailableSlot | undefined>;
  updateAvailableSlot(id: string, data: Partial<InsertAvailableSlot>): Promise<AvailableSlot | undefined>;
  deleteAvailableSlot(id: string): Promise<boolean>;
  
  createUpdate(update: InsertUpdate): Promise<Update>;
  getUpdates(): Promise<Update[]>;
  getPublishedUpdates(): Promise<Update[]>;
  getUpdate(id: string): Promise<Update | undefined>;
  updateUpdate(id: string, data: Partial<InsertUpdate>): Promise<Update | undefined>;
  deleteUpdate(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getAdminById(id: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.id, id));
    return admin || undefined;
  }

  async getAdminByUsername(username: string): Promise<AdminUser | undefined> {
    const [admin] = await db.select().from(adminUsers).where(eq(adminUsers.username, username));
    return admin || undefined;
  }

  async createAdmin(insertAdmin: InsertAdminUser): Promise<AdminUser> {
    const [admin] = await db.insert(adminUsers).values(insertAdmin).returning();
    return admin;
  }

  async createAppointment(appointment: InsertAppointment & { userId?: string | null }): Promise<Appointment> {
    const [newAppointment] = await db.insert(appointments).values(appointment).returning();
    return newAppointment;
  }

  async getAppointments(): Promise<Appointment[]> {
    return await db.select().from(appointments).orderBy(desc(appointments.createdAt));
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment || undefined;
  }

  async getAppointmentsByUserId(userId: string): Promise<Appointment[]> {
    return await db.select().from(appointments).where(eq(appointments.userId, userId)).orderBy(desc(appointments.createdAt));
  }

  async updateAppointmentStatus(id: string, status: string): Promise<Appointment | undefined> {
    const [updated] = await db
      .update(appointments)
      .set({ status })
      .where(eq(appointments.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAppointment(id: string): Promise<boolean> {
    await db.delete(appointments).where(eq(appointments.id, id));
    return true;
  }

  async createContactRequest(contact: InsertContactRequest): Promise<ContactRequest> {
    const [newContact] = await db.insert(contactRequests).values(contact).returning();
    return newContact;
  }

  async getContactRequests(): Promise<ContactRequest[]> {
    return await db.select().from(contactRequests).orderBy(desc(contactRequests.createdAt));
  }

  async getContactRequest(id: string): Promise<ContactRequest | undefined> {
    const [contact] = await db.select().from(contactRequests).where(eq(contactRequests.id, id));
    return contact || undefined;
  }

  async updateContactRequestStatus(id: string, status: string): Promise<ContactRequest | undefined> {
    const [updated] = await db
      .update(contactRequests)
      .set({ status })
      .where(eq(contactRequests.id, id))
      .returning();
    return updated || undefined;
  }

  async updateContactRequestReply(id: string, adminReply: string): Promise<ContactRequest | undefined> {
    const [updated] = await db
      .update(contactRequests)
      .set({ adminReply, repliedAt: new Date(), status: 'replied' })
      .where(eq(contactRequests.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteContactRequest(id: string): Promise<boolean> {
    await db.delete(contactRequests).where(eq(contactRequests.id, id));
    return true;
  }

  async createAvailableSlot(slot: InsertAvailableSlot): Promise<AvailableSlot> {
    const [newSlot] = await db.insert(availableSlots).values(slot).returning();
    return newSlot;
  }

  async getAvailableSlots(): Promise<AvailableSlot[]> {
    return await db.select().from(availableSlots).orderBy(availableSlots.date);
  }

  async getActiveAvailableSlots(): Promise<AvailableSlot[]> {
    const today = new Date().toISOString().split('T')[0];
    return await db
      .select()
      .from(availableSlots)
      .where(eq(availableSlots.isActive, true))
      .orderBy(availableSlots.date);
  }

  async getAvailableSlot(id: string): Promise<AvailableSlot | undefined> {
    const [slot] = await db.select().from(availableSlots).where(eq(availableSlots.id, id));
    return slot || undefined;
  }

  async updateAvailableSlot(id: string, data: Partial<InsertAvailableSlot>): Promise<AvailableSlot | undefined> {
    const [updated] = await db
      .update(availableSlots)
      .set(data)
      .where(eq(availableSlots.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAvailableSlot(id: string): Promise<boolean> {
    const result = await db.delete(availableSlots).where(eq(availableSlots.id, id));
    return true;
  }

  async createUpdate(update: InsertUpdate): Promise<Update> {
    const [newUpdate] = await db.insert(updates).values(update).returning();
    return newUpdate;
  }

  async getUpdates(): Promise<Update[]> {
    return await db.select().from(updates).orderBy(desc(updates.createdAt));
  }

  async getPublishedUpdates(): Promise<Update[]> {
    return await db
      .select()
      .from(updates)
      .where(eq(updates.isPublished, true))
      .orderBy(desc(updates.createdAt));
  }

  async getUpdate(id: string): Promise<Update | undefined> {
    const [update] = await db.select().from(updates).where(eq(updates.id, id));
    return update || undefined;
  }

  async updateUpdate(id: string, data: Partial<InsertUpdate>): Promise<Update | undefined> {
    const [updated] = await db
      .update(updates)
      .set(data)
      .where(eq(updates.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteUpdate(id: string): Promise<boolean> {
    await db.delete(updates).where(eq(updates.id, id));
    return true;
  }
}

export const storage = new DatabaseStorage();
