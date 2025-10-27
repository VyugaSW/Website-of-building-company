from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models.client import ClientContent, ProcessStep, FAQ
from ..models.service import Service  
from ..extensions import db
from ..models.activity_log import ActivityLog
import json
clients_bp = Blueprint('clients', __name__)

# Public endpoints
@clients_bp.route('/clients', methods=['GET'])
def get_clients_content():
    try:
        hero_content = ClientContent.query.filter_by(
            section_type='hero', 
            is_active=True
        ).first()
        
        process_content = ClientContent.query.filter_by(
            section_type='process', 
            is_active=True
        ).first()
        
        faq_content = ClientContent.query.filter_by(
            section_type='faq', 
            is_active=True
        ).first()
        
        services = Service.query.filter_by(is_active=True).order_by(Service.order).all()
        process_steps = ProcessStep.query.filter_by(is_active=True).order_by(ProcessStep.order).all()
        faqs = FAQ.query.filter_by(is_active=True).order_by(FAQ.order).all()
        
        # Ѕезопасное преобразование features в массив
        services_data = []
        for service in services:
            features = []
            if service.features:
                try:
                    features = json.loads(service.features)
                except (json.JSONDecodeError, TypeError):
                    features = []
                    print(f"Warning: Invalid features JSON for service {service.id}")
            
            services_data.append({
                'id': service.id,
                'title': service.title,
                'description': service.description,
                'icon': service.icon,
                'features': features,
                'order': service.order
            })
        
        return jsonify({
            'hero': {
                'title': hero_content.title if hero_content else '',
                'description': hero_content.content if hero_content else ''
            } if hero_content else None,
            'process_section': {
                'title': process_content.title if process_content else '',
                'description': process_content.content if process_content else ''
            } if process_content else None,
            'faq_section': {
                'title': faq_content.title if faq_content else '',
                'description': faq_content.content if faq_content else ''
            } if faq_content else None,
            'services': services_data,
            'process_steps': [
                {
                    'id': step.id,
                    'step_number': step.step_number,
                    'title': step.title,
                    'description': step.description,
                    'order': step.order
                } for step in process_steps
            ],
            'faqs': [
                {
                    'id': faq.id,
                    'question': faq.question,
                    'answer': faq.answer,
                    'order': faq.order
                } for faq in faqs
            ]
        }), 200
        
    except Exception as e:
        print(f"Error in get_clients_content: {str(e)}")
        return jsonify({'error': str(e)}), 500

# Admin endpoints дл€ Client Hero
@clients_bp.route('/admin/clients/hero', methods=['GET'])
@jwt_required()
def get_clients_hero_admin():
    try:
        hero_content = ClientContent.query.filter_by(section_type='hero').first()
        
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

@clients_bp.route('/admin/clients/hero', methods=['PUT'])
@jwt_required()
def update_clients_hero():
    try:
        data = request.get_json()
        
        hero_content = ClientContent.query.filter_by(section_type='hero').first()
        
        if not hero_content:
            hero_content = ClientContent(section_type='hero')
            db.session.add(hero_content)
        
        hero_content.title = data.get('title', '')
        hero_content.content = data.get('description', '')
        
        activity = ActivityLog(
            action='UPDATE',
            description='Updated Clients page hero section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Clients hero content updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints дл€ Process Section
@clients_bp.route('/admin/clients/process-section', methods=['GET'])
@jwt_required()
def get_process_section_admin():
    try:
        process_content = ClientContent.query.filter_by(section_type='process').first()
        
        if process_content:
            return jsonify({
                'title': process_content.title,
                'description': process_content.content
            }), 200
        else:
            return jsonify({
                'title': '',
                'description': ''
            }), 200
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@clients_bp.route('/admin/clients/process-section', methods=['PUT'])
@jwt_required()
def update_process_section():
    try:
        data = request.get_json()
        
        process_content = ClientContent.query.filter_by(section_type='process').first()
        
        if not process_content:
            process_content = ClientContent(section_type='process')
            db.session.add(process_content)
        
        process_content.title = data.get('title', '')
        process_content.content = data.get('description', '')
        
        activity = ActivityLog(
            action='UPDATE',
            description='Updated Clients process section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Process section updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints дл€ FAQ Section
@clients_bp.route('/admin/clients/faq-section', methods=['GET'])
@jwt_required()
def get_faq_section_admin():
    try:
        faq_content = ClientContent.query.filter_by(section_type='faq').first()
        
        if faq_content:
            return jsonify({
                'title': faq_content.title,
                'description': faq_content.content
            }), 200
        else:
            return jsonify({
                'title': '',
                'description': ''
            }), 200
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@clients_bp.route('/admin/clients/faq-section', methods=['PUT'])
@jwt_required()
def update_faq_section():
    try:
        data = request.get_json()
        
        faq_content = ClientContent.query.filter_by(section_type='faq').first()
        
        if not faq_content:
            faq_content = ClientContent(section_type='faq')
            db.session.add(faq_content)
        
        faq_content.title = data.get('title', '')
        faq_content.content = data.get('description', '')
        
        activity = ActivityLog(
            action='UPDATE',
            description='Updated Clients FAQ section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'FAQ section updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints дл€ Process Steps
@clients_bp.route('/admin/clients/process-steps', methods=['GET'])
@jwt_required()
def get_process_steps_admin():
    try:
        steps = ProcessStep.query.order_by(ProcessStep.order).all()
        
        return jsonify([
            {
                'id': step.id,
                'step_number': step.step_number,
                'title': step.title,
                'description': step.description,
                'order': step.order,
                'is_active': step.is_active
            } for step in steps
        ]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@clients_bp.route('/admin/clients/process-steps', methods=['POST'])
@jwt_required()
def create_process_step():
    try:
        data = request.get_json()
        
        step = ProcessStep(
            step_number=data.get('step_number', 1),
            title=data.get('title', ''),
            description=data.get('description', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(step)
        
        activity = ActivityLog(
            action='CREATE',
            description='Created new process step for Clients page',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Process step created successfully', 'id': step.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@clients_bp.route('/admin/clients/process-steps/<int:step_id>', methods=['DELETE'])
@jwt_required()
def delete_process_step(step_id):
    try:
        step = ProcessStep.query.get_or_404(step_id)
        
        db.session.delete(step)
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted process step {step_id} from Clients page',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Process step deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints дл€ FAQ
@clients_bp.route('/admin/clients/faqs', methods=['GET'])
@jwt_required()
def get_faqs_admin():
    try:
        faqs = FAQ.query.order_by(FAQ.order).all()
        
        return jsonify([
            {
                'id': faq.id,
                'question': faq.question,
                'answer': faq.answer,
                'order': faq.order,
                'is_active': faq.is_active
            } for faq in faqs
        ]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@clients_bp.route('/admin/clients/faqs', methods=['POST'])
@jwt_required()
def create_faq():
    try:
        data = request.get_json()
        
        faq = FAQ(
            question=data.get('question', ''),
            answer=data.get('answer', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(faq)
        
        activity = ActivityLog(
            action='CREATE',
            description='Created new FAQ for Clients page',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'FAQ created successfully', 'id': faq.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@clients_bp.route('/admin/clients/faqs/<int:faq_id>', methods=['DELETE'])
@jwt_required()
def delete_faq(faq_id):
    try:
        faq = FAQ.query.get_or_404(faq_id)
        
        db.session.delete(faq)
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted FAQ {faq_id} from Clients page',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'FAQ deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500