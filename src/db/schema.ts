import { relations, sql } from 'drizzle-orm';
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  numeric,
  timestamp,
} from 'drizzle-orm/pg-core';

// 1. Tabela de Famílias (Para permitir monitoramento conjunto do Pai e da Mãe)
export const families = pgTable('families', {
  id: uuid('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  familyName: varchar('family_name', { length: 100 }).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 2. Tabela de Usuários (Pais e Crianças)
export const users = pgTable('users', {
  id: uuid('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  uid: text('uid').unique(), // Firebase Auth UID link
  familyId: uuid('family_id').references(() => families.id, {
    onDelete: 'cascade',
  }),
  name: varchar('name', { length: 100 }).notNull(),
  email: varchar('email', { length: 150 }).unique(),
  passwordHash: varchar('password_hash', { length: 255 }),
  role: varchar('role', { length: 20 }).default('PARENT'), // 'PARENT' | 'CHILD'
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 3. Tabela do Cofre e Metas da Criança
export const childProfiles = pgTable('child_profiles', {
  id: uuid('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  xp: integer('xp').default(0),
  coins: integer('coins').default(0),
  balanceReais: numeric('balance_reais', { precision: 10, scale: 2 }).default(
    '0.00'
  ),
  streakDays: integer('streak_days').default(0),
});

// 4. Tabela de Missões
export const tasks = pgTable('tasks', {
  id: uuid('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  familyId: uuid('family_id').references(() => families.id, {
    onDelete: 'cascade',
  }),
  createdBy: uuid('created_by').references(() => users.id),
  title: varchar('title', { length: 150 }).notNull(),
  description: text('description'),
  rewardReais: numeric('reward_reais', { precision: 10, scale: 2 }).default(
    '0.00'
  ),
  rewardXp: integer('reward_xp').default(0),
  rewardCoins: integer('reward_coins').default(0),
  status: varchar('status', { length: 20 }).default('PENDING'), // PENDING, COMPLETED, APPROVED
  createdAt: timestamp('created_at').defaultNow(),
});

// Relacionamentos
export const familiesRelations = relations(families, ({ many }) => ({
  users: many(users),
  tasks: many(tasks),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  family: one(families, {
    fields: [users.familyId],
    references: [families.id],
  }),
  childProfile: one(childProfiles, {
    fields: [users.id],
    references: [childProfiles.userId],
  }),
  createdTasks: many(tasks),
}));

export const childProfilesRelations = relations(childProfiles, ({ one }) => ({
  user: one(users, {
    fields: [childProfiles.userId],
    references: [users.id],
  }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  family: one(families, {
    fields: [tasks.familyId],
    references: [families.id],
  }),
  creator: one(users, {
    fields: [tasks.createdBy],
    references: [users.id],
  }),
}));
