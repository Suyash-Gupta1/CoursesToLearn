
import { db } from "@/db/drizzle";
import { eq } from "drizzle-orm";
import { users } from "@/db/schema/users";
import { userAchievements } from "@/db/schema/achievements";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const [dbUser] = await db
            .select()
            .from(users)
            .where(eq(users.clerkId, userId))
            .limit(1);

        if (!dbUser) {
            return NextResponse.json({
                success: false,
                message: "User not found in the database. Please sync your account first.",
            }, { status: 404 });
        }

        // Get all achievements
        const allAchievements = await db.query.achievements.findMany();

        // Get achievements earned by this user
        const userAchievementLists = await db.query.userAchievements.findMany({
            where: eq(userAchievements.userId, dbUser.id),
        });

        // Achievement IDs earned by the user
        const earnedAchievementsIds = new Set(
            userAchievementLists.map((ua) => ua.achievementId)
        );

        // Determine earned status and earning date
        const achievementsWithStatus = allAchievements.map((achievement) => ({
            ...achievement,
            earned: earnedAchievementsIds.has(achievement.id),
            earnedAt: userAchievementLists.find(
                (ua) => ua.achievementId === achievement.id
            )?.earnedAt,
        }));

        return NextResponse.json(achievementsWithStatus);

    } catch (error) {
        console.log("Error in GET /api/achievements:", error);

        return NextResponse.json(
            { success: false, message: "Internal Server Error" },
            { status: 500 }
        );
    }
}
