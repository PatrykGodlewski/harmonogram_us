import { beforeEach, describe, expect, it } from "vitest";
import { getAdminEventPage, getEventPage } from "../src/queries/events";
import { createEvent, hoursFromNow, resetDb } from "./helpers";

beforeEach(resetDb);

describe("getEventPage", () => {
	it("returns the first page in a stable order and says whether more exist", async () => {
		const sameTime = hoursFromNow(48);
		const ids = [];
		for (let index = 0; index < 5; index++) {
			ids.push(await createEvent({ date: sameTime }));
		}
		const first = await getEventPage({ audience: { kind: "public", signedIn: false }, sortOrder: "asc" }, 3);
		const all = await getEventPage({ audience: { kind: "public", signedIn: false }, sortOrder: "asc" }, 10);
		expect(first.events).toHaveLength(3);
		expect(first.hasMore).toBe(true);
		expect(all.hasMore).toBe(false);
		expect(all.events.slice(0, 3).map((event) => event.id)).toEqual(
			first.events.map((event) => event.id),
		);
		expect(new Set(all.events.map((event) => event.id))).toEqual(new Set(ids));
	});

	it("returns numbered offset pages with their total count", async () => {
		const sameTime = hoursFromNow(48);
		for (let index = 0; index < 5; index++) {
			await createEvent({ date: sameTime });
		}

		const first = await getAdminEventPage(
			{ audience: { kind: "manage" }, sortOrder: "asc" },
			2,
			0,
		);
		const second = await getAdminEventPage(
			{ audience: { kind: "manage" }, sortOrder: "asc" },
			2,
			2,
		);
		const last = await getAdminEventPage(
			{ audience: { kind: "manage" }, sortOrder: "asc" },
			2,
			4,
		);

		expect(first.totalCount).toBe(5);
		expect(first.events).toHaveLength(2);
		expect(first.hasMore).toBe(true);
		expect(second.totalCount).toBe(5);
		expect(second.events).toHaveLength(2);
		expect(second.hasMore).toBe(true);
		expect(last.events).toHaveLength(1);
		expect(last.hasMore).toBe(false);
		expect(
			new Set([...first.events, ...second.events, ...last.events].map(({ id }) => id))
				.size,
		).toBe(5);
	});

	it("filters ended events separately from upcoming published events", async () => {
		const endedId = await createEvent({
			date: new Date(Date.now() - 3 * 86_400_000),
		});
		const upcomingId = await createEvent({
			date: new Date(Date.now() + 3 * 86_400_000),
		});

		const ended = await getAdminEventPage(
			{ audience: { kind: "manage" }, statusFilter: "ended" },
			10,
			0,
		);
		const published = await getAdminEventPage(
			{ audience: { kind: "manage" }, statusFilter: "published" },
			10,
			0,
		);

		expect(ended.events.map(({ id }) => id)).toEqual([endedId]);
		expect(published.events.map(({ id }) => id)).toEqual([upcomingId]);
	});
});
