import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  displayName: text("display_name").notNull(),
  avatar: text("avatar"),
  bio: text("bio"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const posts = pgTable("posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  artType: text("art_type").notNull(), // 'digital-art', 'ai-generated', 'meme', 'layered'
  layers: integer("layers").default(1),
  hasAudio: boolean("has_audio").default(false),
  hasVideo: boolean("has_video").default(false),
  tags: text("tags").array(),
  likes: integer("likes").default(0),
  comments: integer("comments").default(0),
  shares: integer("shares").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userCustomization = pgTable("user_customization", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  theme: text("theme").default('dark'),
  fontFamily: text("font_family").default('inter'),
  backgroundColor: text("background_color").default('gradient-purple-pink'),
  displayMode: text("display_mode").default('embedded'), // 'embedded' or 'framed'
  smoothTransitions: boolean("smooth_transitions").default(true),
  hoverEffects: boolean("hover_effects").default(true),
  autoPlayMedia: boolean("auto_play_media").default(false),
  customColors: json("custom_colors"),
});

export const likes = pgTable("likes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  postId: varchar("post_id").notNull().references(() => posts.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertPostSchema = createInsertSchema(posts).omit({
  id: true,
  userId: true,
  likes: true,
  comments: true,
  shares: true,
  createdAt: true,
});

export const insertCustomizationSchema = createInsertSchema(userCustomization).omit({
  id: true,
  userId: true,
});

export const insertLikeSchema = createInsertSchema(likes).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type UserCustomization = typeof userCustomization.$inferSelect;
export type InsertCustomization = z.infer<typeof insertCustomizationSchema>;
export type Like = typeof likes.$inferSelect;
export type InsertLike = z.infer<typeof insertLikeSchema>;
