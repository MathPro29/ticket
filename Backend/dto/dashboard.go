package dto

type AdminDashboardResponse struct {
	RoleName              string `json:"roleName"`
	TotalTickets          int64  `json:"totalTickets"`
	TotalUsers            int64  `json:"totalUsers"`
	TotalAdmins           int64  `json:"totalAdmins"`
	TotalClosedTickets    int64  `json:"totalClosedTickets"`
	TotalOpenTickets      int64  `json:"totalOpenTickets"`
	TotalPendingTickets   int64  `json:"totalPendingTickets"`
	TodayNewTicket        int64  `json:"todayNewTicket"`
	TodayClosedTicket     int64  `json:"todayClosedTicket"`
	TodayInProgressTicket int64  `json:"todayInProgressTicket"`
}

type UserDashboardResponse struct {
	Name                 string `json:"name"`
	TotalTickets         int64  `json:"totalTickets"`
	TotalClosedTickets   int64  `json:"totalClosedTickets"`
	TotalOpenTickets     int64  `json:"totalOpenTickets"`
	TotalPendingTickets  int64  `json:"totalPendingTickets"`
	TodayTickets         int64  `json:"todayTickets"`
	TodayClosed          int64  `json:"todayClosed"`
	TodayInProgress      int64  `json:"todayInProgress"`
	NewMessageCount      int64  `json:"newMessageCount"`
	UnreadMessageCount   int64  `json:"unreadMessageCount"`
	TotalMessageCount    int64  `json:"totalMessageCount"`
}
