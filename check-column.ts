
import "dotenv/config";
import pg from "pg";

async function main() {
  const client = new pg.Client({
    connectionString: process.env.DATABASE_URL,
  });

  try {
    await client.connect();

    const result = await client.query(`
      SELECT table_schema, column_name
      FROM information_schema.columns
      WHERE table_name = 'courses'
      AND column_name = 'youtube_playlist_id'
    `);

    console.log("Database column check:", result.rows);
  } finally {
    await client.end();
  }
}

main().catch(console.error);
