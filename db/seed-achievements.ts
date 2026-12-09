import { db } from "./drizzle";
import { achievements, userAchievements } from "./schema/achievements";
import { count } from "drizzle-orm";

const achievementData = [
  {
    name: "First Step",
    description: "Complete your first lesson.",
    icon: "🎯",
    points: 10,
    criteria: { type: "lessons_completed", count: 1 },
  },
  {
    name: "Getting Started",
    description: "Complete 5 lessons.",
    icon: "📚",
    points: 25,
    criteria: { type: "lessons_completed", count: 5 },
  },
  {
    name: "Knowledge Seeker",
    description: "Complete 10 lessons.",
    icon: "🧠",
    points: 50,
    criteria: { type: "lessons_completed", count: 10 },
  },
  {
    name: "Dedicated Learner",
    description: "Complete 25 lessons.",
    icon: "🏆",
    points: 100,
    criteria: { type: "lessons_completed", count: 25 },
  },
  {
    name: "Learning Master",
    description: "Complete 50 lessons.",
    icon: "⭐",
    points: 200,
    criteria: { type: "lessons_completed", count: 50 },
  },
  {
    name: "Consistency Matters",
    description: "Maintain a 3-day learning streak.",
    icon: "🔥",
    points: 30,
    criteria: { type: "streak", days: 3 },
  },
  {
    name: "Week Warrior",
    description: "Maintain a 7-day learning streak.",
    icon: "💪",
    points: 75,
    criteria: { type: "streak", days: 7 },
  },
  {
    name: "Unstoppable",
    description: "Maintain a 14-day learning streak.",
    icon: "🚀",
    points: 150,
    criteria: { type: "streak", days: 14 },
  },
];

async function main() {
  const before = await db
    .select({ total: count() })
    .from(achievements);

  console.log("Achievements before seeding:", before[0].total);

  await db
    .insert(achievements)
    .values(achievementData)
    .onConflictDoNothing({ target: achievements.name });

  const after = await db
    .select({ total: count() })
    .from(achievements);

  const earned = await db
    .select({ total: count() })
    .from(userAchievements);

  console.log("Achievements after seeding:", after[0].total);
  console.log("User achievement records:", earned[0].total);

  const all = await db.query.achievements.findMany();

  console.table(
    all.map((achievement) => ({
      name: achievement.name,
      points: achievement.points,
      criteria: JSON.stringify(achievement.criteria),
    }))
  );
}

main()
  .catch((error) => {
    console.error("Achievement seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$client.end();
  });
