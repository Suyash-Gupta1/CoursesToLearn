
import "dotenv/config";
import { syncCoursesFromPlaylists } from "./youtube-sync";

async function main() {
  try {
    const result = await syncCoursesFromPlaylists();

    console.log("\nYouTube import finished!");
    console.log("New courses:", result.coursesAdded);
    console.log("New lessons:", result.lessonsAdded);
  } catch (error) {
    console.error("YouTube import failed:", error);
    process.exitCode = 1;
  }
}

main();
