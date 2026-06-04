// handle error for ticket usecase.

package usecase

import (
	"context"
	"errors"
	"mime/multipart"
	"strings"
	"ticket-system-api/dto"
	ticketrepo "ticket-system-api/internal/ticket/repository"
	uploadusecase "ticket-system-api/internal/uploads/usecase"
	"ticket-system-api/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

var (
	errTicketNotFound  = errors.New("ticket not found")
	errTicketForbidden = errors.New("forbidden")
	errTitleRequired   = errors.New("title is required")
	errStatusRequired  = errors.New("status id is required")
)

// get all tickets by user
func (u *usecase) GetMyTickets(_ *gin.Context, userID uint) ([]models.Tickets, error) {
	return u.ticketRepo.GetTicketsByUserID(userID)
}

// search by ticket code
func (u *usecase) SearchMyTicketsNumber(_ *gin.Context, userID uint, isAdmin bool, ticketNumber string) (*models.Tickets, error) {
	var ticket *models.Tickets
	var err error
	if isAdmin {
		ticket, err = u.ticketRepo.SearchTicketNumber(ticketNumber)
	} else {
		ticket, err = u.ticketRepo.SearchMyTicketsNumber(userID, ticketNumber)
	}

	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, errTicketNotFound
	}
	if err != nil {
		return nil, err
	}
	if !isAdmin && ticket.UserID != userID {
		return nil, errTicketForbidden
	}
	return ticket, nil
}

// only admin and superadmin can access all tickets if user enter path show 403 no if else statement
func (u *usecase) List(_ *gin.Context) ([]models.Tickets, error) {
	return u.ticketRepo.GetTickets()
}

type TicketUsecase interface {
	Create(c *gin.Context, userID uint, isAdmin bool, userEmail string, req dto.TicketRequest, fileHeaders []*multipart.FileHeader, link string) (*models.Tickets, error)
	GetByID(c *gin.Context, userID uint, isAdmin bool, ticketID uint) (*models.Tickets, error)
	GetMyTickets(c *gin.Context, userID uint) ([]models.Tickets, error)
	List(c *gin.Context) ([]models.Tickets, error)
	UpdateStatus(c *gin.Context, userID uint, isAdmin bool, ticketID uint, req dto.TicketStatusUpdateRequest) (*models.Tickets, error)
	SearchMyTicketsNumber(c *gin.Context, userID uint, isAdmin bool, ticketNumber string) (*models.Tickets, error)
	BulkUpdateStatus(c *gin.Context, userID uint, isAdmin bool, req dto.BulkUpdateStatusRequest) (*models.Tickets, error)
	Delete(c *gin.Context, userID uint, isAdmin bool, ticketID uint) error
}

type usecase struct {
	ticketRepo    ticketrepo.TicketRepository
	uploadUsecase uploadusecase.Usecase
}

func NewUsecase(repo ticketrepo.TicketRepository, uploadUsecase uploadusecase.Usecase) TicketUsecase {
	return &usecase{ticketRepo: repo, uploadUsecase: uploadUsecase}
}

