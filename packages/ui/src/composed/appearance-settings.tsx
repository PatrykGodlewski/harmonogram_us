"use client";

import * as m from "@repo/i18n/paraglide/messages";
import { AccessibilityIcon } from "lucide-react";
import { Button } from "../components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "../components/dialog";
import { Label } from "../components/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../components/select";
import { useAppearancePreferences } from "./appearance-provider";

export function AppearanceSettings() {
	const { preferences, storageUnavailable, updatePreferences } =
		useAppearancePreferences();

	return (
		<Dialog>
			<DialogTrigger asChild>
				<Button
					type="button"
					variant="outline"
					size="sm"
					className="w-9 px-0"
					aria-label={m.appearance_settings_button()}
					title={m.appearance_settings_button()}
				>
					<AccessibilityIcon aria-hidden className="size-4" />
				</Button>
			</DialogTrigger>
			<DialogContent
				className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto sm:max-w-md"
				aria-describedby="appearance-settings-description"
			>
				<DialogHeader>
					<DialogTitle>{m.appearance_settings_title()}</DialogTitle>
					<DialogDescription id="appearance-settings-description">
						{m.appearance_settings_description()}
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4">
					<div className="grid gap-2">
						<Label htmlFor="appearance-theme">
							{m.appearance_theme_label()}
						</Label>
						<Select
							value={preferences.theme}
							onValueChange={(value) => {
								if (value === "brand" || value === "university") {
									updatePreferences({ theme: value });
								}
							}}
						>
							<SelectTrigger id="appearance-theme" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="brand">
									{m.appearance_theme_brand()}
								</SelectItem>
								<SelectItem value="university">
									{m.appearance_theme_university()}
								</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<div className="grid gap-2">
						<Label htmlFor="appearance-color-mode">
							{m.appearance_color_mode_label()}
						</Label>
						<Select
							value={preferences.colorMode}
							onValueChange={(value) => {
								if (
									value === "light" ||
									value === "dark" ||
									value === "system"
								) {
									updatePreferences({ colorMode: value });
								}
							}}
						>
							<SelectTrigger id="appearance-color-mode" className="w-full">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="light">
									{m.appearance_color_mode_light()}
								</SelectItem>
								<SelectItem value="dark">
									{m.appearance_color_mode_dark()}
								</SelectItem>
								<SelectItem value="system">
									{m.appearance_color_mode_system()}
								</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<div className="grid gap-3 border-t border-border pt-4">
						<PreferenceSwitch
							checked={preferences.contrast === "high"}
							label={m.appearance_high_contrast()}
							onChange={(checked) =>
								updatePreferences({ contrast: checked ? "high" : "normal" })
							}
						/>
						<PreferenceSwitch
							checked={preferences.textSize === "large"}
							label={m.appearance_large_text()}
							onChange={(checked) =>
								updatePreferences({ textSize: checked ? "large" : "normal" })
							}
						/>
						<PreferenceSwitch
							checked={preferences.motion === "reduced"}
							label={m.appearance_reduce_motion()}
							onChange={(checked) =>
								updatePreferences({ motion: checked ? "reduced" : "system" })
							}
						/>
					</div>
					{storageUnavailable ? (
						<p role="alert" className="text-sm text-destructive">
							{m.appearance_settings_storage_error()}
						</p>
					) : null}
				</div>
			</DialogContent>
		</Dialog>
	);
}

interface PreferenceSwitchProps {
	checked: boolean;
	label: string;
	onChange: (checked: boolean) => void;
}

function PreferenceSwitch({ checked, label, onChange }: PreferenceSwitchProps) {
	return (
		<div className="flex min-h-11 items-center justify-between gap-4 text-sm font-medium">
			<span>{label}</span>
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				aria-label={label}
				onClick={() => onChange(!checked)}
				className="relative h-6 w-11 shrink-0 rounded-full border border-border bg-muted transition-colors before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-foreground before:transition-transform aria-checked:bg-primary aria-checked:before:bg-primary-foreground aria-checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
			/>
		</div>
	);
}
