"""
Email Service
Handles all email sending for DeckForge.
Supports Resend, SendGrid, or SMTP fallback.
"""

import os
import logging
from typing import Optional, Dict, Any
from datetime import datetime
from jinja2 import Environment, FileSystemLoader, select_autoescape
from pathlib import Path

logger = logging.getLogger(__name__)

# Try to import email providers
try:
    import resend
    RESEND_AVAILABLE = True
except ImportError:
    RESEND_AVAILABLE = False

try:
    from sendgrid import SendGridAPIClient
    from sendgrid.helpers.mail import Mail, Email, To, Content
    SENDGRID_AVAILABLE = True
except ImportError:
    SENDGRID_AVAILABLE = False


class EmailService:
    """
    Email service supporting multiple providers.
    Falls back to console logging in development.
    """
    
    def __init__(self):
        self.provider = os.getenv("EMAIL_PROVIDER", "console")
        self.from_email = os.getenv("FROM_EMAIL", "DeckForge <noreply@deckforge.app>")
        self.api_key = os.getenv("RESEND_API_KEY") or os.getenv("SENDGRID_API_KEY")
        self.templates_dir = Path(__file__).parent.parent / "email_templates"
        
        # Initialize Jinja2
        if self.templates_dir.exists():
            self.jinja = Environment(
                loader=FileSystemLoader(str(self.templates_dir)),
                autoescape=select_autoescape(['html', 'txt'])
            )
        else:
            self.jinja = None
            self.templates_dir = None
        
        # Configure Resend
        if RESEND_AVAILABLE and self.api_key:
            resend.api_key = self.api_key
        
        logger.info(f"EmailService initialized with provider: {self.provider}")
    
    async def send_email(
        self,
        to: str,
        subject: str,
        html: str,
        text: Optional[str] = None
    ) -> Dict[str, Any]:
        """Send an email using the configured provider."""
        
        if self.provider == "console":
            logger.info(f"[EMAIL] To: {to}, Subject: {subject}")
            logger.debug(f"[EMAIL] Body: {html[:200]}...")
            return {"id": "console", "status": "sent"}
        
        elif self.provider == "resend" and RESEND_AVAILABLE:
            return await self._send_resend(to, subject, html)
        
        elif self.provider == "sendgrid" and SENDGRID_AVAILABLE:
            return await self._send_sendgrid(to, subject, html, text)
        
        else:
            logger.warning("No email provider configured, using console")
            return {"id": "none", "status": "no_provider"}
    
    async def _send_resend(self, to: str, subject: str, html: str) -> Dict[str, Any]:
        """Send email via Resend."""
        try:
            params = {
                "from": self.from_email,
                "to": to,
                "subject": subject,
                "html": html,
            }
            result = resend.Emails.send(params)
            logger.info(f"Email sent via Resend to {to}: {result}")
            return {"id": result.get("id"), "status": "sent"}
        except Exception as e:
            logger.error(f"Failed to send email via Resend: {e}")
            raise
    
    async def _send_sendgrid(self, to: str, subject: str, html: str, text: str) -> Dict[str, Any]:
        """Send email via SendGrid."""
        try:
            message = Mail(
                from_email=Email(self.from_email),
                to_emails=To(to),
                subject=subject,
                html_content=Content("text/html", html)
            )
            if text:
                message.content = Content("text/plain", text)
            
            sg = SendGridAPIClient(self.api_key)
            result = sg.send(message)
            logger.info(f"Email sent via SendGrid to {to}: {result.status_code}")
            return {"id": result.headers.get("X-Message-Id"), "status": "sent"}
        except Exception as e:
            logger.error(f"Failed to send email via SendGrid: {e}")
            raise
    
    def render_template(self, template_name: str, context: Dict[str, Any]) -> str:
        """Render an email template with context."""
        if not self.jinja:
            return self._get_default_template(template_name, context)
        
        try:
            template = self.jinja.get_template(f"{template_name}.html")
            return template.render(**context)
        except Exception as e:
            logger.warning(f"Failed to render template {template_name}: {e}")
            return self._get_default_template(template_name, context)
    
    def _get_default_template(self, template_name: str, context: Dict[str, Any]) -> str:
        """Get a default template when custom templates aren't available."""
        templates = {
            "welcome": self._welcome_template,
            "password_reset": self._password_reset_template,
            "collaboration_invite": self._collaboration_invite_template,
            "comment_notification": self._comment_notification_template,
            "weekly_digest": self._weekly_digest_template,
            "email_verification": self._email_verification_template,
            "export_ready": self._export_ready_template,
        }
        
        template_func = templates.get(template_name, self._default_template)
        return template_func(context)
    
    async def send_welcome(self, email: str, name: str) -> Dict[str, Any]:
        """Send welcome email to new users."""
        subject = "Welcome to DeckForge!"
        html = self.render_template("welcome", {
            "name": name,
            "dashboard_url": os.getenv("APP_URL", "https://deckforge.app") + "/dashboard"
        })
        return await self.send_email(email, subject, html)
    
    async def send_email_verification(self, email: str, name: str, token: str) -> Dict[str, Any]:
        """Send email verification link."""
        base_url = os.getenv("APP_URL", "https://deckforge.app")
        verify_url = f"{base_url}/verify-email?token={token}"
        
        subject = "Verify your email"
        html = self.render_template("email_verification", {
            "name": name,
            "verify_url": verify_url
        })
        return await self.send_email(email, subject, html)
    
    async def send_password_reset(self, email: str, name: str, token: str) -> Dict[str, Any]:
        """Send password reset email."""
        base_url = os.getenv("APP_URL", "https://deckforge.app")
        reset_url = f"{base_url}/reset-password?token={token}"
        
        subject = "Reset your password"
        html = self.render_template("password_reset", {
            "name": name,
            "reset_url": reset_url,
            "expires_in": "1 hour"
        })
        return await self.send_email(email, subject, html)
    
    async def send_collaboration_invite(
        self,
        email: str,
        inviter_name: str,
        deck_title: str,
        role: str
    ) -> Dict[str, Any]:
        """Send collaboration invite email."""
        base_url = os.getenv("APP_URL", "https://deckforge.app")
        accept_url = f"{base_url}/invites/accept"
        
        subject = f"{inviter_name} invited you to collaborate on '{deck_title}'"
        html = self.render_template("collaboration_invite", {
            "inviter_name": inviter_name,
            "deck_title": deck_title,
            "role": role,
            "accept_url": accept_url
        })
        return await self.send_email(email, subject, html)
    
    async def send_comment_notification(
        self,
        email: str,
        commenter_name: str,
        deck_title: str,
        comment_preview: str,
        deck_url: str
    ) -> Dict[str, Any]:
        """Send notification when someone comments on your deck."""
        subject = f"{commenter_name} commented on '{deck_title}'"
        html = self.render_template("comment_notification", {
            "commenter_name": commenter_name,
            "deck_title": deck_title,
            "comment_preview": comment_preview,
            "deck_url": deck_url
        })
        return await self.send_email(email, subject, html)
    
    async def send_weekly_digest(
        self,
        email: str,
        name: str,
        stats: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Send weekly digest of deck performance."""
        if stats.get("total_views", 0) == 0:
            return {"id": "skipped", "status": "no_views"}
        
        subject = f"Your DeckForge week: {stats['total_views']} views"
        html = self.render_template("weekly_digest", {
            "name": name,
            **stats
        })
        return await self.send_email(email, subject, html)
    
    async def send_export_ready(
        self,
        email: str,
        name: str,
        deck_title: str,
        format: str,
        download_url: str
    ) -> Dict[str, Any]:
        """Send notification when export is ready."""
        subject = f"Your {deck_title} export is ready"
        html = self.render_template("export_ready", {
            "name": name,
            "deck_title": deck_title,
            "format": format.upper(),
            "download_url": download_url
        })
        return await self.send_email(email, subject, html)
    
    # Default HTML templates
    def _welcome_template(self, ctx):
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: 'Inter', -apple-system, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 40px; text-align: center; border-radius: 12px 12px 0 0; }}
                .content {{ background: #f9fafb; padding: 40px; border-radius: 0 0 12px 12px; }}
                .button {{ display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; }}
                .features {{ list-style: none; padding: 0; margin: 20px 0; }}
                .features li {{ padding: 8px 0; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Welcome to DeckForge! 🚀</h1>
            </div>
            <div class="content">
                <p>Hi {ctx.get('name', 'there')},</p>
                <p>Thanks for joining DeckForge! We're excited to help you create stunning presentations with AI.</p>
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{ctx.get('dashboard_url')}" class="button">Get Started</a>
                </p>
                <p>Here's what you can do:</p>
                <ul class="features">
                    <li>✨ Generate presentations from a topic in seconds</li>
                    <li>📝 Edit slides with our block-based editor</li>
                    <li>🎨 Choose from professional themes</li>
                    <li>📤 Export to PowerPoint, PDF, or HTML</li>
                </ul>
                <p>Questions? Reply to this email and we'll help you out.</p>
                <p>Happy presenting!<br>The DeckForge Team</p>
            </div>
        </body>
        </html>
        """
    
    def _password_reset_template(self, ctx):
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: 'Inter', -apple-system, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: #1f2937; color: white; padding: 40px; text-align: center; border-radius: 12px 12px 0 0; }}
                .content {{ background: #f9fafb; padding: 40px; border-radius: 0 0 12px 12px; }}
                .button {{ display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; }}
                .warning {{ background: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px; margin: 20px 0; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Reset Your Password</h1>
            </div>
            <div class="content">
                <p>Hi {ctx.get('name', 'there')},</p>
                <p>You requested a password reset. Click the button below to set a new password:</p>
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{ctx.get('reset_url')}" class="button">Reset Password</a>
                </p>
                <div class="warning">
                    <strong>⚠️ This link expires in {ctx.get('expires_in', '1 hour')}.</strong>
                    If you didn't request this, you can safely ignore this email.
                </div>
                <p>If the button doesn't work, copy and paste this URL into your browser:</p>
                <p style="word-break: break-all; font-size: 12px; color: #666;">{ctx.get('reset_url')}</p>
            </div>
        </body>
        </html>
        """
    
    def _email_verification_template(self, ctx):
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: 'Inter', -apple-system, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: #10b981; color: white; padding: 40px; text-align: center; border-radius: 12px 12px 0 0; }}
                .content {{ background: #f9fafb; padding: 40px; border-radius: 0 0 12px 12px; }}
                .button {{ display: inline-block; background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Verify Your Email</h1>
            </div>
            <div class="content">
                <p>Hi {ctx.get('name', 'there')},</p>
                <p>Please click the button below to verify your email address:</p>
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{ctx.get('verify_url')}" class="button">Verify Email</a>
                </p>
                <p>If you didn't create a DeckForge account, you can safely ignore this email.</p>
            </div>
        </body>
        </html>
        """
    
    def _collaboration_invite_template(self, ctx):
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: 'Inter', -apple-system, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 40px; text-align: center; border-radius: 12px 12px 0 0; }}
                .content {{ background: #f9fafb; padding: 40px; border-radius: 0 0 12px 12px; }}
                .button {{ display: inline-block; background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>You've Been Invited!</h1>
            </div>
            <div class="content">
                <p><strong>{ctx.get('inviter_name')}</strong> invited you to collaborate on <strong>"{ctx.get('deck_title')}"</strong> as a {ctx.get('role', 'viewer')}.</p>
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{ctx.get('accept_url')}" class="button">Accept Invitation</a>
                </p>
            </div>
        </body>
        </html>
        """
    
    def _comment_notification_template(self, ctx):
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: 'Inter', -apple-system, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: #f59e0b; color: white; padding: 40px; text-align: center; border-radius: 12px 12px 0 0; }}
                .content {{ background: #f9fafb; padding: 40px; border-radius: 0 0 12px 12px; }}
                .button {{ display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; }}
                .comment {{ background: white; border-left: 4px solid #f59e0b; padding: 16px; margin: 20px 0; border-radius: 4px; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>New Comment</h1>
            </div>
            <div class="content">
                <p><strong>{ctx.get('commenter_name')}</strong> commented on your deck <strong>"{ctx.get('deck_title')}"</strong>:</p>
                <div class="comment">"{ctx.get('comment_preview', 'View the full comment on DeckForge...')}"</div>
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{ctx.get('deck_url')}" class="button">View & Reply</a>
                </p>
            </div>
        </body>
        </html>
        """
    
    def _weekly_digest_template(self, ctx):
        views = ctx.get('total_views', 0)
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: 'Inter', -apple-system, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 40px; text-align: center; border-radius: 12px 12px 0 0; }}
                .content {{ background: #f9fafb; padding: 40px; border-radius: 0 0 12px 12px; }}
                .stat {{ text-align: center; padding: 20px; background: white; border-radius: 8px; margin: 10px; }}
                .stat-number {{ font-size: 36px; font-weight: bold; color: #10b981; }}
                .stat-label {{ color: #666; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Your Weekly Digest 📊</h1>
                <p>Here's how your decks performed this week</p>
            </div>
            <div class="content">
                <div style="display: flex; justify-content: center; gap: 20px; margin: 30px 0;">
                    <div class="stat">
                        <div class="stat-number">{views}</div>
                        <div class="stat-label">Total Views</div>
                    </div>
                    <div class="stat">
                        <div class="stat-number">{ctx.get('unique_viewers', 0)}</div>
                        <div class="stat-label">Unique Viewers</div>
                    </div>
                </div>
                <p style="text-align: center;">
                    <a href="{ctx.get('dashboard_url', 'https://deckforge.app/dashboard')}" style="color: #6366f1;">View Full Analytics →</a>
                </p>
            </div>
        </body>
        </html>
        """
    
    def _export_ready_template(self, ctx):
        return f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <style>
                body {{ font-family: 'Inter', -apple-system, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ background: #10b981; color: white; padding: 40px; text-align: center; border-radius: 12px 12px 0 0; }}
                .content {{ background: #f9fafb; padding: 40px; border-radius: 0 0 12px 12px; }}
                .button {{ display: inline-block; background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Export Ready! 🎉</h1>
            </div>
            <div class="content">
                <p>Your <strong>"{ctx.get('deck_title')}"</strong> has been exported as <strong>{ctx.get('format', 'PPT')}</strong>.</p>
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{ctx.get('download_url')}" class="button">Download Now</a>
                </p>
                <p style="color: #666; font-size: 14px;">This download link will expire in 24 hours.</p>
            </div>
        </body>
        </html>
        """
    
    def _default_template(self, ctx):
        return f"""
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"></head>
        <body style="font-family: 'Inter', sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px;">
            <p>{ctx.get('message', 'You have a new notification from DeckForge.')}</p>
        </body>
        </html>
        """


# Singleton instance
email_service = EmailService()
