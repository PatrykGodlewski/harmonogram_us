import { eventOrganizersQueryOptions } from "@repo/api/admin/organizers";
import {
	adminEventDetailsQueryOptions,
	adminEventFilterOptionsQueryOptions,
	adminEventGroupsQueryOptions,
	adminEventRegistrantsQueryOptions,
} from "@repo/api/admin/queries";
import { eventQuestionsQueryOptions } from "@repo/api/admin/questions";
import {
	admin_error_generic,
	admin_event_agenda,
	admin_event_forbidden,
	admin_events_title,
	admin_organizers_title,
	admin_section_overview,
	admin_section_registrants,
	admin_sections,
	materials_title,
	questions_title,
	stats_title,
} from "@repo/i18n/paraglide/messages";
import { adminPageHead } from "@repo/router-utils/metadata/page-head";
import { getAppErrorCode } from "@repo/ui/app-errors";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "@repo/ui/components/tabs";
import { noShowsCounted } from "@repo/ui/registrant-stats";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { AgendaEditor } from "~/components/admin-event-detail/agenda-editor";
import { EventStatsCard } from "~/components/admin-event-detail/event-stats-card";
import { EventSummaryCard } from "~/components/admin-event-detail/event-summary-card";
import { GroupsList } from "~/components/admin-event-detail/groups-list";
import { MaterialsCard } from "~/components/admin-event-detail/materials-card";
import { OrganizersCard } from "~/components/admin-event-detail/organizers-card";
import { QuestionsCard } from "~/components/admin-event-detail/questions-card";
import { RegistrantsList } from "~/components/admin-event-detail/registrants-list";
import { SurveySummaryCard } from "~/components/admin-event-detail/survey-summary-card";
import { formatMutationError } from "~/lib/format-mutation-error";

export const Route = createFileRoute("/_authenticated/events/$eventId")({
	validateSearch: z.object({
		agenda: z.enum(["list", "calendar"]).optional().catch(undefined),
	}),
	// Fetched on the server with the page. A failure (e.g. no access) is left to
	// the page, which shows it in place of the event.
	loader: ({ context: { queryClient }, params: { eventId } }) => {
		const settle = <T,>(load: Promise<T>) => load.catch(() => undefined);
		return Promise.all([
			settle(
				queryClient.ensureQueryData(adminEventDetailsQueryOptions(eventId)),
			),
			settle(
				queryClient.ensureQueryData(adminEventRegistrantsQueryOptions(eventId)),
			),
			settle(
				queryClient.ensureQueryData(
					eventQuestionsQueryOptions(eventId, "registration"),
				),
			),
			settle(
				queryClient.ensureQueryData(adminEventGroupsQueryOptions(eventId)),
			),
			settle(queryClient.ensureQueryData(eventOrganizersQueryOptions(eventId))),
			settle(queryClient.ensureQueryData(adminEventFilterOptionsQueryOptions)),
		]);
	},
	head: ({ loaderData }) =>
		adminPageHead(loaderData?.[0]?.title ?? admin_events_title()),
	component: AdminEventDetailPage,
});

