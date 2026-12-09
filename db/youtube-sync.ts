
import { google } from "googleapis";
import { db } from "@/db/drizzle";
import { courses, lessons } from "@/db/schema";
import { and, eq, isNull } from "drizzle-orm";

const BATCH_SIZE = 50;

function calculateDuration(videoCount: number): number {
  return videoCount * 15;
}

function calculatePoints(difficulty: string, videoCount: number): number {
  const basePoints =
    difficulty === "beginner"
      ? 500
      : difficulty === "intermediate"
        ? 750
        : 1000;

  return basePoints + videoCount * 10;
}

function determineDifficulty(title: string) {
  const lowerTitle = title.toLowerCase();

  if (
    lowerTitle.includes("advanced") ||
    lowerTitle.includes("expert") ||
    lowerTitle.includes("deep dive")
  ) {
    return "advanced";
  }

  if (
    lowerTitle.includes("intermediate") ||
    lowerTitle.includes("practical") ||
    lowerTitle.includes("project")
  ) {
    return "intermediate";
  }

  return "beginner";
}

// Fetch all public playlists belonging to your channel
async function fetchChannelPlaylists(youtube: ReturnType<typeof google.youtube>) {
  const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID;

  if (!CHANNEL_ID) {
    throw new Error("YOUTUBE_CHANNEL_ID is not set");
  }

  console.log("Fetching playlists from channel:", CHANNEL_ID);

  let allPlaylists: any[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const response: any = await youtube.playlists.list({
      part: ["snippet", "contentDetails"],
      channelId: CHANNEL_ID,
      maxResults: BATCH_SIZE,
      pageToken,
    });

    const playlists = response.data.items || [];

    allPlaylists = [...allPlaylists, ...playlists];
    pageToken = response.data.nextPageToken || undefined;
  } while (pageToken);

  console.log("Total playlists found:", allPlaylists.length);

  return allPlaylists;
}

// Fetch all videos from a playlist
async function fetchPlaylistVideos(
  youtube: ReturnType<typeof google.youtube>,
  playlistId: string,
  playlistTitle: string
) {
  console.log("Fetching videos:", playlistTitle);

  let allVideos: any[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const response: any = await youtube.playlistItems.list({
      part: ["snippet", "contentDetails"],
      playlistId,
      maxResults: BATCH_SIZE,
      pageToken,
    });

    const videos = response.data.items || [];

    allVideos = [...allVideos, ...videos];
    pageToken = response.data.nextPageToken || undefined;
  } while (pageToken);

  console.log("Videos found:", allVideos.length);

  return allVideos;
}

// Synchronize playlists with the database
export async function syncCoursesFromPlaylists() {
  const API_KEY = process.env.YOUTUBE_API_KEY;

  if (!API_KEY) {
    throw new Error("YOUTUBE_API_KEY is not set");
  }

  if (!process.env.YOUTUBE_CHANNEL_ID) {
    throw new Error("YOUTUBE_CHANNEL_ID is not set");
  }

  const youtube = google.youtube({
    version: "v3",
    auth: API_KEY,
  });

  console.log("Starting YouTube synchronization...");

  const playlists = await fetchChannelPlaylists(youtube);

  const coursePlaylists = playlists.filter((playlist) => {
    const title = playlist.snippet?.title || "";

    return title !== "Uploads" && title !== "Favorites";
  });

  console.log("Course playlists:", coursePlaylists.length);

  let coursesAdded = 0;
  let lessonsAdded = 0;

  for (const playlist of coursePlaylists) {
    const playlistId = playlist.id;

    if (!playlistId || !playlist.snippet) {
      continue;
    }

    const snippet = playlist.snippet;
    const contentDetails = playlist.contentDetails;

    const title = snippet.title || "Untitled Course";

    const description =
      snippet.description ||
      `Complete ${title} course for beginners.`;

    const videoCount = contentDetails?.itemCount || 0;

    const thumbnail =
      snippet.thumbnails?.high?.url ||
      snippet.thumbnails?.default?.url ||
      null;

    const difficulty = determineDifficulty(title);
    const duration = calculateDuration(videoCount);
    const points = calculatePoints(difficulty, videoCount);

    console.log("Processing playlist:", title);

    // Find course using its YouTube playlist ID
    let existingCourse = await db.query.courses.findFirst({
      where: eq(courses.youtubePlaylistId, playlistId),
    });

    // Fallback for courses imported before playlist IDs were stored
    if (!existingCourse) {
      existingCourse = await db.query.courses.findFirst({
        where: and(
          eq(courses.title, title),
          isNull(courses.youtubePlaylistId)
        ),
      });
    }

    let course;

    if (existingCourse) {
      // Update existing course and attach its playlist ID
      const [updatedCourse] = await db
        .update(courses)
        .set({
          youtubePlaylistId: playlistId,
          title,
          description,
          thumbnail,
          duration,
          points,
          updatedAt: new Date(),
        })
        .where(eq(courses.id, existingCourse.id))
        .returning();

      course = updatedCourse;

      console.log("Existing course updated:", title);
    } else {
      // Create a new course
      const [newCourse] = await db
        .insert(courses)
        .values({
          youtubePlaylistId: playlistId,
          title,
          description,
          thumbnail,
          duration,
          points,
        })
        .returning();

      course = newCourse;
      coursesAdded++;

      console.log("New course created:", title);
    }

    // Fetch all videos, including newly added videos
    const videos = await fetchPlaylistVideos(
      youtube,
      playlistId,
      title
    );

    // Get lessons already stored for this course
    const existingLessons = await db.query.lessons.findMany({
      where: eq(lessons.courseId, course.id),
    });

    const existingVideoUrls = new Set(
      existingLessons.map((lesson) => lesson.videoUrl)
    );

    const newLessonValues = [];

    for (let index = 0; index < videos.length; index++) {
      const video = videos[index];

      const videoSnippet = video.snippet;
      const videoId = video.contentDetails?.videoId;

      if (!videoId || !videoSnippet) {
        continue;
      }

      const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

      // Skip videos already present in this course
      if (existingVideoUrls.has(videoUrl)) {
        continue;
      }

      newLessonValues.push({
        title: videoSnippet.title || `Lesson ${index + 1}`,
        content:
          videoSnippet.description ||
          `Watch this video to learn ${title.toLowerCase()}.`,
        videoUrl,
        order: index + 1,
        courseId: course.id,
      });

      existingVideoUrls.add(videoUrl);
    }

    // Insert only new lessons
    if (newLessonValues.length > 0) {
      await db.insert(lessons).values(newLessonValues);

      lessonsAdded += newLessonValues.length;
    }

    console.log(
      `Sync complete: ${title} | New lessons: ${newLessonValues.length}`
    );
  }

  console.log("\nYouTube synchronization complete!");
  console.log("New courses:", coursesAdded);
  console.log("New lessons:", lessonsAdded);

  return {
    coursesAdded,
    lessonsAdded,
  };
}
