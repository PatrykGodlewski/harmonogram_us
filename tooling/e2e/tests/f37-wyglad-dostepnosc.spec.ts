import { randomBytes } from "node:crypto";
import { expect, type Page, test } from "@playwright/test";
import { expectAccessibleOverlay } from "../fixtures/a11y";
import { adminUrl, signInAsAdmin } from "../fixtures/auth";
import { createTestUser, uniqueEmail } from "../fixtures/data";
import { open } from "../fixtures/navigation";

async function selectOption(page: Page, label: string, option: string) {
	await page.getByRole("combobox", { name: label }).click();
	await page.getByRole("option", { name: option, exact: true }).click();
}

test("[F37] uczestnik zmienia motyw i ustawienia dostępności @uczestnik", async ({
	page,
}) => {
	await open(page, "/pl");
	const initialBackground = await page
		.locator("body")
		.evaluate((body) => getComputedStyle(body).backgroundColor);
	const initialFont = await page
		.locator("body")
		.evaluate((body) => getComputedStyle(body).fontFamily);
	await page.getByRole("button", { name: "Ustawienia wyglądu" }).click();

	const settings = page.getByRole("dialog", { name: "Wygląd i dostępność" });
	await expect(settings).toBeVisible();
	await expectAccessibleOverlay(page, "ustawienia wyglądu");

	const body = page.locator("body");
	await selectOption(page, "Paleta i krój pisma", "Uczelniany");
	await selectOption(page, "Tryb kolorów", "Ciemny");
	const darkBackground = await body.evaluate(
		(element) => getComputedStyle(element).backgroundColor,
	);
	await settings.getByRole("switch", { name: "Wysoki kontrast" }).click();
	await settings.getByRole("switch", { name: "Większy tekst" }).click();
	await settings.getByRole("switch", { name: "Ogranicz animacje" }).click();

	const root = page.locator("html");
	await expect(root).toHaveAttribute("data-appearance", "university");
	await expect(root).toHaveAttribute("data-color-mode", "dark");
	await expect(root).toHaveAttribute("data-contrast", "high");
	await expect(root).toHaveAttribute("data-text-size", "large");
	await expect(root).toHaveAttribute("data-motion", "reduced");
	await expect(root).toHaveClass(/dark/);
	await expectAccessibleOverlay(
		page,
		"ustawienia wyglądu w wysokim kontraście",
	);
	await expect
		.poll(() =>
			body.evaluate((element) => getComputedStyle(element).backgroundColor),
		)
		.not.toBe(darkBackground);
	await expect
		.poll(() =>
			body.evaluate((element) => getComputedStyle(element).backgroundColor),
		)
		.not.toBe(initialBackground);
	await expect
		.poll(() =>
			body.evaluate((element) => getComputedStyle(element).fontFamily),
		)
		.not.toBe(initialFont);
	await expect
		.poll(() =>
			root.evaluate((element) =>
				Number.parseFloat(getComputedStyle(element).fontSize),
			),
		)
		.toBeGreaterThan(16);

	await page.setViewportSize({ width: 320, height: 800 });
	await expect
		.poll(() =>
			page.evaluate(
				() => document.documentElement.scrollWidth <= window.innerWidth,
			),
		)
		.toBe(true);

	await page.reload();
	await expect(root).toHaveAttribute("data-appearance", "university");
	await expect(root).toHaveAttribute("data-color-mode", "dark");
	await page.getByRole("button", { name: "Ustawienia wyglądu" }).click();
	const restoredSettings = page.getByRole("dialog", {
		name: "Wygląd i dostępność",
	});
	await expect(
		restoredSettings.getByRole("switch", { name: "Wysoki kontrast" }),
	).toBeChecked();
	await expect(
		restoredSettings.getByRole("switch", { name: "Większy tekst" }),
	).toBeChecked();
	await expect(
		restoredSettings.getByRole("switch", { name: "Ogranicz animacje" }),
	).toBeChecked();
	await page.emulateMedia({ colorScheme: "dark" });
	await selectOption(page, "Tryb kolorów", "Zgodny z systemem");
	await expect(root).toHaveClass(/dark/);
	await page.emulateMedia({ colorScheme: "light" });
	await expect(root).not.toHaveClass(/dark/);
});

test("[F37] organizator ma te same ustawienia wyglądu w panelu @organizator", async ({
	page,
}, testInfo) => {
	const email = uniqueEmail(testInfo);
	const password = randomBytes(18).toString("base64url");
	await createTestUser(email, {
		role: "organizer",
		password,
	});

	await signInAsAdmin(page, email, password);
	await open(page, adminUrl("/pl/events"));
	await page.getByRole("button", { name: "Ustawienia wyglądu" }).click();

	const settings = page.getByRole("dialog", { name: "Wygląd i dostępność" });
	await selectOption(page, "Paleta i krój pisma", "Uczelniany");
	await expect(page.locator("html")).toHaveAttribute(
		"data-appearance",
		"university",
	);
	await expect(settings).toBeVisible();
});
