import { deleteAdminEventServer } from "@repo/api/admin/mutations";
import {
	adminEventsQueryOptions,
	type EventWithRelations,
} from "@repo/api/admin/queries";
import { ADMIN_EVENT_PAGE_SIZE } from "@repo/api/admin/schemas";
import {
	admin_action_add,
	admin_action_delete,
	admin_action_edit,
	admin_delete_confirm,
	admin_delete_success,
	admin_error_generic,
	admin_event_status_draft,
	admin_event_status_ended,
	admin_event_status_published,
	admin_events_description,
	admin_events_filter_status,
	admin_events_next_page,
	admin_events_page,
	admin_events_pagination,
	admin_events_previous_page,
	admin_events_search,
	admin_events_sort_date,
	admin_events_sort_latest,
	admin_events_sort_soonest,
	admin_events_status_all,
	admin_events_title,
	admin_events_view,
	admin_events_view_cards,
	admin_events_view_list,
	admin_field_date,
	admin_field_faculty,
	admin_field_location,
	admin_field_max_seats,
	admin_field_none,
	admin_field_status,
	admin_field_type,
	admin_table_empty,
	event_status_cancelled,
} from "@repo/i18n/paraglide/messages";
import { getLocale } from "@repo/i18n/paraglide/runtime";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@repo/ui/components/select";
import { formatEventDateTime } from "@repo/ui/time";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";
import { formatMutationError } from "../lib/format-mutation-error";
import { EventFormDialog } from "./event-form-dialog";

/** Waits this long after typing before searching. */
const SEARCH_DELAY_MS = 300;

type AdminEventRow = EventWithRelations & { canManage: boolean };
type EventStatusFilter = "all" | "draft" | "published" | "ended" | "cancelled";
type PageItem = number | "ellipsis-start" | "ellipsis-end";

function getPageItems(current: number, total: number): PageItem[] {
	const start = Math.max(1, Math.min(current - 2, total - 4));
	const end = Math.min(total, start + 4);
	const items: PageItem[] = [];

	if (start > 1) {
		items.push(1);
		if (start > 2) {
			items.push("ellipsis-start");
		}
	}
	for (let page = start; page <= end; page++) {
		items.push(page);
	}
	if (end < total) {
		if (end < total - 1) {
			items.push("ellipsis-end");
		}
		items.push(total);
	}

	return items;
}