func (u *usecase) Create(c *gin.Context, userID uint, isAdmin bool, userEmail string, req dto.TicketRequest, fileHeaders []*multipart.FileHeader, link string) (*models.Tickets, error) {
	req.Title = strings.TrimSpace(req.Title)
	if req.Title == "" {
		return nil, errTitleRequired
	}

	targetUserID := userID
	if isAdmin && req.UserID > 0 {
		targetUserID = req.UserID
	}

	var attachments []models.TicketAttachments

	for _, fileHeader := range fileHeaders {
		if fileHeader != nil {
			contentType := fileHeader.Header.Get("Content-Type")

			// video files must use link on Google Drive only
			if strings.Contains(contentType, "video") {
				return nil, errors.New("video need link on google drive only")
			}

			// size check depending on file type
			isImageOrPDF := strings.Contains(contentType, "image") || strings.Contains(contentType, "pdf")
			if isImageOrPDF {
				if fileHeader.Size > 10*1024*1024 {
					return nil, errors.New("file too large limit 10mb")
				}
			} else {
				if fileHeader.Size > 5*1024*1024 {
					return nil, errors.New("file too large limit 5mb")
				}
			}

			// Upload the file
			var ctx context.Context = context.Background()
			if c != nil && c.Request != nil {
				ctx = c.Request.Context()
			}
			uploadResp, err := u.uploadUsecase.UploadFile(ctx, fileHeader)
			if err != nil {
				return nil, err
			}

			attachments = append(attachments, models.TicketAttachments{
				UserID:   targetUserID,
				FilePath: uploadResp.FileURL,
				FileName: uploadResp.FileName,
				FileSize: uploadResp.Size,
				FileType: uploadResp.ContentType,
			})
		}
	}

	if link != "" {
		if !strings.Contains(link, "drive.google.com") {
			return nil, errors.New("link is not valid google drive link")
		}
		attachments = append(attachments, models.TicketAttachments{
			UserID:   targetUserID,
			FilePath: link,
			FileName: "Google Drive Video",
			FileSize: 0,
			FileType: "video/google-drive",
		})
	}

	ticket := &models.Tickets{
		UserID:      targetUserID,
		Subject:     req.Title,
		Description: req.Description,
		CategoryID:  req.CategoryID,
		PriorityID:  req.PriorityID,
		StatusID:    req.StatusID,
	}
	if err := u.ticketRepo.CreateTicket(ticket, userEmail, attachments); err != nil {
		return nil, err
	}

	// Fetch the full ticket with preloaded associations so fields are not null in response
	return u.GetByID(nil, ticket.UserID, true, ticket.ID)
}

func (u *usecase) GetByID(_ *gin.Context, userID uint, isAdmin bool, ticketID uint) (*models.Tickets, error) {
	ticket, err := u.ticketRepo.GetTicketByID(ticketID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, errTicketNotFound
	}
	if err != nil {
		return nil, err
	}
	if !isAdmin && ticket.UserID != userID {
		return nil, errTicketForbidden
	}
	return &ticket, nil
}

// admin and superadmin can update all status
func (u *usecase) UpdateStatus(c *gin.Context, userID uint, isAdmin bool, ticketID uint, req dto.TicketStatusUpdateRequest) (*models.Tickets, error) {
	existingTicket, err := u.ticketRepo.GetTicketByID(ticketID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, errTicketNotFound
	}
	if err != nil {
		return nil, err
	}
	if !isAdmin && existingTicket.UserID != userID {
		return nil, errTicketForbidden
	}
	if req.StatusID == 0 {
		return nil, errStatusRequired
	}

	updateData := map[string]interface{}{
		"status_id":     req.StatusID,
		"closed_reason": req.ClosedReason,
	}
	if err := u.ticketRepo.UpdateTicket(existingTicket.ID, updateData); err != nil {
		return nil, err
	}

	return u.GetByID(c, userID, isAdmin, ticketID)
}

// bulk update ticket status
func (u *usecase) BulkUpdateStatus(_ *gin.Context, userID uint, isAdmin bool, req dto.BulkUpdateStatusRequest) (*models.Tickets, error) {
	if !isAdmin && req.StatusID == 0 {
		return nil, errStatusRequired
	}
	if err := u.ticketRepo.BulkUpdateTicketStatus(req.TicketIDs, req.StatusID); err != nil {
		return nil, err
	}
	return nil, nil
}

func (u *usecase) Delete(_ *gin.Context, userID uint, isAdmin bool, ticketID uint) error {
	ticket, err := u.ticketRepo.GetTicketByID(ticketID)
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return errTicketNotFound
	}
	if err != nil {
		return err
	}
	if !isAdmin && ticket.UserID != userID {
		return errTicketForbidden
	}
	if err := u.ticketRepo.DeleteTicket(ticketID); err != nil {
		return err
	}
	return nil
}
