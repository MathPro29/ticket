package migrate

import (
	"fmt"
	"log"
	"strings"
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

	// Reset sequences to prevent duplicate key errors due to out-of-sync PostgreSQL sequences
	db.Exec("SELECT setval('roles_id_seq', COALESCE((SELECT MAX(id) FROM roles), 0) + 1, false)")
	db.Exec("SELECT setval('ticket_statuses_id_seq', COALESCE((SELECT MAX(id) FROM ticket_statuses), 0) + 1, false)")
	db.Exec("SELECT setval('priorities_id_seq', COALESCE((SELECT MAX(id) FROM priorities), 0) + 1, false)")
	db.Exec("SELECT setval('categories_id_seq', COALESCE((SELECT MAX(id) FROM categories), 0) + 1, false)")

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
	for _, role := range defaultRoles {
		r := role
		if err := db.FirstOrCreate(&r, "LOWER(role_name) = ?", strings.ToLower(r.RoleName)).Error; err != nil {
			log.Fatalf("seed role %s failed: %v", r.RoleName, err)
		}
	}

	defaultStatuses := []models.TicketStatuses{
		{StatusName: "Open"},
		{StatusName: "In Progress"},
		{StatusName: "Closed"},
	}
	for _, status := range defaultStatuses {
		s := status
		if err := db.FirstOrCreate(&s, "LOWER(status_name) = ?", strings.ToLower(s.StatusName)).Error; err != nil {
			log.Fatalf("seed ticket status %s failed: %v", s.StatusName, err)
		}
	}

	defaultPriorities := []models.Priorities{
		{PriorityName: "Low"},
		{PriorityName: "Medium"},
		{PriorityName: "High"},
	}
	for _, priority := range defaultPriorities {
		p := priority
		if err := db.FirstOrCreate(&p, "LOWER(priority_name) = ?", strings.ToLower(p.PriorityName)).Error; err != nil {
			log.Fatalf("seed priority %s failed: %v", p.PriorityName, err)
		}
	}

	defaultCategories := []models.Categories{
		{CategoryName: "General"},
		{CategoryName: "Hardware"},
		{CategoryName: "Software"},
		{CategoryName: "Others"},
	}
	for _, category := range defaultCategories {
		c := category
		if err := db.FirstOrCreate(&c, "LOWER(category_name) = ?", strings.ToLower(c.CategoryName)).Error; err != nil {
			log.Fatalf("seed category %s failed: %v", c.CategoryName, err)
		}
	}
}
