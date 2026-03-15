import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

import { db, dbClient } from "../src/lib/db/client";
import { users } from "../src/lib/db/schema";

process.loadEnvFile?.(".env");

const getRequiredEnv = (key: "ADMIN_EMAIL" | "ADMIN_PASSWORD" | "ADMIN_NAME") => {
  const value = process.env[key]?.trim();

  if (!value) {
    throw new Error(`${key} is required in .env`);
  }

  return value;
};

async function seedAdmin() {
  const email = getRequiredEnv("ADMIN_EMAIL");
  const password = getRequiredEnv("ADMIN_PASSWORD");
  const name = getRequiredEnv("ADMIN_NAME");
  const passwordHash = await bcrypt.hash(password, 12);

  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existingUser) {
    await db
      .update(users)
      .set({
        name,
        passwordHash,
      })
      .where(eq(users.email, email));

    console.log(`Admin user synced from .env: ${email}`);
    return;
  }

  await db.insert(users).values({
    email,
    passwordHash,
    name,
  });

  console.log(`Admin user created from .env: ${email}`);
}

seedAdmin()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await dbClient.end({ timeout: 1 });
  });
