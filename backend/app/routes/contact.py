from flask import Blueprint, request, jsonify, current_app
from ..extensions import db, mail
from ..models.contact import ContactRequest
from ..utils.recaptcha_utils import verify_recaptcha
from flask_mail import Message
import logging

contact_bp = Blueprint('contact', __name__)

@contact_bp.route('/contact', methods=['POST'])
def send_contact():
    try:
        data = request.get_json()
        
        required_fields = ['name', 'email', 'message']
        for field in required_fields:
            if not data.get(field):
                return jsonify({
                    'error': f'Missing required field: {field}',
                    'success': False
                }), 400
        
        if current_app.config.get('RECAPTCHA_ENABLED', False):
            recaptcha_token = data.get('recaptcha_token')
            if not recaptcha_token or not verify_recaptcha(recaptcha_token):
                return jsonify({
                    'error': 'CAPTCHA verification failed',
                    'success': False
                }), 400
        
        # Save contact request
        contact_request = ContactRequest(
            name=data['name'],
            email=data['email'],
            phone=data.get('phone', ''),
            subject=data.get('subject', ''),
            message=data['message'],
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent', '')
        )
        
        db.session.add(contact_request)
        db.session.commit()
        
        logging.info(f"New contact request from {data['email']} (IP: {request.remote_addr})")
        
        return jsonify({
            'success': True,
            'message': 'Contact request sent successfully',
            'id': contact_request.id
        }), 201
        
    except Exception as e:
        db.session.rollback()
        logging.error(f"Error submitting contact form: {e}")
        return jsonify({
            'error': 'Internal server error',
            'success': False
        }), 500

@contact_bp.route('/recaptcha/config', methods=['GET'])
def get_recaptcha_config():
    return jsonify({
        'enabled': current_app.config.get('RECAPTCHA_ENABLED', False),
        'site_key': current_app.config.get('RECAPTCHA_SITE_KEY', '')
    })