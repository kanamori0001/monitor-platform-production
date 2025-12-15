import { eq, and, gte, lte, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, offers, applications, earnings, Offer, Application, Earning } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phone", "bio", "skills", "region", "occupation", "interests"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.age !== undefined) {
      values.age = user.age;
      updateSet.age = user.age;
    }
    if (user.gender !== undefined) {
      values.gender = user.gender;
      updateSet.gender = user.gender;
    }
    if (user.profileCompleted !== undefined) {
      values.profileCompleted = user.profileCompleted;
      updateSet.profileCompleted = user.profileCompleted;
    }
    if (user.totalEarnings !== undefined) {
      values.totalEarnings = user.totalEarnings;
      updateSet.totalEarnings = user.totalEarnings;
    }
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserProfile(userId: number, profileData: {
  region?: string;
  age?: number;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  occupation?: string;
  interests?: string;
  bio?: string;
  skills?: string;
  phone?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({
    ...profileData,
    profileCompleted: true,
    updatedAt: new Date(),
  }).where(eq(users.id, userId));
}

// Offers
export async function getOffers(filters?: {
  status?: string;
  category?: string;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  if (filters?.status) {
    const result = await db.select().from(offers).where(eq(offers.status, filters.status as any)).limit(filters?.limit || 100);
    return result;
  }
  
  const result = await db.select().from(offers).limit(filters?.limit || 100);
  return result;
}

export async function getOfferById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(offers).where(eq(offers.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createOffer(offerData: {
  title: string;
  description: string;
  category: string;
  reward: number;
  deadline?: Date;
  targetRegions?: string;
  targetAgeMin?: number;
  targetAgeMax?: number;
  targetGenders?: string;
  targetOccupations?: string;
  targetInterests?: string;
  createdBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(offers).values(offerData);
  return result;
}

// Applications
export async function getApplicationsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(applications).where(eq(applications.userId, userId));
}

export async function getApplicationsByOfferId(offerId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(applications).where(eq(applications.offerId, offerId));
}

export async function createApplication(applicationData: {
  offerId: number;
  userId: number;
  message?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(applications).values(applicationData);
  return result;
}

export async function updateApplicationStatus(
  applicationId: number,
  status: 'pending' | 'approved' | 'rejected' | 'completed',
  rewardPaid?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateData: any = { status, updatedAt: new Date() };
  if (rewardPaid !== undefined) {
    updateData.rewardPaid = rewardPaid;
  }

  await db.update(applications).set(updateData).where(eq(applications.id, applicationId));
}

// Earnings
export async function getEarningsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(earnings).where(eq(earnings.userId, userId));
}

export async function createEarning(earningData: {
  userId: number;
  offerId: number;
  applicationId: number;
  amount: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(earnings).values(earningData);
  
  // Update user's total earnings
  await db.update(users).set({
    totalEarnings: sql`${users.totalEarnings} + ${earningData.amount}`,
  }).where(eq(users.id, earningData.userId));

  return result;
}

// Recommendation logic
export async function getRecommendedOffers(userId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) return [];

  const user = await getUserById(userId);
  if (!user) return [];

  // Get all open offers
  const allOffers = await db.select().from(offers).where(eq(offers.status, 'open'));

  // Calculate match score for each offer
  const scoredOffers = allOffers.map(offer => {
    let score = 0;

    // Region match
    if (offer.targetRegions && user.region) {
      const targetRegions = offer.targetRegions.split(',').map(r => r.trim());
      if (targetRegions.includes(user.region)) {
        score += 30;
      }
    }

    // Age match
    if (offer.targetAgeMin && offer.targetAgeMax && user.age) {
      if (user.age >= offer.targetAgeMin && user.age <= offer.targetAgeMax) {
        score += 25;
      }
    }

    // Gender match
    if (offer.targetGenders && user.gender) {
      const targetGenders = offer.targetGenders.split(',').map(g => g.trim());
      if (targetGenders.includes(user.gender)) {
        score += 20;
      }
    }

    // Occupation match
    if (offer.targetOccupations && user.occupation) {
      const targetOccupations = offer.targetOccupations.split(',').map(o => o.trim());
      if (targetOccupations.includes(user.occupation)) {
        score += 15;
      }
    }

    // Interests match
    if (offer.targetInterests && user.interests) {
      const targetInterests = offer.targetInterests.split(',').map(i => i.trim().toLowerCase());
      const userInterests = user.interests.split(',').map(i => i.trim().toLowerCase());
      const matchCount = targetInterests.filter(ti => userInterests.some(ui => ui.includes(ti) || ti.includes(ui))).length;
      score += matchCount * 10;
    }

    return { offer, score };
  });

  // Sort by score and return top matches
  return scoredOffers
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.offer);
}
