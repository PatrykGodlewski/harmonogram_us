import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";
import { adminUrl, signInAsAdmin } from "../fixtures/auth";
import { createTestEvent, createTestUser, uniqueEmail } from "../fixtures/data";
import { open } from "../fixtures/navigation";

test("[F3] organizator edytuje wydarzenie ze strony wydarzenia @organizator", async ({
	page,
}, testInfo) => {
	const email = uniqueEmail(testInfo);
	const password = randomBytes(18).toString("base64url");
	const organizer = await createTestUser(email, {
		role: "organizer",
		password,
	});
	const event = await createTestEvent({ organizerId: organizer.id });
	const newTitle = `${event.title} (zmiana)`;

	await signInAsAdmin(page, email, password);
	await open(page, adminUrl(`/pl/events/${event.id}`));
	await page.getByRole("button", { name: "Edytuj wydarzenie" }).click();
	const dialog = page.getByRole("dialog");
	await expect(dialog.getByLabel("Tytuł")).toHaveValue(event.title);
	await dialog.getByLabel("Tytuł").fill(newTitle);
	await dialog.getByLabel("Sala / pokój").fill("B105");
	await dialog.getByRole("button", { name: "Zapisz" }).click();
	await expect(dialog).toBeHidden();

	await expect(
		page.getByRole("heading", { name: newTitle, level: 1 }),
	).toBeVisible();
	await expect(page.getByText("sala B105")).toBeVisible();
});

test("[F3] lista wydarzeń nie wymaga wewnętrznego przewijania @organizator", async ({
	page,
}, testInfo) => {
	const email = uniqueEmail(testInfo);
	const password = randomBytes(18).toString("base64url");
	const organizer = await createTestUser(email, {
		role: "organizer",
		password,
	});
	const event = await createTestEvent({
		title: "Wydarzenie organizacyjne dla studentów kierunku informatyka",
		organizerId: organizer.id,
	});

	await signInAsAdmin(page, email, password);
	await open(page, adminUrl("/pl/events"));

	const eventList = page.getByRole("list", { name: "Wydarzenia" });
	const listView = page.getByRole("button", { name: "Lista" });
	const cardView = page.getByRole("button", { name: "Karty" });
	await expect(
		eventList.getByRole("listitem").filter({ hasText: event.title }),
	).toBeVisible();
	await expect(listView).toHaveAttribute("aria-pressed", "true");
	const titleLink = eventList.getByRole("link", { name: event.title });
	for (const width of [768, 1024]) {
		await page.setViewportSize({ width, height: 900 });
		const titleBounds = await titleLink.boundingBox();
		expect(titleBounds?.width).toBeGreaterThan(120);
		expect(
			await page
				.locator("html")
				.evaluate((element) => element.scrollWidth > element.clientWidth),
		).toBe(false);
	}
	expect(
		await eventList.evaluate(
			(element) => element.scrollWidth > element.clientWidth,
		),
	).toBe(false);
	expect(
		await page
			.locator("html")
			.evaluate((element) => element.scrollWidth > element.clientWidth),
	).toBe(false);
	await cardView.click();
	await expect(cardView).toHaveAttribute("aria-pressed", "true");
	await expect(listView).toHaveAttribute("aria-pressed", "false");
	expect(
		await eventList.evaluate(
			(element) => element.scrollWidth > element.clientWidth,
		),
	).toBe(false);
});

test("[F3] lista wydarzeń ma numerowane strony, sortowanie i filtr statusu @organizator", async ({
	page,
}, testInfo) => {
	const email = uniqueEmail(testInfo);
	const password = randomBytes(18).toString("base64url");
	const organizer = await createTestUser(email, {
		role: "organizer",
		password,
	});
	const tag = randomBytes(4).toString("hex");
	const titlePrefix = `Strony ${tag}`;
	const createdEvents = await Promise.all(
		Array.from({ length: 21 }, (_, index) =>
			createTestEvent({
				title: `${titlePrefix} ${String(index + 1).padStart(2, "0")}`,
				startsInDays: index + 1,
				status: index === 20 ? "published" : "draft",
				organizerId: organizer.id,
			}),
		),
	);

	await signInAsAdmin(page, email, password);
	await open(page, adminUrl("/pl/events"));
	// The search is debounced and sends the list back to page 1, so wait until its request
	// has answered: the unfiltered first page can already hold only these events.
	const searched = page.waitForResponse(
		(response) =>
			response.request().url().includes(tag) ||
			(response.request().postData() ?? "").includes(tag),
	);
	await page.getByLabel("Szukaj wydarzenia").fill(titlePrefix);
	await searched;

	const eventList = page.getByRole("list", { name: "Wydarzenia" });
	await expect(
		eventList.getByRole("listitem").filter({ hasNotText: titlePrefix }),
	).toHaveCount(0);
	await expect(eventList.getByRole("listitem")).toHaveCount(20);
	const secondPage = page.getByRole("button", { name: "Strona 2" });
	await secondPage.click();
	await expect(secondPage).toHaveAttribute("aria-current", "page");
	await expect(eventList.getByRole("listitem")).toHaveCount(1);

	const statusFilter = page.getByRole("combobox", { name: "Filtruj status" });
	await statusFilter.click();
	await page.getByRole("option", { name: "Szkic", exact: true }).click();
	await expect(eventList.getByRole("listitem")).toHaveCount(20);

	await statusFilter.click();
	await page.getByRole("option", { name: "Opublikowane", exact: true }).click();
	await expect(
		eventList
			.getByRole("listitem")
			.filter({ hasText: createdEvents[20].title }),
	).toBeVisible();
	await expect(eventList.getByRole("listitem")).toHaveCount(1);

	await statusFilter.click();
	await page
		.getByRole("option", { name: "Wszystkie statusy", exact: true })
		.click();
	const sortOrder = page.getByRole("combobox", { name: "Sortuj według daty" });
	await sortOrder.click();
	await page.getByRole("option", { name: "Najbliższe najpierw" }).click();
	await expect(eventList.getByRole("link").first()).toHaveText(
		createdEvents[0].title,
	);
});
