import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";
import { adminUrl, signInAsAdmin } from "../fixtures/auth";
import { createTestEvent, createTestUser, uniqueEmail } from "../fixtures/data";
import { open } from "../fixtures/navigation";

test("[F3] zakładki szczegółów wydarzenia przełączają widoczną sekcję @organizator", async ({
	page,
}, testInfo) => {
	const email = uniqueEmail(testInfo);
	const password = randomBytes(18).toString("base64url");
	const organizer = await createTestUser(email, {
		role: "organizer",
		password,
	});
	const event = await createTestEvent({
		organizerId: organizer.id,
		maxSeats: 40,
		agenda: [{ title: "Otwarcie" }],
	});
	await signInAsAdmin(page, email, password);
	await open(page, adminUrl(`/pl/events/${event.id}`));

	const tabs = page.getByRole("tablist", { name: "Sekcje wydarzenia" });
	const overviewPanel = page.getByRole("tabpanel", { name: "Przegląd" });
	// Overview is open initially; selecting another tab shows only that section
	await expect(overviewPanel).toBeVisible();
	await expect(page.getByRole("tabpanel")).toHaveCount(1);
	await expect(page.getByText("Wolne miejsca", { exact: true })).toBeVisible();

	await tabs.getByRole("tab", { name: "Zapisani" }).click();
	const registrantsPanel = page.getByRole("tabpanel", { name: "Zapisani" });
	await expect(overviewPanel).toBeHidden();
	await expect(registrantsPanel).toBeVisible();
	await expect(registrantsPanel).toBeInViewport();
	await expect(page.getByRole("tabpanel")).toHaveCount(1);
	await expect(page).not.toHaveURL(/#zapisani$/);
	await expect(tabs.getByRole("tab", { name: "Zapisani" })).toHaveAttribute(
		"aria-selected",
		"true",
	);
});
