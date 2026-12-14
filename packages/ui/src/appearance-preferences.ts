export type AppearanceTheme = "brand" | "university";
export type ColorMode = "light" | "dark" | "system";
export type ContrastMode = "normal" | "high";
export type TextSize = "normal" | "large";
export type MotionMode = "system" | "reduced";

export interface AppearancePreferences {
	theme: AppearanceTheme;
	colorMode: ColorMode;
	contrast: ContrastMode;
	textSize: TextSize;
	motion: MotionMode;
}

export const APPEARANCE_STORAGE_KEY = "harmonogram-appearance-preferences-v1";

export const DEFAULT_APPEARANCE_PREFERENCES: AppearancePreferences = {
	theme: "brand",
	colorMode: "light",
	contrast: "normal",
	textSize: "normal",
	motion: "system",
};

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseAppearancePreferences(
	value: unknown,
): AppearancePreferences | null {
	if (!isRecord(value)) {
		return null;
	}

	const { theme, colorMode, contrast, textSize, motion } = value;
	if (
		(theme !== "brand" && theme !== "university") ||
		(colorMode !== "light" && colorMode !== "dark" && colorMode !== "system") ||
		(contrast !== "normal" && contrast !== "high") ||
		(textSize !== "normal" && textSize !== "large") ||
		(motion !== "system" && motion !== "reduced")
	) {
		return null;
	}

	return { theme, colorMode, contrast, textSize, motion };
}

export function resolveDarkMode(
	colorMode: ColorMode,
	systemPrefersDark: boolean,
): boolean {
	return colorMode === "dark" || (colorMode === "system" && systemPrefersDark);
}
