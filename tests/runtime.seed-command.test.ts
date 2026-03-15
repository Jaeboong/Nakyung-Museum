import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, test } from "vitest";

type PackageJson = {
  scripts?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

const readPackageJson = () => {
  const fileContents = readFileSync(resolve(process.cwd(), "package.json"), "utf8");
  return JSON.parse(fileContents) as PackageJson;
};

describe("runtime readiness seed command", () => {
  test("package.json exposes a local admin seed runner", () => {
    const packageJson = readPackageJson();

    expect(packageJson.devDependencies?.tsx).toBeTypeOf("string");
    expect(packageJson.scripts?.["seed:admin"]).toBe("tsx scripts/seed-admin.ts");
  });

  test(".env.example documents the admin seed command", () => {
    const envExample = readFileSync(resolve(process.cwd(), ".env.example"), "utf8");

    expect(envExample).toContain("npm run seed:admin");
  });
});
