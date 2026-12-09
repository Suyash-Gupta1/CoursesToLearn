import { db } from "./drizzle";
import { users, progress, achievements, userAchievements } from "./schema";
import { eq, count } from "drizzle-orm";

async function main() {
  const allUsers = await db.query.users.findMany({
    columns: {
      id: true,
      name: true,
      email: true,
      points: true,
      currentStreak: true,
    },
  });

  console.log("\n========== USERS ==========");
  console.table(allUsers);

  console.log("\n========== ACHIEVEMENT DEFINITIONS ==========");
  const allAchievements = await db.query.achievements.findMany();
  console.table(
    allAchievements.map((a) => ({
      id: a.id,
      name: a.name,
      criteria: JSON.stringify(a.criteria),
      points: a.points,
    }))
  );

  for (const user of allUsers) {
    console.log(`\n========== PROGRESS FOR ${user.name} ==========`);

    const completed = await db
      .select({ total: count() })
      .from(progress)
      .where(eq(progress.userId, user.id));

    const completedLessons = await db
      .select({ total: count() })
      .from(progress)
      .where(eq(progress.userId, user.id))
      .then(async (rows) => {
        const records = await db.query.progress.findMany({
          where: eq(progress.userId, user.id),
        });
        return records.filter((p) => p.completed).length;
      });

    console.log("Total progress records:", completed[0].total);
    console.log("Completed lessons:", completedLessons);

    const earned = await db.query.userAchievements.findMany({
      where: eq(userAchievements.userId, user.id),
    });

    console.log("Earned achievement records:", earned.length);

    for (const record of earned) {
      const achievement = allAchievements.find(
        (a) => a.id === record.achievementId
      );
      console.log("-", achievement?.name || record.achievementId);
    }
  }
}

main()
  .catch((error) => {
    console.error("Diagnostic failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$client.end();
  });
