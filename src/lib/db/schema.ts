import { relations, sql } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

type ArtistExhibition = {
  title: string;
  year: number;
  venue: string;
};

type ArtistContacts = {
  email?: string;
  instagram?: string;
  behance?: string;
};

export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull().default(""),
  year: integer("year").notNull(),
  color: varchar("color", { length: 7 }).notNull().default("#FFFFFF"),
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  order: integer("order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(false),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

export const artworks = pgTable("artworks", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  medium: varchar("medium", { length: 255 }).default(""),
  dimensions: varchar("dimensions", { length: 100 }).default(""),
  year: integer("year"),
  imageUrl: varchar("image_url", { length: 500 }).notNull(),
  thumbnailUrl: varchar("thumbnail_url", { length: 500 }),
  description: text("description"),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

export const artistProfile = pgTable("artist_profile", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  bio: text("bio").notNull().default(""),
  education: jsonb("education")
    .$type<string[]>()
    .notNull()
    .default(sql`'[]'::jsonb`),
  exhibitions: jsonb("exhibitions")
    .$type<ArtistExhibition[]>()
    .notNull()
    .default(sql`'[]'::jsonb`),
  awards: jsonb("awards").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  profileImageUrl: varchar("profile_image_url", { length: 500 }),
  contacts: jsonb("contacts")
    .$type<ArtistContacts>()
    .notNull()
    .default(sql`'{}'::jsonb`),
  updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }),
  createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
});

export const projectsRelations = relations(projects, ({ many }) => ({
  artworks: many(artworks),
}));

export const artworksRelations = relations(artworks, ({ one }) => ({
  project: one(projects, {
    fields: [artworks.projectId],
    references: [projects.id],
  }),
}));
