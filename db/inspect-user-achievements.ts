import { db } from "./drizzle";
import { users, progress, achievements, userAchievements } from "./schema";
import { eq, count } from "drizzle-orm";

async function main() {
  const allUsers = await db.query.users.findMany();

  console.log("\n========== USER RECORDS ==========");

  for (const user of allUsers) {
    const progressRecords = await db.query.progress.findMany({
      where: eq(progress.userId, user.id),
    });

    const earned = await db.query.userAchievements.findMany({
      where: eq(userAchievements.userId, user.id),
    });

    console.log({
      id: user.id,
      name: user.name,
      username: user.username,
      clerkIdPrefix: user.clerkId?.slice(0, 10),
      totalProgress: progressRecords.length,
      completedLessons: progressRecords.filter(p => p.completed).length,
      earnedAchievements: earned.length,
    });
  }

  console.log("\n========== ACHIEVEMENT DEFINITIONS ==========");
  const definitions = await db.query.achievements.findMany();

  console.table(definitions.map(a => ({
    name: a.name,
    criteria: JSON.stringify(a.criteria),
  })));

  console.log("\nTotal definitions:", definitions.length);
}

main()
  .catch(console.error)
  .finally(async () => {
    await db.$client.end();
  });
