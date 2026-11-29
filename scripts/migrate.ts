import "dotenv/config";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import path from "path";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL manquant dans .env");
  }

  // 🆕 Chemin ABSOLU vers le dossier drizzle (indépendant du CWD)
  const migrationsFolder = path.resolve(__dirname, "..", "drizzle");

  console.log("🔄 Migration en cours...");
  console.log("📁 Dossier migrations :", migrationsFolder);

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);

  await migrate(db, { migrationsFolder });

  // 🆕 Vérification post-migration : story_reactions doit exister
  const result = await pool.query(
    `SELECT EXISTS (
      SELECT FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name = 'story_reactions'
    ) AS exists`
  );
  if (!result.rows[0].exists) {
    throw new Error("❌ La table story_reactions n'existe pas après migration !");
  }
  console.log("✅ story_reactions présente en DB");

  console.log("✅ Migrations appliquées avec succès");

  await pool.end();
}

main().catch((err) => {
  console.error("❌ Erreur de migration :", err);
  process.exit(1);
});