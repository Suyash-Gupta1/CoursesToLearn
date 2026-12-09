
import { db } from "@/db/drizzle";
import { eq } from "drizzle-orm";
import { users } from "@/db/schema/users";
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const { userId } = await auth();
    const clerkUser = await currentUser();

    if (!userId || !clerkUser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const existingUser = await db.query.users.findFirst({
      where: eq(users.clerkId, userId),
    });

    const email = clerkUser.emailAddresses[0]?.emailAddress;
    const firstName = clerkUser.firstName?.trim();
    const lastName = clerkUser.lastName?.trim();

    const name =
      [firstName, lastName].filter(Boolean).join(" ") ||
      clerkUser.username ||
      email?.split("@")[0] ||
      "Learner";

    const username =
      clerkUser.username ||
      email?.split("@")[0] ||
      `user_${Date.now()}`;

    if (!existingUser) {
      const [newUser] = await db
        .insert(users)
        .values({
          clerkId: userId,
          email: email,
          name: name,
          username: username,
          avatarUrl: clerkUser.imageUrl || "",
          points: 0,
          level: 1,
          currentStreak: 0,
          longestStreak: 0,
          lastActive: new Date(),
        })
        .returning();

      return NextResponse.json({
        success: true,
        user: newUser,
        message: "User synced successfully",
      });
    }

    const [updatedUser] = await db
      .update(users)
      .set({
        name: name,
        email: email,
        username: clerkUser.username || existingUser.username || username,
        avatarUrl: clerkUser.imageUrl || existingUser.avatarUrl,
        updatedAt: new Date(),
      })
      .where(eq(users.clerkId, userId))
      .returning();

    return NextResponse.json({
      success: true,
      user: updatedUser,
      message: "User updated successfully",
    });
  } catch (error) {
    console.error("Error syncing user data:", error);

    return NextResponse.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
