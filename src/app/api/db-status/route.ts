import { NextResponse } from "next/server";
import { prisma } from "../../../lib/db";

export async function GET() {
  try {
    const userCount = await prisma.user.count();
    const adminCount = await prisma.user.count({
      where: { role: "admin" }
    });

    return NextResponse.json({
      success: true,
      provider: "sqlite",
      location: "./prisma/dev.db",
      totalUsers: userCount,
      totalAdmins: adminCount,
      totalStandard: userCount - adminCount,
      prismaVersion: "5.22.0",
      health: "HEAL_OK",
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("GET /api/db-status error:", error);
    return NextResponse.json({
      success: false,
      provider: "sqlite",
      health: "ERROR",
      error: error.message || "Failed to communicate with SQLite"
    });
  }
}
