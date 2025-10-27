from flask_mail import Message
from flask import current_app
from ..models.contact import SiteSettings
import os

class EmailService:
    @staticmethod
    def send_contact_notification(contact_request):
        """Отправка уведомления о новой заявке"""
        recipient_email = SiteSettings.get_setting('contact_email', 'admin@example.com')
        
        msg = Message(
            subject=f"Новая заявка с сайта: {contact_request.subject or 'Без темы'}",
            recipients=[recipient_email],
            body=f"""
Поступила новая заявка с сайта:

Имя: {contact_request.name}
Email: {contact_request.email}
Телефон: {contact_request.phone or 'Не указан'}
Тема: {contact_request.subject or 'Не указана'}

Сообщение:
{contact_request.message}

---
Это автоматическое уведомление от сайта.
            """,
            html=f"""
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body {{ font-family: Arial, sans-serif; }}
        .header {{ background: #f8f9fa; padding: 20px; }}
        .content {{ padding: 20px; }}
        .field {{ margin-bottom: 10px; }}
        .label {{ font-weight: bold; color: #495057; }}
    </style>
</head>
<body>
    <div class="header">
        <h2>?? Новая заявка с сайта</h2>
    </div>
    <div class="content">
        <div class="field">
            <span class="label">?? Имя:</span> {contact_request.name}
        </div>
        <div class="field">
            <span class="label">?? Email:</span> {contact_request.email}
        </div>
        <div class="field">
            <span class="label">?? Телефон:</span> {contact_request.phone or 'Не указан'}
        </div>
        <div class="field">
            <span class="label">?? Тема:</span> {contact_request.subject or 'Не указана'}
        </div>
        <div class="field">
            <span class="label">?? Сообщение:</span><br>
            {contact_request.message.replace(chr(10), '<br>')}
        </div>
    </div>
    <hr>
    <small>Это автоматическое уведомление от сайта</small>
</body>
</html>
            """
        )
        
        try:
            current_app.extensions['mail'].send(msg)
            return True
        except Exception as e:
            current_app.logger.error(f"Failed to send email: {e}")
            return False

    @staticmethod
    def send_test_email():
        """Отправка тестового email"""
        msg = Message(
            subject="Test Email from Flask App",
            recipients=["test@example.com"],
            body="This is a test email from your Flask application."
        )
        
        try:
            current_app.extensions['mail'].send(msg)
            return True
        except Exception as e:
            current_app.logger.error(f"Failed to send test email: {e}")
            return False