import { expect, type Page } from "@playwright/test";

/** Opens a page and waits until React has hydrated it (see HydrationMarker). */
export async function open(page: Page, url: string): Promise<void> {
	await page.goto(url);
	await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true", {
		timeout: 15_000,
	});
}

/** Shows one section of the panel's event page; the sections are tabs. */
export async function openEventSection(
	page: Page,
	name: string,
): Promise<void> {
	const tab = page
		.getByRole("tablist", { name: "Sekcje wydarzenia" })
		.getByRole("tab", { name, exact: true });
	await tab.click();
	await expect(tab).toHaveAttribute("aria-selected", "true");
}
