import { eq, desc } from 'drizzle-orm';
import { db } from './index.ts';
import { families, users, childProfiles, tasks } from './schema.ts';

// 1. Families
export async function getFamilies() {
  try {
    return await db.select().from(families).orderBy(desc(families.createdAt));
  } catch (error) {
    console.error('Failed to get families:', error);
    throw new Error('Database query failed: getFamilies', { cause: error });
  }
}

export async function createFamily(familyName: string) {
  try {
    const result = await db
      .insert(families)
      .values({ familyName })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to create family:', error);
    throw new Error('Database query failed: createFamily', { cause: error });
  }
}

// 2. Users
export async function getOrCreateUser(data: {
  uid?: string;
  name: string;
  email?: string;
  role?: 'PARENT' | 'CHILD';
  avatarUrl?: string;
  familyId?: string;
}) {
  try {
    if (data.email) {
      const existing = await db
        .select()
        .from(users)
        .where(eq(users.email, data.email));
      if (existing.length > 0) {
        return existing[0];
      }
    }

    const result = await db
      .insert(users)
      .values({
        uid: data.uid,
        name: data.name,
        email: data.email,
        role: data.role || 'PARENT',
        avatarUrl: data.avatarUrl,
        familyId: data.familyId,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to get or create user:', error);
    throw new Error('Database query failed: getOrCreateUser', { cause: error });
  }
}

export async function getUsersByFamily(familyId: string) {
  try {
    return await db
      .select()
      .from(users)
      .where(eq(users.familyId, familyId));
  } catch (error) {
    console.error('Failed to get users by family:', error);
    throw new Error('Database query failed: getUsersByFamily', { cause: error });
  }
}

// 3. Child Profiles
export async function getChildProfileByUserId(userId: string) {
  try {
    const result = await db
      .select()
      .from(childProfiles)
      .where(eq(childProfiles.userId, userId));
    return result[0] || null;
  } catch (error) {
    console.error('Failed to get child profile:', error);
    throw new Error('Database query failed: getChildProfileByUserId', { cause: error });
  }
}

export async function upsertChildProfile(userId: string, data: {
  xp?: number;
  coins?: number;
  balanceReais?: string;
  streakDays?: number;
}) {
  try {
    const existing = await getChildProfileByUserId(userId);
    if (existing) {
      const updated = await db
        .update(childProfiles)
        .set(data)
        .where(eq(childProfiles.userId, userId))
        .returning();
      return updated[0];
    } else {
      const created = await db
        .insert(childProfiles)
        .values({
          userId,
          xp: data.xp || 0,
          coins: data.coins || 0,
          balanceReais: data.balanceReais || '0.00',
          streakDays: data.streakDays || 0,
        })
        .returning();
      return created[0];
    }
  } catch (error) {
    console.error('Failed to upsert child profile:', error);
    throw new Error('Database query failed: upsertChildProfile', { cause: error });
  }
}

// 4. Tasks
export async function getTasks(familyId?: string) {
  try {
    if (familyId) {
      return await db
        .select()
        .from(tasks)
        .where(eq(tasks.familyId, familyId))
        .orderBy(desc(tasks.createdAt));
    }
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  } catch (error) {
    console.error('Failed to get tasks:', error);
    throw new Error('Database query failed: getTasks', { cause: error });
  }
}

export async function createTask(data: {
  familyId?: string;
  createdBy?: string;
  title: string;
  description?: string;
  rewardReais?: string;
  rewardXp?: number;
  rewardCoins?: number;
  status?: string;
}) {
  try {
    const result = await db
      .insert(tasks)
      .values({
        familyId: data.familyId,
        createdBy: data.createdBy,
        title: data.title,
        description: data.description,
        rewardReais: data.rewardReais || '0.00',
        rewardXp: data.rewardXp || 0,
        rewardCoins: data.rewardCoins || 0,
        status: data.status || 'PENDING',
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to create task:', error);
    throw new Error('Database query failed: createTask', { cause: error });
  }
}

export async function updateTaskStatus(taskId: string, status: string) {
  try {
    const result = await db
      .update(tasks)
      .set({ status })
      .where(eq(tasks.id, taskId))
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to update task status:', error);
    throw new Error('Database query failed: updateTaskStatus', { cause: error });
  }
}

export async function deleteTask(taskId: string) {
  try {
    await db.delete(tasks).where(eq(tasks.id, taskId));
    return { success: true };
  } catch (error) {
    console.error('Failed to delete task:', error);
    throw new Error('Database query failed: deleteTask', { cause: error });
  }
}
