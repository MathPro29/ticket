package usecase

import (
	"context"
	"errors"
	"mime/multipart"
	"strings"
	"ticket-system-api/dto"
	historyrepo "ticket-system-api/internal/history/repository"
	uploadusecase "ticket-system-api/internal/uploads/usecase"
	"ticket-system-api/models"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

var (
	errTicketNotFound  = errors.New("ticket not found")
	errTicketForbidden = errors.New("forbidden")
	errTicketClosed    = errors.New("ticket is already closed")
)

type HistoryUsecase interface {
	GetTicketHistory(c *gin.Context, userID uint, isAdmin bool, ticketID uint, attachments []string, closedReason string) (*dto.TicketHistoryResponse, error)
	AddHistoryMessage(c *gin.Context, userID uint, isAdmin bool, userEmail string, ticketID uint, req dto.CreateHistoryMessageRequest, fileHeaders []*multipart.FileHeader, link string) (*dto.CleanHistoryMessage, error)
}

type usecase struct {
	ticketRepo    historyrepo.HistoryRepository
	uploadUsecase uploadusecase.Usecase
}

func NewUsecase(repo historyrepo.HistoryRepository, uploadUsecase uploadusecase.Usecase) HistoryUsecase {
	return &usecase{ticketRepo: repo, uploadUsecase: uploadUsecase}
}

func (u *usecase) GetTicketHistory(_ *gin.Context, userID uint, isAdmin bool, ticketID uint, attachments []string, closedReason string) (*dto.TicketHistoryResponse, error) {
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

	dbHistories, err := u.ticketRepo.GetHistoryByTicketID(ticketID)
	if err != nil {
		return nil, err
	}

	historiesList := make([]dto.CleanHistoryMessage, 0, len(dbHistories))
	for _, h := range dbHistories {
		var r2Paths []string
		var gdrivePaths []string
		for _, att := range h.Attachments {
			if att.FileType == "video/google-drive" || strings.Contains(att.FilePath, "drive.google.com") {
				gdrivePaths = append(gdrivePaths, att.FilePath)
			} else {
				r2Paths = append(r2Paths, att.FilePath)
			}
		}
		historiesList = append(historiesList, dto.CleanHistoryMessage{
			ID:                h.ID,
			CreatedAt:         h.CreatedAt,
			UserID:            h.UserID,
			UserEmail:         h.UserEmail,
			TicketDescription: h.TicketDescription,
			User:              h.User,
			AttachmentsR2:     strings.Join(r2Paths, ","),
			AttachmentsGdrive: strings.Join(gdrivePaths, ","),
			Action:            h.Action,
			ClosedReason:      h.ClosedReason,
		})
	}

	return &dto.TicketHistoryResponse{
		TicketTitle:  ticket.Subject,
		TicketNumber: ticket.TicketNumber,
		Histories:    historiesList,
	}, nil
}

func (u *usecase) AddHistoryMessage(c *gin.Context, userID uint, isAdmin bool, userEmail string, ticketID uint, req dto.CreateHistoryMessageRequest, fileHeaders []*multipart.FileHeader, link string) (*dto.CleanHistoryMessage, error) {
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
	if ticket.StatusID == 3 {
		return nil, errTicketClosed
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
				UserID:   userID,
				TicketID: ticket.ID,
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
			UserID:   userID,
			TicketID: ticket.ID,
			FilePath: link,
			FileName: "Google Drive Video",
			FileSize: 0,
			FileType: "video/google-drive",
		})
	}

	history := &models.History{
		TicketID:          ticket.ID,
		TicketNumber:      ticket.TicketNumber,
		UserID:            userID,
		TicketTitle:       ticket.Subject,
		TicketDescription: req.Description,
		TicketCreatedAt:   ticket.CreatedAt,
		UserEmail:         userEmail,
		Attachments:       attachments,
		Action:            "chat",
	}

	if err := u.ticketRepo.CreateHistory(history); err != nil {
		return nil, err
	}

	dbHistories, err := u.ticketRepo.GetHistoryByTicketID(ticketID)
	if err != nil || len(dbHistories) == 0 {
		return &dto.CleanHistoryMessage{
			ID:                history.ID,
			CreatedAt:         history.CreatedAt,
			UserID:            history.UserID,
			UserEmail:         history.UserEmail,
			TicketDescription: history.TicketDescription,
			Action:            history.Action,
		}, nil
	}

	for i := range dbHistories {
		if dbHistories[i].ID == history.ID {
			var r2Paths []string
			var gdrivePaths []string
			for _, att := range dbHistories[i].Attachments {
				if att.FileType == "video/google-drive" || strings.Contains(att.FilePath, "drive.google.com") {
					gdrivePaths = append(gdrivePaths, att.FilePath)
				} else {
					r2Paths = append(r2Paths, att.FilePath)
				}
			}
			return &dto.CleanHistoryMessage{
				ID:                dbHistories[i].ID,
				CreatedAt:         dbHistories[i].CreatedAt,
				UserID:            dbHistories[i].UserID,
				UserEmail:         dbHistories[i].UserEmail,
				TicketDescription: dbHistories[i].TicketDescription,
				User:              dbHistories[i].User,
				AttachmentsR2:     strings.Join(r2Paths, ","),
				AttachmentsGdrive: strings.Join(gdrivePaths, ","),
				Action:            dbHistories[i].Action,
			}, nil
		}
	}

	return &dto.CleanHistoryMessage{
		ID:                history.ID,
		CreatedAt:         history.CreatedAt,
		UserID:            history.UserID,
		UserEmail:         history.UserEmail,
		TicketDescription: history.TicketDescription,
		Action:            history.Action,
	}, nil
}
