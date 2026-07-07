import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

let prismaInstance: PrismaClient | null = null;

async function seedAdmin(client: PrismaClient) {
  try {
    const adminEmail = "admin@dashboard.com";
    const existingAdmin = await client.user.findUnique({
      where: { email: adminEmail }
    });
    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash("AdminPass123!", 10);
      await client.user.create({
        data: {
          name: "SaaS Administrator",
          email: adminEmail,
          password: hashedPassword,
          role: "admin"
        }
      });
      console.log("-----------------------------------------");
      console.log("Seeded default Admin User:");
      console.log(`Email: ${adminEmail}`);
      console.log("Password: AdminPass123!");
      console.log("-----------------------------------------");
    }
  } catch (error) {
    console.error("Error seeding default admin:", error);
  }
}

export function getPrisma(): PrismaClient {
  if (!prismaInstance) {
    prismaInstance = new PrismaClient();
    seedAdmin(prismaInstance).catch((err) => {
      console.error("Prisma lazy seed failure:", err);
    });
  }
  return prismaInstance;
}

export const prisma = getPrisma();
