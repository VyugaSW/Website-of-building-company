from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models.setting import Setting
from ..extensions import db
from ..models.activity_log import ActivityLog

settings_bp = Blueprint('settings', __name__)

@settings_bp.route('/admin/settings', methods=['GET'])
@jwt_required()
def get_all_settings():
    try:
        settings = Setting.query.all()
        settings_dict = {setting.key: setting.value for setting in settings}
        
        return jsonify(settings_dict), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/admin/settings/<string:key>', methods=['GET'])
@jwt_required()
def get_setting(key):
    try:
        setting = Setting.query.filter_by(key=key).first()
        
        if not setting:
            return jsonify({'error': 'Setting not found'}), 404
            
        return jsonify(setting.to_dict()), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/admin/settings/<string:key>', methods=['PUT'])
@jwt_required()
def update_setting(key):
    try:
        data = request.get_json()
        
        if not data or 'value' not in data:
            return jsonify({'error': 'Value is required'}), 400
        
        setting = Setting.query.filter_by(key=key).first()
        
        if not setting:
            setting = Setting(key=key, value=data['value'])
            db.session.add(setting)
            action = 'CREATE'
        else:
            setting.value = data['value']
            action = 'UPDATE'
        
        activity = ActivityLog(
            action=action,
            description=f'{action.lower().capitalize()}d setting: {key}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({
            'message': f'Setting {key} updated successfully',
            'setting': setting.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/admin/settings/bulk', methods=['PUT'])
@jwt_required()
def update_settings_bulk():
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        updated_settings = []
        
        for key, value in data.items():
            setting = Setting.query.filter_by(key=key).first()
            
            if not setting:
                setting = Setting(key=key, value=value)
                db.session.add(setting)
            else:
                setting.value = value
            
            updated_settings.append(key)
        
        activity = ActivityLog(
            action='UPDATE',
            description=f'Updated multiple settings: {", ".join(updated_settings)}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({
            'message': f'Successfully updated {len(updated_settings)} settings',
            'updated_settings': updated_settings
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@settings_bp.route('/settings', methods=['GET'])
def get_public_settings():
    try:
        public_keys = [
            'contact_email', 
            'company_phone', 
            'company_address', 
            'site_title',
            'meta_description',
            'working_hours'
        ]
        
        settings = Setting.query.filter(Setting.key.in_(public_keys)).all()
        settings_dict = {setting.key: setting.value for setting in settings}
        
        default_settings = {
            'contact_email': 'info@mycompany.com',
            'company_phone': '+7 (999) 123-45-67',
            'company_address': 'Moscow, Russia',
            'site_title': 'MyCompany - Construction',
            'meta_description': 'Leading construction company with years of experience',
            'working_hours': 'Mon - Fri: 9:00 - 18:00'
        }
        
        for key in public_keys:
            if key not in settings_dict:
                settings_dict[key] = default_settings.get(key, '')
        
        return jsonify(settings_dict), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500