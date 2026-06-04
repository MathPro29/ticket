import type { DashboardSummary } from '@/types';

// Mapper layer: guarantees dashboard UI always receives numeric defaults.
export function normalizeDashboardSummary(
  data: Partial<DashboardSummary> | undefined
): DashboardSummary {
  return {
    name: data?.name,
    roleName: data?.roleName,
    totalTickets: Number(data?.totalTickets ?? 0),
    totalUsers: Number(data?.totalUsers ?? 0),
    totalAdmins: Number(data?.totalAdmins ?? 0),
    totalClosedTickets: Number(data?.totalClosedTickets ?? 0),
    totalOpenTickets: Number(data?.totalOpenTickets ?? 0),
    totalPendingTickets: Number(data?.totalPendingTickets ?? 0),
    todayNewTicket: Number(data?.todayNewTicket ?? 0),
    todayClosedTicket: Number(data?.todayClosedTicket ?? 0),
    todayInProgressTicket: Number(data?.todayInProgressTicket ?? 0),
    todayTickets: Number(data?.todayTickets ?? 0),
    todayClosed: Number(data?.todayClosed ?? 0),
    todayInProgress: Number(data?.todayInProgress ?? 0),
    newMessageCount: Number(data?.newMessageCount ?? 0),
    unreadMessageCount: Number(data?.unreadMessageCount ?? 0),
    totalMessageCount: Number(data?.totalMessageCount ?? 0),
    activeUsers: Number(data?.activeUsers ?? 0),
    newUsersThisMonth: Number(data?.newUsersThisMonth ?? 0),
    departments: Number(data?.departments ?? 0),
    recentActivities: data?.recentActivities ?? [],
    usersByDepartment: data?.usersByDepartment ?? [],
    userGrowth: data?.userGrowth ?? [],
  };
}
