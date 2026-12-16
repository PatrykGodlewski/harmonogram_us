import {
	admin_nav_dashboard,
	admin_nav_event_faculties,
	admin_nav_event_locations,
	admin_nav_event_types,
	admin_nav_events,
	admin_nav_section,
	admin_nav_users,
	header_logout,
} from "@repo/i18n/paraglide/messages";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarInset,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarProvider,
	SidebarTrigger,
} from "@repo/ui/components/sidebar";
import { Link, useRouterState } from "@tanstack/react-router";
import {
	CalendarDaysIcon,
	GraduationCapIcon,
	LayoutDashboardIcon,
	LogOutIcon,
	MapPinIcon,
	TagIcon,
	UsersIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { AppearanceSettings } from "../appearance-settings";
import { AdminLogo } from "../logo/admin-logo";

const navItems = [
	{
		to: "/",
		label: admin_nav_dashboard,
		icon: LayoutDashboardIcon,
		adminOnly: false,
	},
	{
		to: "/events",
		label: admin_nav_events,
		icon: CalendarDaysIcon,
		adminOnly: false,
	},
	{
		to: "/event-types",
		label: admin_nav_event_types,
		adminOnly: true,
		icon: TagIcon,
	},
	{
		to: "/event-locations",
		label: admin_nav_event_locations,
		adminOnly: true,
		icon: MapPinIcon,
	},
	{
		to: "/event-faculties",
		label: admin_nav_event_faculties,
		adminOnly: true,
		icon: GraduationCapIcon,
	},
	{
		to: "/users",
		label: admin_nav_users,
		icon: UsersIcon,
		adminOnly: true,
	},
] as const;

export interface AdminLayoutProps {
	children: ReactNode;
	/** Lookups (and other instance settings) are shown to admins only. */
	isAdmin: boolean;
}

export function AdminLayout({ children, isAdmin }: AdminLayoutProps) {
	const pathname = useRouterState({
		select: (state) => state.location.pathname,
	});

	return (
		<SidebarProvider className="min-h-svh">
			<Sidebar collapsible="icon">
				<SidebarHeader className="flex h-16 shrink-0 flex-row items-center border-b px-4 py-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
					<AdminLogo
						size="sm"
						badgeClassName="text-green"
						className="group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0"
						textClassName="group-data-[collapsible=icon]:hidden"
					/>
				</SidebarHeader>
				<SidebarContent>
					<SidebarGroup>
						<SidebarGroupLabel>{admin_nav_section()}</SidebarGroupLabel>
						<SidebarGroupContent>
							<SidebarMenu>
								{navItems
									.filter((item) => isAdmin || !item.adminOnly)
									.map((item) => {
										const Icon = item.icon;
										const isActive =
											item.to === "/"
												? pathname === "/"
												: pathname.startsWith(item.to);

										return (
											<SidebarMenuItem key={item.to}>
												<SidebarMenuButton
													asChild
													isActive={isActive}
													tooltip={item.label()}
												>
													<Link to={item.to}>
														<Icon />
														<span>{item.label()}</span>
													</Link>
												</SidebarMenuButton>
											</SidebarMenuItem>
										);
									})}
							</SidebarMenu>
						</SidebarGroupContent>
					</SidebarGroup>
				</SidebarContent>
				<SidebarFooter className="border-t p-2">
					<SidebarMenu>
						<SidebarMenuItem>
							<SidebarMenuButton asChild tooltip={header_logout()}>
								<Link to="/logout">
									<LogOutIcon />
									<span>{header_logout()}</span>
								</Link>
							</SidebarMenuButton>
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarFooter>
			</Sidebar>
			<SidebarInset className="flex flex-col">
				<header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-navy bg-cream px-4">
					<SidebarTrigger className="-ml-1" />
					<AppearanceSettings />
				</header>
				<div className="flex flex-1 flex-col gap-6 p-6">{children}</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
