"use client";

import { ScriptOnce } from "@tanstack/react-router";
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
	APPLY_SAVED_APPEARANCE_SCRIPT,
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
	// Until the saved preferences are read, leave <html> as the pre-paint script set it.
	const [loaded, setLoaded] = useState(false);

	useEffect(() => {
		setLoaded(true);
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
		if (!loaded) {
			return;
		}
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
	}, [loaded, preferences]);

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
			<ScriptOnce>{APPLY_SAVED_APPEARANCE_SCRIPT}</ScriptOnce>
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
