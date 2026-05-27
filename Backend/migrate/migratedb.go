package migrate

import (
	"fmt"
	"log"
	"ticket-system-api/configs"
	"ticket-system-api/models"

	"gorm.io/gorm"
)

func Migrate(db *gorm.DB, env *configs.Env) {
	if env.RecreateDB {
		if err := db.Migrator().DropTable(
			&models.TicketAttachments{},
			&models.History{},
			&models.Tickets{},
			&models.Todo{},
			&models.User{},
			&models.Role{},
			&models.Priorities{},
			&models.TicketStatuses{},
			&models.Categories{},
		); err != nil {
			log.Fatalf("drop tables failed: %v", err)
		}
	}

	if err := db.AutoMigrate(&models.Role{}, &models.User{}, &models.Todo{}, &models.Categories{}, &models.TicketStatuses{}, &models.Priorities{}, &models.Tickets{}, &models.History{}, &models.TicketAttachments{}); err != nil {
		log.Fatalf("auto migrate failed: %v", err)
	}

	var tickets []models.Tickets
	if err := db.Where("ticket_number IS NULL OR ticket_number = ''").Find(&tickets).Error; err != nil {
		log.Fatalf("load tickets for ticket_number backfill failed: %v", err)
	}
	for _, ticket := range tickets {
		ticketNumber := fmt.Sprintf("CS-%04d", ticket.ID)
		if err := db.Model(&models.Tickets{}).Where("id = ?", ticket.ID).Update("ticket_number", ticketNumber).Error; err != nil {
			log.Fatalf("backfill ticket_number failed for ticket %d: %v", ticket.ID, err)
		}
	}

	var histories []models.History
	if err := db.Where("ticket_number IS NULL OR ticket_number = ''").Find(&histories).Error; err != nil {
		log.Fatalf("load histories for ticket_number backfill failed: %v", err)
	}
	for _, history := range histories {
		var ticket models.Tickets
		if err := db.Unscoped().Select("ticket_number").Where("id = ?", history.TicketID).First(&ticket).Error; err == nil {
			if err := db.Model(&models.History{}).Where("id = ?", history.ID).Update("ticket_number", ticket.TicketNumber).Error; err != nil {
				log.Fatalf("backfill ticket_number failed for history %d: %v", history.ID, err)
			}
		}
	}

	defaultRoles := []models.Role{
		{RoleName: "user"},
		{RoleName: "admin"},
		{RoleName: "superadmin"},
	}
	if err := db.FirstOrCreate(&defaultRoles[0], models.Role{RoleName: defaultRoles[0].RoleName}).Error; err != nil {
		log.Fatalf("seed role user failed: %v", err)
	}
	if err := db.FirstOrCreate(&defaultRoles[1], models.Role{RoleName: defaultRoles[1].RoleName}).Error; err != nil {
		log.Fatalf("seed role admin failed: %v", err)
	}
	if err := db.FirstOrCreate(&defaultRoles[2], models.Role{RoleName: defaultRoles[2].RoleName}).Error; err != nil {
		log.Fatalf("seed role superadmin failed: %v", err)
	}
}
