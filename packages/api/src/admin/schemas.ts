import { z } from "zod";
import { optionalIdSchema } from "./optional-id-schema";

export { formOptionalIdSchema, optionalIdSchema } from "./optional-id-schema";

export const lookupSchema = z.object({
	id: z.string().min(1).max(100),
	slug: z.string().min(1).max(100),
	label: z.string().min(1).max(200),
	sortOrder: z.number().int().min(0).default(0),
});

export const createLookupSchema = lookupSchema.extend({
	id: optionalIdSchema,
});

export const updateLookupSchema = z.object({
	id: z.string().min(1),
	slug: z.string().min(1).max(100).optional(),
	label: z.string().min(1).max(200).optional(),
	sortOrder: z.number().int().min(0).optional(),
});

export const deleteByIdSchema = z.object({
	id: z.string().min(1),
});

/** An action on one event (publish, cancel, delete). */
export const eventIdActionSchema = z.object({
	id: z.string().min(1),
});

/** Events shown on each numbered page in the panel list. */
export const ADMIN_EVENT_PAGE_SIZE = 20;

export const adminEventsQuerySchema = z.object({
	sortOrder: z.enum(["asc", "desc"]).default("desc"),
	statusFilter: z
		.enum(["all", "draft", "published", "ended", "cancelled"])
		.default("all"),
	page: z.number().int().min(1).max(100_000).default(1),
	search: z.string().trim().max(200).optional(),
});

export type AdminEventsQuery = z.infer<typeof adminEventsQuerySchema>;

export const adminEventIdSchema = z.object({ eventId: z.string().min(1) });

export {
	createAgendaItemSchema,
	createEventSchema,
	updateAgendaItemSchema,
	updateEventSchema,
} from "../events/schemas";
