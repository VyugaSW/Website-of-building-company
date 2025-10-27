import secrets
import string
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import current_app
import logging

logger = logging.getLogger(__name__)

class PasswordUtils:
    
    @staticmethod
    def generate_secure_password(length=12):
        """Generate a secure random password"""
        alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
        while True:
            password = ''.join(secrets.choice(alphabet) for _ in range(length))
            if (any(c.islower() for c in password) and
                any(c.isupper() for c in password) and
                any(c.isdigit() for c in password) and
                any(c in "!@#$%^&*" for c in password)):
                break
        return password

    @staticmethod
    def send_password_email(recipient_email, username, password, is_new_account=False, confirmation_token=None):
        """Send password email to user"""
        try:
            smtp_config = current_app.config.get('SMTP', {})
            
            if not all([smtp_config.get('server'), smtp_config.get('port'), 
                       smtp_config.get('username'), smtp_config.get('password')]):
                logger.warning("SMTP configuration missing. Email not sent.")
                return False

            msg = MimeMultipart()
            msg['From'] = smtp_config.get('from_email', 'noreply@yourcompany.com')
            msg['To'] = recipient_email
            
            if is_new_account:
                msg['Subject'] = 'Your New Admin Account - Action Required'
                confirmation_url = f"{current_app.config.get('FRONTEND_URL', 'http://localhost:3000')}/confirm-email/{confirmation_token}"
                
                body = f"""
                <html>
                <body>
                    <h2>Welcome to the Admin Panel!</h2>
                    <p>Your admin account has been created with the following details:</p>
                    <ul>
                        <li><strong>Username:</strong> {username}</li>
                        <li><strong>Email:</strong> {recipient_email}</li>
                        <li><strong>Temporary Password:</strong> {password}</li>
                    </ul>
                    <p><strong>Important:</strong> You must confirm your email address within 24 hours to activate your account.</p>
                    <a href="{confirmation_url}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                        Confirm Email Address
                    </a>
                    <p>If the button doesn't work, copy and paste this link in your browser:</p>
                    <p>{confirmation_url}</p>
                    <p><em>For security reasons, please change your password after first login.</em></p>
                </body>
                </html>
                """
            else:
                msg['Subject'] = 'Your Password Has Been Reset'
                body = f"""
                <html>
                <body>
                    <h2>Password Reset</h2>
                    <p>Your password has been reset. Here are your new login details:</p>
                    <ul>
                        <li><strong>Username:</strong> {username}</li>
                        <li><strong>New Password:</strong> {password}</li>
                    </ul>
                    <p><em>For security reasons, please change your password after login.</em></p>
                </body>
                </html>
                """

            msg.attach(MimeText(body, 'html'))

            with smtplib.SMTP(smtp_config['server'], smtp_config['port']) as server:
                server.starttls()
                server.login(smtp_config['username'], smtp_config['password'])
                server.send_message(msg)
            
            logger.info(f"Password email sent to {recipient_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email to {recipient_email}: {str(e)}")
            return False