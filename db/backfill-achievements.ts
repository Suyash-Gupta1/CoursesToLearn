import { db } from "./drizzle";
import { users } from "./schema/users";
import { progress } from "./schema/progress";
import { achievements, userAchievements } from "./schema/achievements";
import { eq, and, count, sql } from "drizzle-orm";

const targetUserId = "730f8864-e6bf-4ced-9c60-e188e029bd7d";

async function main() {
  await db.transaction(async (tx) => {
    const [user] = await tx
      .select()
      .from(users)
      .where(eq(users.id, targetUserId))
      .limit(1);

    if (!user) {
      throw new Error("Target user not found");
    }

    const [completed] = await tx
      .select({ total: count() })
      .from(progress)
      .where(
        and(
          eq(progress.userId, targetUserId),
          eq(progress.completed, true)
        )
      );

    const definitions = await tx.query.achievements.findMany();

    const alreadyEarned = await tx.query.userAchievements.findMany({
      where: eq(userAchievements.userId, targetUserId),
    });

    const earnedIds = new Set(
      alreadyEarned.map((item) => item.achievementId)
    );

    console.log("User:", user.name);
    console.log("Completed lessons:", completed.total);
    console.log("Current points:", user.points);

    let awardedCount = 0;
    let awardedPoints = 0;

    for (const achievement of definitions) {
      const criteria = achievement.criteria as {
        type: string;
        count?: number;
        days?: number;
      };

      let eligible = false;

      if (criteria.type === "lessons_completed") {
        eligible = completed.total >= (criteria.count || 0);
      } else if (criteria.type === "streak") {
        eligible = user.currentStreak >= (criteria.days || 0);
      }

      if (!eligible || earnedIds.has(achievement.id)) {
        continue;
      }

      const inserted = await tx
        .insert(userAchievements)
        .values({
          userId: targetUserId,
          achievementId: achievement.id,
        })
        .onConflictDoNothing()
        .returning({ id: userAchievements.id });

      if (inserted.length > 0) {
        await tx
          .update(users)
          .set({
            points: sql`${users.points} + ${achievement.points}`,
          })
          .where(eq(users.id, targetUserId));

        awardedCount++;
        awardedPoints += achievement.points;

        console.log(
          `AWARDED: ${achievement.name} (+${achievement.points} points)`
        );
      }
    }

    console.log("\n========== BACKFILL RESULT ==========");
    console.log("New achievements:", awardedCount);
    console.log("Points added:", awardedPoints);
    console.log("Previous points:", user.points);
    console.log("Expected new points:", user.points + awardedPoints);
  });
}

main()
  .catch(console.error)
  .finally(async () => {
    await db.$client.end();
  });