export function AdminEventsPage({
	canCreateEvents,
}: {
	/** Organizers and admins add events; co-organizers only edit theirs. */
	canCreateEvents: boolean;
}) {
	const queryClient = useQueryClient();
	const [dialogOpen, setDialogOpen] = useState(false);
	const [editingRow, setEditingRow] = useState<AdminEventRow | null>(null);

	const searchId = useId();
	const statusId = useId();
	const sortId = useId();
	const [page, setPage] = useState(1);
	const [view, setView] = useState<"list" | "cards">("list");
	const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
	const [statusFilter, setStatusFilter] = useState<EventStatusFilter>("all");
	const [searchDraft, setSearchDraft] = useState("");
	const [search, setSearch] = useState("");
	// Search after a short pause in typing, starting again from the first page.
	useEffect(() => {
		const timer = setTimeout(() => {
			setSearch(searchDraft.trim());
			setPage(1);
		}, SEARCH_DELAY_MS);
		return () => clearTimeout(timer);
	}, [searchDraft]);
	const { data, isLoading, isFetching } = useQuery(
		adminEventsQueryOptions({ page, search, sortOrder, statusFilter }),
	);
	const rows = data?.events ?? [];
	const pageCount = Math.ceil((data?.totalCount ?? 0) / ADMIN_EVENT_PAGE_SIZE);

	useEffect(() => {
		if (data && page > Math.max(1, pageCount)) {
			setPage(Math.max(1, pageCount));
		}
	}, [data, page, pageCount]);

	const invalidate = async () => {
		await Promise.all([
			queryClient.invalidateQueries({ queryKey: ["admin", "events"] }),
			queryClient.invalidateQueries({
				queryKey: ["admin", "event-filter-options"],
			}),
		]);
	};

	const deleteMutation = useMutation({
		mutationFn: async (id: string) => deleteAdminEventServer({ data: { id } }),
		onSuccess: async () => {
			await invalidate();
			toast.success(admin_delete_success());
		},
		onError: (error) => {
			toast.error(formatMutationError(error, admin_error_generic));
		},
	});

	const openCreateDialog = () => {
		setEditingRow(null);
		setDialogOpen(true);
	};

	const openEditDialog = (row: AdminEventRow) => {
		setEditingRow(row);
		setDialogOpen(true);
	};

	const handleDelete = (row: AdminEventRow) => {
		if (window.confirm(admin_delete_confirm())) {
			deleteMutation.mutate(row.id);
		}
	};

	return (
		<>
			<div className="flex flex-col gap-6">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div>
						<h1 className="text-2xl font-semibold tracking-tight">
							{admin_events_title()}
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							{admin_events_description()}
						</p>
					</div>
					{canCreateEvents ? (
						<Button type="button" onClick={openCreateDialog}>
							{admin_action_add()}
						</Button>
					) : null}
				</div>

				<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
					<div className="flex flex-col gap-1 sm:col-span-2 xl:col-span-1">
						<Label htmlFor={searchId}>{admin_events_search()}</Label>
						<Input
							id={searchId}
							type="search"
							value={searchDraft}
							onChange={(event) => setSearchDraft(event.target.value)}
						/>
					</div>
					<div className="flex flex-col gap-1">
						<Label htmlFor={statusId}>{admin_events_filter_status()}</Label>
						<Select
							value={statusFilter}
							onValueChange={(value) => {
								setStatusFilter(value as EventStatusFilter);
								setPage(1);
							}}
						>
							<SelectTrigger
								id={statusId}
								aria-label={admin_events_filter_status()}
								className="w-full"
							>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="all">{admin_events_status_all()}</SelectItem>
								<SelectItem value="draft">
									{admin_event_status_draft()}
								</SelectItem>
								<SelectItem value="published">
									{admin_event_status_published()}
								</SelectItem>
								<SelectItem value="ended">
									{admin_event_status_ended()}
								</SelectItem>
								<SelectItem value="cancelled">
									{event_status_cancelled()}
								</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<div className="flex flex-col gap-1">
						<Label htmlFor={sortId}>{admin_events_sort_date()}</Label>
						<Select
							value={sortOrder}
							onValueChange={(value) => {
								setSortOrder(value as "asc" | "desc");
								setPage(1);
							}}
						>
							<SelectTrigger
								id={sortId}
								aria-label={admin_events_sort_date()}
								className="w-full"
							>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="asc">
									{admin_events_sort_soonest()}
								</SelectItem>
								<SelectItem value="desc">
									{admin_events_sort_latest()}
								</SelectItem>
							</SelectContent>
						</Select>
					</div>
					<fieldset className="flex flex-col gap-1">
						<legend className="text-sm font-medium">
							{admin_events_view()}
						</legend>
						<div className="flex gap-2">
							<Button
								type="button"
								variant={view === "list" ? "default" : "outline"}
								aria-pressed={view === "list"}
								className="flex-1"
								onClick={() => setView("list")}
							>
								{admin_events_view_list()}
							</Button>
							<Button
								type="button"
								variant={view === "cards" ? "default" : "outline"}
								aria-pressed={view === "cards"}
								className="flex-1"
								onClick={() => setView("cards")}
							>
								{admin_events_view_cards()}
							</Button>
						</div>
					</fieldset>
				</div>

				{isLoading ? (
					<p className="py-6 text-center text-muted-foreground">…</p>
				) : rows.length > 0 ? (
					<ul
						aria-label={admin_events_title()}
						className={
							view === "list"
								? "flex flex-col gap-2"
								: "grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3"
						}
					>
						{rows.map((row) => (
							<li
								key={row.id}
								className={
									view === "list"
										? "flex min-w-0 flex-col gap-3 rounded-lg border p-3 xl:flex-row xl:items-center xl:gap-4"
										: "flex min-w-0 flex-col gap-4 rounded-lg border p-4"
								}
							>
								<div
									className={
										view === "list"
											? "flex min-w-0 items-start justify-between gap-3 xl:min-w-64 xl:flex-1"
											: "flex min-w-0 items-start justify-between gap-3"
									}
								>
									<Link
										to="/events/$eventId"
										params={{ eventId: row.id }}
										className="min-w-0 flex-1 break-words font-medium hover:underline"
									>
										{row.title}
									</Link>
									<div className="shrink-0">
										<span className="sr-only">{admin_field_status()}: </span>
										<EventStatusBadge row={row} />
									</div>
								</div>

								<dl
									className={
										view === "list"
											? "grid min-w-0 grid-cols-2 gap-x-3 gap-y-2 text-sm xl:flex-[2] xl:grid-cols-3"
											: "grid min-w-0 grid-cols-2 gap-x-3 gap-y-2 text-sm"
									}
								>
									<div className="min-w-0">
										<dt className="font-medium">{admin_field_date()}</dt>
										<dd className="break-words text-muted-foreground">
											{formatEventDateTime(row.date, getLocale())}
										</dd>
									</div>
									<div className="min-w-0">
										<dt className="font-medium">{admin_field_type()}</dt>
										<dd className="break-words text-muted-foreground">
											{row.typeLabel}
										</dd>
									</div>
									<div className="min-w-0">
										<dt className="font-medium">{admin_field_location()}</dt>
										<dd className="break-words text-muted-foreground">
											{row.locationLabel ?? admin_field_none()}
										</dd>
									</div>
									<div className="min-w-0">
										<dt className="font-medium">{admin_field_faculty()}</dt>
										<dd className="break-words text-muted-foreground">
											{row.facultyLabel ?? admin_field_none()}
										</dd>
									</div>
									<div className="min-w-0">
										<dt className="font-medium">{admin_field_max_seats()}</dt>
										<dd className="text-muted-foreground">{row.maxSeats}</dd>
									</div>
								</dl>

								{row.canManage ? (
									<div
										className={
											view === "list"
												? "mt-auto flex flex-wrap justify-end gap-2 border-t pt-3 xl:mt-0 xl:border-t-0 xl:border-l xl:pl-3 xl:pt-0"
												: "mt-auto flex flex-wrap justify-end gap-2 border-t pt-3"
										}
									>
										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={() => openEditDialog(row)}
										>
											{admin_action_edit()}
										</Button>
										<Button
											type="button"
											variant="destructive"
											size="sm"
											onClick={() => handleDelete(row)}
										>
											{admin_action_delete()}
										</Button>
									</div>
								) : null}
							</li>
						))}
					</ul>
				) : (
					<p className="rounded-lg border py-8 text-center text-sm text-muted-foreground">
						{admin_table_empty()}
					</p>
				)}

				{pageCount > 1 ? (
					<nav
						aria-label={admin_events_pagination()}
						className="flex flex-wrap items-center justify-center gap-2"
					>
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={page === 1 || isFetching}
							onClick={() => setPage((current) => current - 1)}
						>
							{admin_events_previous_page()}
						</Button>
						{getPageItems(page, pageCount).map((item) =>
							typeof item === "string" ? (
								<span key={item} aria-hidden="true">
									…
								</span>
							) : (
								<Button
									key={item}
									type="button"
									variant={page === item ? "default" : "outline"}
									size="sm"
									aria-label={`${admin_events_page()} ${item}`}
									aria-current={page === item ? "page" : undefined}
									disabled={isFetching}
									onClick={() => setPage(item)}
								>
									{item}
								</Button>
							),
						)}
						<Button
							type="button"
							variant="outline"
							size="sm"
							disabled={page === pageCount || isFetching}
							onClick={() => setPage((current) => current + 1)}
						>
							{admin_events_next_page()}
						</Button>
					</nav>
				) : null}
			</div>
			<EventFormDialog
				open={dialogOpen}
				onOpenChange={(open) => {
					setDialogOpen(open);
					if (!open) {
						setEditingRow(null);
					}
				}}
				event={editingRow}
				onSaved={invalidate}
			/>
		</>
	);
}

function EventStatusBadge({ row }: { row: AdminEventRow }) {
	if (row.status === "draft") {
		return <Badge variant="secondary">{admin_event_status_draft()}</Badge>;
	}
	if (row.status === "cancelled") {
		return <Badge variant="destructive">{event_status_cancelled()}</Badge>;
	}
	if (new Date(row.effectiveEndsAt).getTime() <= Date.now()) {
		return <Badge variant="outline">{admin_event_status_ended()}</Badge>;
	}
	return <Badge variant="outline">{admin_event_status_published()}</Badge>;
}
