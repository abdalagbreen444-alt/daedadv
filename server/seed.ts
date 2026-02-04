import { db } from "./db";
import { appointments, contactRequests } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  try {
    const existingAppointments = await db.select().from(appointments).limit(1);
    if (existingAppointments.length > 0) {
      console.log("Database already seeded, skipping...");
      return;
    }

    console.log("Seeding database with sample data...");

    await db.insert(appointments).values([
      {
        fullName: "أحمد محمد علي",
        phone: "050-1234567",
        email: "ahmad@example.com",
        serviceType: "traffic_violations",
        preferredDate: "2026-02-10",
        preferredTime: "10:00",
        notes: "أريد الاعتراض على مخالفة سرعة",
        status: "pending"
      },
      {
        fullName: "יוסף כהן",
        phone: "052-9876543",
        email: "yosef@example.com",
        serviceType: "court_representation",
        preferredDate: "2026-02-12",
        preferredTime: "14:00",
        notes: "ייצוג בבית משפט לתעבורה",
        status: "confirmed"
      },
      {
        fullName: "سارة خالد",
        phone: "054-5555555",
        email: "sara@example.com",
        serviceType: "license_issues",
        preferredDate: "2026-02-15",
        preferredTime: "11:30",
        notes: "استرجاع رخصة قيادة",
        status: "pending"
      }
    ]);

    await db.insert(contactRequests).values([
      {
        fullName: "محمد سعيد",
        phone: "050-1111111",
        email: "m.said@example.com",
        subject: "استفسار عن الخدمات",
        message: "أود معرفة المزيد عن خدمات الاعتراض على المخالفات وتكلفتها",
        status: "new"
      },
      {
        fullName: "דנה לוי",
        phone: "053-2222222",
        email: "dana@example.com",
        subject: "ייעוץ משפטי",
        message: "אני צריכה ייעוץ לגבי דוח שקיבלתי",
        status: "read"
      }
    ]);

    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
