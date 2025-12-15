import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  phone: varchar("phone", { length: 20 }),
  bio: text("bio"),
  skills: text("skills"),
  
  // プロフィール情報（レコメンデーション用）
  region: varchar("region", { length: 100 }), // 地域
  age: int("age"), // 年齢
  gender: mysqlEnum("gender", ["male", "female", "other", "prefer_not_to_say"]), // 性別
  occupation: varchar("occupation", { length: 100 }), // 職業
  interests: text("interests"), // 趣向（カンマ区切り）
  profileCompleted: boolean("profileCompleted").default(false).notNull(), // プロフィール完了フラグ
  
  totalEarnings: int("totalEarnings").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Offers (案件) table
 */
export const offers = mysqlTable("offers", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  reward: int("reward").notNull(), // 報酬額（円）
  status: mysqlEnum("status", ["open", "in_progress", "completed", "closed"]).default("open").notNull(),
  
  // ターゲット属性（レコメンデーション用）
  targetRegions: text("targetRegions"), // 対象地域（カンマ区切り）
  targetAgeMin: int("targetAgeMin"), // 対象年齢（最小）
  targetAgeMax: int("targetAgeMax"), // 対象年齢（最大）
  targetGenders: text("targetGenders"), // 対象性別（カンマ区切り）
  targetOccupations: text("targetOccupations"), // 対象職業（カンマ区切り）
  targetInterests: text("targetInterests"), // 対象趣向（カンマ区切り）
  
  createdBy: int("createdBy").notNull(), // 管理者ID
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  deadline: timestamp("deadline"),
});

export type Offer = typeof offers.$inferSelect;
export type InsertOffer = typeof offers.$inferInsert;

/**
 * Applications (応募) table
 */
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  offerId: int("offerId").notNull(),
  userId: int("userId").notNull(),
  message: text("message"),
  status: mysqlEnum("status", ["pending", "approved", "rejected", "completed"]).default("pending").notNull(),
  rewardPaid: int("rewardPaid").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;

/**
 * Earnings (報酬履歴) table
 */
export const earnings = mysqlTable("earnings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  offerId: int("offerId").notNull(),
  applicationId: int("applicationId").notNull(),
  amount: int("amount").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Earning = typeof earnings.$inferSelect;
export type InsertEarning = typeof earnings.$inferInsert;
