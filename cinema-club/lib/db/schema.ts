import {
    pgTable, uuid, text, integer, numeric, date, timestamp,
    primaryKey, unique, index, check, boolean, pgSchema
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'



// export const users = pgTable('users', {
//     id: uuid('id').primaryKey().defaultRandom(),
//     name: text('name').notNull(),
//     email: text('email').notNull().unique(),
//     avatarUrl: text('avatar_url'),
//     createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
// });

// // Possible addition of adding teams back in later
// export const teams = pgTable('teams', {
//     id: uuid('id').primaryKey().defaultRandom(),
//     name: text("name").notNull(),
//     description: text("description"),
//     createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
// });

// export const teamMembers = pgTable('team_members', {
//     teamId: uuid('team_id').notNull().references(() => teams.id),
//     userId: uuid('user_id').notNull().references(() => users.id),
//     displayName: text('display_name'),
//     joinedAt: timestamp('joined_at', { withTimezone: true }).defaultNow().notNull(),
// }, (tm) => [
//     primaryKey({columns: [tm.teamId, tm.userId]})
// ]);

// export const movies = pgTable('movies', {
//     id: uuid('id').defaultRandom().primaryKey(),
//     tmdbId: integer('tmdb_id').unique(),
//     title: text('title').notNull(),
//     director: text('director'),
//     year: integer('year')
// });

export const neonAuth = pgSchema('neon_auth');

export const authUser = neonAuth.table('user', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    email: text('email').unique(),
    image: text('image'),
    createdAt: timestamp('createdAt', { withTimezone: true }).notNull(),
    updatedAt: timestamp('updatedAt', { withTimezone: true }).notNull()
})


//Each user picks 
export const picks = pgTable('picks', {
    id: uuid('id').primaryKey().defaultRandom(),
    tmdbId: integer('tmdb_id').unique(),
    title: text('title'),
    director: text('director'),
    year: integer('year'),
    posterPath: text('poster_path'),

    chosenBy: uuid('chosen_by').notNull().references(() => authUser.id),
    heldOn: date('held_on'),
    roundNumber: integer('round_number').notNull(),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (p) => [
    unique('one_pick_per_member').on(p.chosenBy, p.roundNumber),
]);

export const ratings = pgTable('ratings', {
    userId: uuid('user_id').notNull().references(() => authUser.id),
    pickId: uuid('pick_id').notNull().references(() => picks.id),
    score: numeric('rating', { precision: 4, scale: 2 }).notNull(),
    review: text('review'),

    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (r) => [ //Checks that 0 <= rating <= 10
    primaryKey({ columns: [r.userId, r.pickId] }),
    check('ratings_score_range', sql`${r.score} >= 0 and ${r.score} <= 10`)
]);



