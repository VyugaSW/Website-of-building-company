from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta
import uuid
from ..extensions import db
from ..models.user import User
from ..models.activity_log import ActivityLog
from ..utils.password_utils import PasswordUtils

admin_users_bp = Blueprint('admin_users', __name__)

def get_current_user():
    user_id = get_jwt_identity()
    return User.query.get(user_id)

def log_activity(action, description, user_id):
    activity = ActivityLog(
        action=action,
        description=description,
        user_id=user_id
    )
    db.session.add(activity)

@admin_users_bp.route('/admin/users', methods=['GET'])
@jwt_required()
def get_all_users():
    try:
        current_user = get_current_user()
        if not current_user or not current_user.is_super_admin:
            return jsonify({'error': 'Unauthorized'}), 403

        users = User.query.order_by(User.created_at.desc()).all()
        return jsonify([user.to_dict() for user in users])
        
    except Exception as e:
        return jsonify({'error': 'Server error', 'details': str(e)}), 500

@admin_users_bp.route('/admin/users', methods=['POST'])
@jwt_required()
def create_user():
    try:
        current_user = get_current_user()
        if not current_user or not current_user.is_super_admin:
            return jsonify({'error': 'Unauthorized'}), 403

        data = request.get_json()
        username = data.get('username')
        email = data.get('email')

        # Check if user already exists
        if User.query.filter((User.username == username) | (User.email == email)).first():
            return jsonify({'error': 'User with this username or email already exists'}), 400

        # Generate secure password
        password = PasswordUtils.generate_secure_password()
        
        # Create user
        new_user = User(
            username=username,
            email=email,
            role='admin',
            is_active=False,  # Inactive until email confirmation
            is_super_admin=False
        )
        new_user.set_password(password)
        new_user.generate_confirmation_token()
        
        db.session.add(new_user)
        db.session.commit()

        # Send confirmation email
        email_sent = PasswordUtils.send_password_email(
            recipient_email=email,
            username=username,
            password=password,
            is_new_account=True,
            confirmation_token=new_user.email_confirmation_token
        )

        if not email_sent:
            # If email fails, delete the user
            db.session.delete(new_user)
            db.session.commit()
            return jsonify({'error': 'Failed to send confirmation email'}), 500

        log_activity('CREATE_USER', f'Created admin user: {username}', current_user.id)
        
        return jsonify({
            'message': 'User created successfully. Confirmation email sent.',
            'user': new_user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Server error', 'details': str(e)}), 500

@admin_users_bp.route('/admin/users/<int:user_id>', methods=['DELETE'])
@jwt_required()
def delete_user(user_id):
    try:
        current_user = get_current_user()
        if not current_user or not current_user.is_super_admin:
            return jsonify({'error': 'Unauthorized'}), 403

        if current_user.id == user_id:
            return jsonify({'error': 'Cannot delete your own account'}), 400

        user = User.query.get_or_404(user_id)
        username = user.username
        
        db.session.delete(user)
        db.session.commit()

        log_activity('DELETE_USER', f'Deleted admin user: {username}', current_user.id)
        
        return jsonify({'message': 'User deleted successfully'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Server error', 'details': str(e)}), 500

@admin_users_bp.route('/admin/users/<int:user_id>/reset-password', methods=['POST'])
@jwt_required()
def reset_user_password(user_id):
    """Reset user password (super_admin only)"""
    try:
        current_user = get_current_user()
        if not current_user or not current_user.is_super_admin:
            return jsonify({'error': 'Unauthorized'}), 403

        user = User.query.get_or_404(user_id)
        
        # Generate new password
        new_password = PasswordUtils.generate_secure_password()
        user.set_password(new_password)
        
        db.session.commit()

        # Send email with new password
        PasswordUtils.send_password_email(
            recipient_email=user.email,
            username=user.username,
            password=new_password,
            is_new_account=False
        )

        log_activity('RESET_PASSWORD', f'Reset password for user: {user.username}', current_user.id)
        
        return jsonify({'message': 'Password reset successfully. New password sent to email.'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Server error', 'details': str(e)}), 500

@admin_users_bp.route('/auth/confirm-email/<token>', methods=['POST'])
def confirm_email(token):
    try:
        user = User.query.filter_by(email_confirmation_token=token).first()
        if not user:
            return jsonify({'error': 'Invalid or expired confirmation token'}), 400

        # Check if token is expired (24 hours)
        token_age = datetime.utcnow() - user.created_at
        if token_age > timedelta(hours=24):
            # Delete expired account
            db.session.delete(user)
            db.session.commit()
            return jsonify({'error': 'Confirmation token has expired. Please contact administrator.'}), 400

        user.email_confirmed = True
        user.is_active = True
        user.email_confirmation_token = None
        
        db.session.commit()

        return jsonify({'message': 'Email confirmed successfully. Your account is now active.'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Server error', 'details': str(e)}), 500

@admin_users_bp.route('/auth/forgot-password', methods=['POST'])
def forgot_password():
    try:
        data = request.get_json()
        email = data.get('email')

        user = User.query.filter_by(email=email, is_active=True).first()
        if not user:
            # Don't reveal whether email exists
            return jsonify({'message': 'If the email exists, a password reset link has been sent.'})

        # Generate new password
        new_password = PasswordUtils.generate_secure_password()
        user.set_password(new_password)
        
        db.session.commit()

        # Send email with new password
        PasswordUtils.send_password_email(
            recipient_email=user.email,
            username=user.username,
            password=new_password,
            is_new_account=False
        )

        log_activity('PASSWORD_RESET', f'Password reset requested for: {user.username}', user.id)
        
        return jsonify({'message': 'If the email exists, a password reset link has been sent.'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Server error', 'details': str(e)}), 500

@admin_users_bp.route('/auth/change-password', methods=['POST'])
@jwt_required()
def change_password():
    try:
        current_user = get_current_user()
        data = request.get_json()
        
        current_password = data.get('current_password')
        new_password = data.get('new_password')

        if not current_user.check_password(current_password):
            return jsonify({'error': 'Current password is incorrect'}), 400

        # Validate new password strength
        if len(new_password) < 8:
            return jsonify({'error': 'New password must be at least 8 characters long'}), 400

        current_user.set_password(new_password)
        db.session.commit()

        log_activity('PASSWORD_CHANGE', 'Password changed successfully', current_user.id)
        
        return jsonify({'message': 'Password changed successfully'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Server error', 'details': str(e)}), 500