function AdminEventDetailPage() {
	const [activeSection, setActiveSection] = useState("przeglad");
	const [scrollPending, setScrollPending] = useState(false);
	useEffect(() => {
		if (!scrollPending) {
			return;
		}
		// Radix owns the panels' ids (the tabs' aria-controls), so find the shown panel by state.
		const reduceMotion =
			document.documentElement.dataset.motion === "reduced" ||
			window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		document
			.querySelector('[role="tabpanel"][data-state="active"]')
			?.scrollIntoView({
				behavior: reduceMotion ? "auto" : "smooth",
				block: "start",
			});
		setScrollPending(false);
	}, [scrollPending]);
	const handleSectionChange = (next: string) => {
		setActiveSection(next);
		setScrollPending(true);
	};

	const { eventId } = Route.useParams();
	const view = Route.useSearch().agenda ?? "list";
	const navigate = Route.useNavigate();
	const handleViewChange = (next: "list" | "calendar") =>
		void navigate({
			search: (prev) => ({
				...prev,
				agenda: next === "list" ? undefined : next,
			}),
			replace: true,
			resetScroll: false,
		});
	const queryClient = useQueryClient();
	const { data: event, error } = useQuery(
		adminEventDetailsQueryOptions(eventId),
	);
	const { data: registrants = [] } = useQuery(
		adminEventRegistrantsQueryOptions(eventId),
	);
	const { data: filterOptions } = useQuery(adminEventFilterOptionsQueryOptions);
	const { data: groups = [] } = useQuery(adminEventGroupsQueryOptions(eventId));

	const handleChanged = () =>
		Promise.all([
			queryClient.invalidateQueries({ queryKey: ["admin", "event", eventId] }),
			queryClient.invalidateQueries({ queryKey: ["admin", "events"] }),
		]);

	if (error && getAppErrorCode(error) === "FORBIDDEN") {
		return (
			<p className="p-4 text-muted-foreground">{admin_event_forbidden()}</p>
		);
	}
	if (error) {
		return (
			<p className="p-4 text-muted-foreground">
				{formatMutationError(error, admin_error_generic)}
			</p>
		);
	}
	if (!event) {
		return null;
	}

	const canManage = event.access === "manage";
	const sections = [
		{ id: "przeglad", label: admin_section_overview() },
		{ id: "statystyki", label: stats_title() },
		{ id: "zapisani", label: admin_section_registrants() },
		...(canManage
			? [
					{ id: "program", label: admin_event_agenda() },
					{ id: "materialy", label: materials_title() },
					{ id: "pytania", label: questions_title() },
					{ id: "organizatorzy", label: admin_organizers_title() },
				]
			: []),
	] as const;
	const sectionPanelClass = "hidden data-[state=active]:block scroll-mt-20";
	// A tab can disappear when access drops from manage to check-in.
	const shownSection = sections.some((section) => section.id === activeSection)
		? activeSection
		: "przeglad";
	return (
		<div className="flex flex-col gap-6">
			<Tabs
				value={shownSection}
				onValueChange={handleSectionChange}
				className="gap-6"
			>
				<TabsList
					aria-label={admin_sections()}
					className="sticky top-0 z-30 -mx-6 -mt-6 border-navy bg-manela/95 px-6 py-2 backdrop-blur"
				>
					{sections.map((section) => (
						<TabsTrigger
							key={section.id}
							value={section.id}
							className="data-[state=active]:bg-lime"
						>
							{section.label}
						</TabsTrigger>
					))}
				</TabsList>
				<TabsContent value="przeglad" forceMount className={sectionPanelClass}>
					<EventSummaryCard event={event} onChanged={handleChanged} />
				</TabsContent>
				<TabsContent
					value="statystyki"
					forceMount
					className={sectionPanelClass}
				>
					<EventStatsCard
						registrants={registrants}
						ended={noShowsCounted(event)}
					/>
				</TabsContent>
				<TabsContent value="zapisani" forceMount className={sectionPanelClass}>
					<div className="flex flex-col gap-8">
						{canManage ? <GroupsList groups={groups} /> : null}
						<RegistrantsList
							mode={canManage ? "manage" : "checkin"}
							eventId={event.id}
							eventTitle={event.title}
							registrants={registrants}
							agenda={event.agenda}
							onChanged={handleChanged}
						/>
					</div>
				</TabsContent>
				{canManage ? (
					<>
						<TabsContent
							value="program"
							forceMount
							className={sectionPanelClass}
						>
							<AgendaEditor
								eventId={event.id}
								eventDate={new Date(event.date)}
								agenda={event.agenda}
								sessions={event.sessions}
								options={filterOptions}
								onChanged={handleChanged}
								view={view}
								onViewChange={handleViewChange}
							/>
						</TabsContent>
						<TabsContent
							value="materialy"
							forceMount
							className={sectionPanelClass}
						>
							<MaterialsCard
								eventId={event.id}
								agenda={event.agenda}
								materials={event.materials}
								files={event.files}
								onChanged={handleChanged}
							/>
						</TabsContent>
						<TabsContent
							value="pytania"
							forceMount
							className={sectionPanelClass}
						>
							<div className="flex flex-col gap-8">
								<QuestionsCard eventId={event.id} form="registration" />
								<QuestionsCard eventId={event.id} form="survey" />
								<SurveySummaryCard eventId={event.id} />
							</div>
						</TabsContent>
						<TabsContent
							value="organizatorzy"
							forceMount
							className={sectionPanelClass}
						>
							<OrganizersCard eventId={event.id} />
						</TabsContent>
					</>
				) : null}
			</Tabs>
		</div>
	);
}
