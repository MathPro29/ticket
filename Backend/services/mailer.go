package mailer

import (
	"ticket-system-api/configs"

	"gopkg.in/gomail.v2"
)

func SendMail(to, subject, body string) error {
	m := gomail.NewMessage()

	m.SetHeader("From", configs.Mailer.Username)
	m.SetHeader("To", to)
	m.SetHeader("Subject", subject)
	m.SetBody("text/html", body)

	return configs.Mailer.DialAndSend(m)
}