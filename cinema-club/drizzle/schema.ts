import { pgTable, foreignKey, unique, uuid, integer, text, date, timestamp, primaryKey, check, numeric } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const picks = pgTable("picks", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tmdbId: integer("tmdb_id"),
	title: text().notNull(),
	director: text(),
	year: integer(),
	chosenBy: uuid("chosen_by").notNull(),
	heldOn: date("held_on"),
	roundNumber: integer("round_number").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.chosenBy],
			foreignColumns: [user.id],
			name: "picks_chosen_by_user_id_fk"
		}),
	unique("picks_tmdb_id_unique").on(table.tmdbId),
	unique("one_pick_per_member").on(table.roundNumber, table.chosenBy),
]);

export const ratings = pgTable("ratings", {
	userId: uuid("user_id").notNull(),
	pickId: uuid("pick_id").notNull(),
	rating: numeric({ precision: 4, scale:  2 }).notNull(),
	review: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "ratings_user_id_user_id_fk"
		}),
	foreignKey({
			columns: [table.pickId],
			foreignColumns: [picks.id],
			name: "ratings_pick_id_picks_id_fk"
		}),
	primaryKey({ columns: [table.userId, table.pickId], name: "ratings_user_id_pick_id_pk"}),
	check("ratings_score_range", sql`(rating >= (0)::numeric) AND (rating <= (10)::numeric)`),
]);
