import { describe, expect, it } from "vitest";
import {
	DEFAULT_APPEARANCE_PREFERENCES,
	parseAppearancePreferences,
	resolveDarkMode,
} from "../src/appearance-preferences";

describe("appearance preferences", () => {
	it("defaults to the current light theme and system motion", () => {
		expect(DEFAULT_APPEARANCE_PREFERENCES).toEqual({
			theme: "brand",
			colorMode: "light",
			contrast: "normal",
			textSize: "normal",
			motion: "system",
		});
	});

	it("accepts supported saved values and rejects malformed preferences", () => {
		expect(
			parseAppearancePreferences({
				theme: "university",
				colorMode: "dark",
				contrast: "high",
				textSize: "large",
				motion: "reduced",
			}),
		).toEqual({
			theme: "university",
			colorMode: "dark",
			contrast: "high",
			textSize: "large",
			motion: "reduced",
		});
		expect(parseAppearancePreferences({ theme: "unknown" })).toBeNull();
	});

	it.each([
		["light", false, false],
		["light", true, false],
		["dark", false, true],
		["dark", true, true],
		["system", false, false],
		["system", true, true],
	] as const)(
		"resolves %s color mode with system dark preference %s to %s",
		(mode, systemPrefersDark, expectedDark) => {
			expect(resolveDarkMode(mode, systemPrefersDark)).toBe(expectedDark);
		},
	);
});
