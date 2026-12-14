"use client";

import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import {
	APPEARANCE_STORAGE_KEY,
	type AppearancePreferences,
	DEFAULT_APPEARANCE_PREFERENCES,
	parseAppearancePreferences,
	resolveDarkMode,
} from "../appearance-preferences";

interface AppearanceContextValue {
	preferences: AppearancePreferences;
	storageUnavailable: boolean;
	updatePreferences: (patch: Partial<AppearancePreferences>) => void;
}

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

export function AppearanceProvider({ children }: { children: ReactNode }) {
	const [preferences, setPreferences] = useState(
		DEFAULT_APPEARANCE_PREFERENCES,
	);
	const [storageUnavailable, setStorageUnavailable] = useState(false);

	useEffect(() => {
		let storedPreferences: string | null;
		try {
			storedPreferences = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
		} catch {
			setStorageUnavailable(true);
			return;
		}

		if (!storedPreferences) {
			return;
		}

		let parsed: unknown;
		try {
			parsed = JSON.parse(storedPreferences);
		} catch (error) {
			if (error instanceof SyntaxError) {
				return;
			}
			throw error;
		}

		const validPreferences = parseAppearancePreferences(parsed);
		if (validPreferences) {
			setPreferences(validPreferences);
		}
	}, []);

	useEffect(() => {
		const root = document.documentElement;
		const systemColorScheme = window.matchMedia("(prefers-color-scheme: dark)");
		const applyPreferences = () => {
			root.dataset.appearance = preferences.theme;
			root.dataset.colorMode = preferences.colorMode;
			root.dataset.contrast = preferences.contrast;
			root.dataset.textSize = preferences.textSize;
			root.dataset.motion = preferences.motion;
			root.classList.toggle(
				"dark",
				resolveDarkMode(preferences.colorMode, systemColorScheme.matches),
			);
		};

		applyPreferences();
		if (preferences.colorMode !== "system") {
			return;
		}

		systemColorScheme.addEventListener("change", applyPreferences);
		return () =>
			systemColorScheme.removeEventListener("change", applyPreferences);
	}, [preferences]);

	const updatePreferences = useCallback(
		(patch: Partial<AppearancePreferences>) => {
			const nextPreferences = { ...preferences, ...patch };
			setPreferences(nextPreferences);
			try {
				window.localStorage.setItem(
					APPEARANCE_STORAGE_KEY,
					JSON.stringify(nextPreferences),
				);
				setStorageUnavailable(false);
			} catch {
				setStorageUnavailable(true);
			}
		},
		[preferences],
	);

	const contextValue = useMemo(
		() => ({ preferences, storageUnavailable, updatePreferences }),
		[preferences, storageUnavailable, updatePreferences],
	);

	return (
		<AppearanceContext.Provider value={contextValue}>
			{children}
		</AppearanceContext.Provider>
	);
}

export function useAppearancePreferences(): AppearanceContextValue {
	const context = useContext(AppearanceContext);
	if (!context) {
		throw new Error(
			"useAppearancePreferences must be used within AppearanceProvider",
		);
	}
	return context;
}
