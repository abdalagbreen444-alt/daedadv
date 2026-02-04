import { users, verificationCodes, type User, type UpsertUser, type VerificationCode, type InsertVerificationCode } from "@shared/models/auth";
import { db } from "../../db";
import { eq, and, gt, desc } from "drizzle-orm";

export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: UpsertUser): Promise<User>;
  updateUserVerified(id: string, isVerified: boolean): Promise<User | undefined>;
  updateUserPassword(id: string, hashedPassword: string): Promise<User | undefined>;
  createVerificationCode(data: InsertVerificationCode): Promise<VerificationCode>;
  getValidVerificationCode(phone: string, code: string, type: string): Promise<VerificationCode | undefined>;
  markVerificationCodeUsed(id: string): Promise<void>;
  invalidatePreviousCodes(phone: string, type: string): Promise<void>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phone, phone));
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async updateUserVerified(id: string, isVerified: boolean): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ isVerified, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserPassword(id: string, hashedPassword: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ password: hashedPassword, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async createVerificationCode(data: InsertVerificationCode): Promise<VerificationCode> {
    const [code] = await db
      .insert(verificationCodes)
      .values(data)
      .returning();
    return code;
  }

  async getValidVerificationCode(phone: string, code: string, type: string): Promise<VerificationCode | undefined> {
    const [verificationCode] = await db
      .select()
      .from(verificationCodes)
      .where(
        and(
          eq(verificationCodes.phone, phone),
          eq(verificationCodes.code, code),
          eq(verificationCodes.type, type),
          eq(verificationCodes.isUsed, false),
          gt(verificationCodes.expiresAt, new Date())
        )
      )
      .orderBy(desc(verificationCodes.createdAt))
      .limit(1);
    return verificationCode;
  }

  async markVerificationCodeUsed(id: string): Promise<void> {
    await db
      .update(verificationCodes)
      .set({ isUsed: true })
      .where(eq(verificationCodes.id, id));
  }

  async invalidatePreviousCodes(phone: string, type: string): Promise<void> {
    await db
      .update(verificationCodes)
      .set({ isUsed: true })
      .where(
        and(
          eq(verificationCodes.phone, phone),
          eq(verificationCodes.type, type),
          eq(verificationCodes.isUsed, false)
        )
      );
  }
}

export const authStorage = new AuthStorage();
