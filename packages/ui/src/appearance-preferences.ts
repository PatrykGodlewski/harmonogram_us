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

const PREFERENCE_VALUES = {
	theme: ["brand", "university"],
	colorMode: ["light", "dark", "system"],
	contrast: ["normal", "high"],
	textSize: ["normal", "large"],
	motion: ["system", "reduced"],
} as const satisfies {
	[Key in keyof AppearancePreferences]: readonly AppearancePreferences[Key][];
};

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(
	allowed: readonly T[],
	value: unknown,
): value is T {
	return (allowed as readonly unknown[]).includes(value);
}

export function parseAppearancePreferences(
	value: unknown,
): AppearancePreferences | null {
	if (!isRecord(value)) {
		return null;
	}

	const { theme, colorMode, contrast, textSize, motion } = value;
	if (
		!isOneOf(PREFERENCE_VALUES.theme, theme) ||
		!isOneOf(PREFERENCE_VALUES.colorMode, colorMode) ||
		!isOneOf(PREFERENCE_VALUES.contrast, contrast) ||
		!isOneOf(PREFERENCE_VALUES.textSize, textSize) ||
		!isOneOf(PREFERENCE_VALUES.motion, motion)
	) {
		return null;
	}

	return { theme, colorMode, contrast, textSize, motion };
}

/**
 * Runs before the page is painted and applies saved preferences to <html>, so a dark or
 * high-contrast page does not first flash in the default theme. Mirrors AppearanceProvider.
 */
export const APPLY_SAVED_APPEARANCE_SCRIPT = `(function(){try{
var values=${JSON.stringify(PREFERENCE_VALUES)};
var saved=JSON.parse(localStorage.getItem(${JSON.stringify(APPEARANCE_STORAGE_KEY)}));
if(!saved||typeof saved!=="object")return;
for(var key in values){if(values[key].indexOf(saved[key])<0)return;}
var root=document.documentElement;
root.dataset.appearance=saved.theme;
root.dataset.colorMode=saved.colorMode;
root.dataset.contrast=saved.contrast;
root.dataset.textSize=saved.textSize;
root.dataset.motion=saved.motion;
root.classList.toggle("dark",saved.colorMode==="dark"||(saved.colorMode==="system"&&matchMedia("(prefers-color-scheme: dark)").matches));
}catch(error){}})();`;

export function resolveDarkMode(
	colorMode: ColorMode,
	systemPrefersDark: boolean,
): boolean {
	return colorMode === "dark" || (colorMode === "system" && systemPrefersDark);
}
