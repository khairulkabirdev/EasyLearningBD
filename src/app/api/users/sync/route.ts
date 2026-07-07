import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { users, passwords } = body;

    if (!users || !Array.isArray(users)) {
      return NextResponse.json(
        { success: false, error: "Invalid users list provided." },
        { status: 400 }
      );
    }

    const registry = passwords || {};
    const syncResults = [];

    for (const usr of users) {
      const email = usr.email.toLowerCase().trim();
      const existing = await prisma.user.findUnique({
        where: { email }
      });

      if (existing) {
        // Update user properties
        const updated = await prisma.user.update({
          where: { email },
          data: {
            name: usr.name || existing.name,
            role: usr.role || existing.role
          }
        });
        syncResults.push(updated);
      } else {
        // Create new user in SQLite
        const plainPassword = registry[email] || "Password123!";
        const hashedPassword = await bcrypt.hash(plainPassword, 10);
        const created = await prisma.user.create({
          data: {
            name: usr.name || null,
            email,
            password: hashedPassword,
            role: usr.role || "user"
          }
        });
        syncResults.push(created);
      }
    }

    // Fetch the final set of users from SQLite to return
    const finalDbUsers = await prisma.user.findMany({
      orderBy: { createdAt: "desc" }
    });

    const safeUsers = finalDbUsers.map(({ password, ...user }) => user);

    return NextResponse.json({
      success: true,
      message: `Successfully synchronized ${users.length} users into SQLite Prisma database.`,
      users: safeUsers
    });
  } catch (error: any) {
    console.error("POST /api/users/sync error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to synchronize database" },
      { status: 500 }
    );
  }
}
