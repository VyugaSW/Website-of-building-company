from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models.service import Service, ServiceContent, ServiceStat
from ..extensions import db
from ..models.activity_log import ActivityLog
import json

services_bp = Blueprint('services', __name__)

# Public endpoints
@services_bp.route('/services', methods=['GET'])
def get_services():
    try:
        hero_content = ServiceContent.query.filter_by(
            section_type='hero', 
            is_active=True
        ).first()
        
        services = Service.query.filter_by(is_active=True).order_by(Service.order).all()
        stats = ServiceStat.query.filter_by(is_active=True).order_by(ServiceStat.order).all()
        
        return jsonify({
            'hero': {
                'title': hero_content.title if hero_content else '',
                'description': hero_content.content if hero_content else ''
            } if hero_content else None,
            'services': [
                {
                    'id': service.id,
                    'title': service.title,
                    'description': service.description,
                    'icon': service.icon,
                    'features': json.loads(service.features) if service.features else [],
                    'order': service.order
                } for service in services
            ],
            'stats': [
                {
                    'id': stat.id,
                    'value': stat.value,
                    'label': stat.label,
                    'description': stat.description
                } for stat in stats
            ]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Admin endpoints для Services Hero
@services_bp.route('/admin/services/hero', methods=['GET'])
@jwt_required()
def get_services_hero_admin():
    try:
        hero_content = ServiceContent.query.filter_by(section_type='hero').first()
        
        if hero_content:
            return jsonify({
                'title': hero_content.title,
                'description': hero_content.content
            }), 200
        else:
            return jsonify({
                'title': '',
                'description': ''
            }), 200
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@services_bp.route('/admin/services/hero', methods=['PUT'])
@jwt_required()
def update_services_hero():
    try:
        data = request.get_json()
        
        hero_content = ServiceContent.query.filter_by(section_type='hero').first()
        
        if not hero_content:
            hero_content = ServiceContent(section_type='hero')
            db.session.add(hero_content)
        
        hero_content.title = data.get('title', '')
        hero_content.content = data.get('description', '')
        
        activity = ActivityLog(
            action='UPDATE',
            description='Updated Services page hero section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Services hero content updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints для Services
@services_bp.route('/admin/services', methods=['GET'])
@jwt_required()
def get_services_admin():
    try:
        services = Service.query.order_by(Service.order).all()
        
        return jsonify([
            {
                'id': service.id,
                'title': service.title,
                'description': service.description,
                'icon': service.icon,
                'features': json.loads(service.features) if service.features else [],
                'order': service.order,
                'is_active': service.is_active
            } for service in services
        ]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@services_bp.route('/admin/services', methods=['POST'])
@jwt_required()
def create_service():
    try:
        data = request.get_json()
        
        service = Service(
            title=data.get('title', ''),
            description=data.get('description', ''),
            icon=data.get('icon', '??'),
            features=json.dumps(data.get('features', [])),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(service)
        
        activity = ActivityLog(
            action='CREATE',
            description='Created new service',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Service created successfully', 'id': service.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@services_bp.route('/admin/services/<int:service_id>', methods=['DELETE'])
@jwt_required()
def delete_service(service_id):
    try:
        service = Service.query.get_or_404(service_id)
        
        db.session.delete(service)
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted service {service_id}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Service deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints для Service Stats
@services_bp.route('/admin/service-stats', methods=['GET'])
@jwt_required()
def get_service_stats_admin():
    try:
        stats = ServiceStat.query.order_by(ServiceStat.order).all()
        
        return jsonify([
            {
                'id': stat.id,
                'value': stat.value,
                'label': stat.label,
                'description': stat.description,
                'order': stat.order,
                'is_active': stat.is_active
            } for stat in stats
        ]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@services_bp.route('/admin/service-stats', methods=['POST'])
@jwt_required()
def create_service_stat():
    try:
        data = request.get_json()
        
        stat = ServiceStat(
            value=data.get('value', ''),
            label=data.get('label', ''),
            description=data.get('description', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(stat)
        
        activity = ActivityLog(
            action='CREATE',
            description='Created new service stat',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Service stat created successfully', 'id': stat.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@services_bp.route('/admin/service-stats/<int:stat_id>', methods=['DELETE'])
@jwt_required()
def delete_service_stat(stat_id):
    try:
        stat = ServiceStat.query.get_or_404(stat_id)
        
        db.session.delete(stat)
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted service stat {stat_id}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Service stat deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500