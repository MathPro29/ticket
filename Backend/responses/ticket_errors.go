package responses

import "errors"

var ErrTicketReply = map[string]error{
	"ERR_Ticket_Not_Found": errors.New("ticket not found"),
	"ERR_Reply_Forbidden":  errors.New("forbidden access to ticket"),
	"ERR_Reply_Required":   errors.New("reply is required"),
}

var ErrSearch = map[string]error{

	"ERR_Search_FETAL":        errors.New("กรุณาระบุรหัสตั๋วในตัวแปร q (เช่น ?q=CS-0030)"),
	"ERR_Search_UNAUTHORIZED": errors.New("Unauthorized"),
	"ERR_Search_NOT_FOUND":    errors.New("ไม่พบตั๋วใบนี้ หรือคุณไม่มีสิทธิ์เข้าถึงข้อมูล"),
}
