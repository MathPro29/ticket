package handler

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"ticket-system-api/middleware"
	"ticket-system-api/models"
	uploadservice "ticket-system-api/internal/uploads/service"
	uploadusecase "ticket-system-api/internal/uploads/usecase"
	"ticket-system-api/responses"
	"ticket-system-api/utils"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Handler struct {
	usecase uploadusecase.Usecase
	db      *gorm.DB
}

func NewHandler(usecase uploadusecase.Usecase, db *gorm.DB) *Handler {
	return &Handler{usecase: usecase, db: db}
}



func (h *Handler) UploadFile(c *gin.Context) {
	// check if user wants to upload a video/link on Google Drive
	link := c.Request.FormValue("link")
	if link != "" {
		if !isValidGoogleDriveLink(link) {
			responses.BadRequest(c, "link is not valid google drive link")
			return
		}

		// save attachment to database if ticketId/ticket_id is provided
		if h.db != nil {
			userID, ok := middleware.CurrentUserID(c)
			if ok {
				ticketIDStr := c.Request.FormValue("ticketId")
				if ticketIDStr == "" {
					ticketIDStr = c.Request.FormValue("ticket_id")
				}
				if ticketIDStr != "" {
					if tID, err := strconv.ParseUint(ticketIDStr, 10, 64); err == nil && tID > 0 {
						attachment := &models.TicketAttachments{
							TicketID: uint(tID),
							UserID:   userID,
							FilePath: link,
							FileName: "Google Drive Video",
							FileSize: 0,
							FileType: "video/google-drive",
						}
						_ = h.db.Create(attachment).Error
					}
				}
			}
		}

		utils.Success(c, http.StatusOK, gin.H{"message": "link is valid google drive link", "link": link})
		return
	}

	fileHeader, err := c.FormFile("file")
	if err != nil || fileHeader == nil {
		responses.BadRequest(c, "file is required")
		return
	}

	contentType := fileHeader.Header.Get("Content-Type")

	// video files must use link on Google Drive only
	if strings.Contains(contentType, "video") {
		responses.BadRequest(c, "video need link on google drive only")
		return
	}

	// size check depending on file type
	isImageOrPDF := strings.Contains(contentType, "image") || strings.Contains(contentType, "pdf")
	if isImageOrPDF {
		if fileHeader.Size > 10*1024*1024 {
			responses.BadRequest(c, "file too large limit 10mb")
			return
		}
	} else {
		if fileHeader.Size > 5*1024*1024 {
			responses.BadRequest(c, "file too large limit 5mb")
			return
		}
	}

	item, err := h.usecase.UploadFile(c.Request.Context(), fileHeader)
	if errors.Is(err, uploadservice.ErrInvalidR2Config) {
		responses.Error(c, "UPLOAD_CONFIG_INVALID", "upload provider config is incomplete", err)
		return
	}
	if err != nil {
		responses.Error(c, "UPLOAD_FAILED", "failed to upload file", err)
		return
	}

	// save attachment to database if ticketId/ticket_id is provided
	if h.db != nil {
		userID, ok := middleware.CurrentUserID(c)
		if ok {
			ticketIDStr := c.Request.FormValue("ticketId")
			if ticketIDStr == "" {
				ticketIDStr = c.Request.FormValue("ticket_id")
			}
			if ticketIDStr != "" {
				if tID, err := strconv.ParseUint(ticketIDStr, 10, 64); err == nil && tID > 0 {
					attachment := &models.TicketAttachments{
						TicketID: uint(tID),
						UserID:   userID,
						FilePath: item.FileURL,
						FileName: item.FileName,
						FileSize: item.Size,
						FileType: item.ContentType,
					}
					_ = h.db.Create(attachment).Error
				}
			}
		}
	}

	utils.Success(c, http.StatusOK, item)
}

func (h *Handler) UploadFileAdmin(c *gin.Context) {
	h.UploadFile(c)
}

func isValidGoogleDriveLink(link string) bool {
	return strings.Contains(link, "drive.google.com")
}
