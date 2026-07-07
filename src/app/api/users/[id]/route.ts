import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";
import bcrypt from "bcryptjs";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: NextRequest, context: RouteParams) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const { name, email, role, password } = body;

    const dataToUpdate: any = {};
    if (name !== undefined) dataToUpdate.name = name || null;
    if (email !== undefined) dataToUpdate.email = email.toLowerCase().trim();
    if (role !== undefined) dataToUpdate.role = role;
    if (password) {
      dataToUpdate.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: dataToUpdate
    });

    const { password: _, ...safeUser } = updatedUser;
    return NextResponse.json({ success: true, user: safeUser });
  } catch (error: any) {
    console.error(`PATCH /api/users/${context} error:`, error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update user account" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, context: RouteParams) {
  try {
    const { id } = await context.params;

    await prisma.user.delete({
      where: { id }
    });

    return NextResponse.json({ success: true, message: "User deleted successfully" });
  } catch (error: any) {
    console.error(`DELETE /api/users/${context} error:`, error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete user account" },
      { status: 500 }
    );
  }
}
