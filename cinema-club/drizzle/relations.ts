import { relations } from "drizzle-orm/relations";
import { userInNeonAuth, picks, ratings } from "./schema";

export const picksRelations = relations(picks, ({one, many}) => ({
	userInNeonAuth: one(userInNeonAuth, {
		fields: [picks.chosenBy],
		references: [userInNeonAuth.id]
	}),
	ratings: many(ratings),
}));

export const userInNeonAuthRelations = relations(userInNeonAuth, ({many}) => ({
	picks: many(picks),
	ratings: many(ratings),
}));

export const ratingsRelations = relations(ratings, ({one}) => ({
	userInNeonAuth: one(userInNeonAuth, {
		fields: [ratings.userId],
		references: [userInNeonAuth.id]
	}),
	pick: one(picks, {
		fields: [ratings.pickId],
		references: [picks.id]
	}),
}));