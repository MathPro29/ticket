package dto

type AdminDashboardResponse struct {
	RoleName              string `json:"roleName"`
	TotalTickets          int64  `json:"totalTickets"`
	TotalUsers            int64  `json:"totalUsers"`
	TotalAdmins           int64  `json:"totalAdmins"`
	TotalClosedTickets    int64  `json:"totalClosedTickets"`
	TotalOpenTickets      int64  `json:"totalOpenTickets"`
	TotalPendingTickets   int64  `json:"totalPendingTickets"`
	TotalResolvedTickets  int64  `json:"totalResolvedTickets"`
	TodayNewTicket        int64  `json:"todayNewTicket"`
	TodayResolvedTicket   int64  `json:"todayResolvedTicket"`
	TodayClosedTicket     int64  `json:"todayClosedTicket"`
	TodayInProgressTicket int64  `json:"todayInProgressTicket"`
}

type UserDashboardResponse struct {
	Name                 string `json:"name"`
	TotalTickets         int64  `json:"totalTickets"`
	TotalClosedTickets   int64  `json:"totalClosedTickets"`
	TotalOpenTickets     int64  `json:"totalOpenTickets"`
	TotalPendingTickets  int64  `json:"totalPendingTickets"`
	TotalResolvedTickets int64  `json:"totalResolvedTickets"`
	TodayTickets         int64  `json:"todayTickets"`
	TodayResolved        int64  `json:"todayResolved"`
	TodayClosed          int64  `json:"todayClosed"`
	TodayInProgress      int64  `json:"todayInProgress"`
	NewMessageCount      int64  `json:"newMessageCount"`
	UnreadMessageCount   int64  `json:"unreadMessageCount"`
	TotalMessageCount    int64  `json:"totalMessageCount"`
}
