package dto

type BulkUpdateStatusRequest struct {
	TicketIDs []uint `json:"ticketIds" binding:"required"`
	StatusID  uint   `json:"statusId" binding:"required"`
}