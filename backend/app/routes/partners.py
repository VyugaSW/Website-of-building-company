from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models.partner import PartnerContent, Partner, PartnershipBenefit
from ..extensions import db
from ..models.activity_log import ActivityLog
import json

partners_bp = Blueprint('partners', __name__)

# Public endpoints
@partners_bp.route('/partners', methods=['GET'])
def get_partners_content():
    try:
        hero_content = PartnerContent.query.filter_by(
            section_type='hero', 
            is_active=True
        ).first()
        
        benefits_content = PartnerContent.query.filter_by(
            section_type='benefits', 
            is_active=True
        ).first()
        
        partners = Partner.query.filter_by(is_active=True).order_by(Partner.order).all()
        benefits = PartnershipBenefit.query.filter_by(is_active=True).order_by(PartnershipBenefit.order).all()
        
        partners_data = []
        for partner in partners:
            services = []
            if partner.services:
                try:
                    services = json.loads(partner.services)
                except (json.JSONDecodeError, TypeError):
                    services = []
            
            partners_data.append({
                'id': partner.id,
                'name': partner.name,
                'logo_url': partner.logo_url,
                'description': partner.description,
                'services': services,
                'website_url': partner.website_url,
                'email': partner.email,
                'phone': partner.phone,
                'additional_info': partner.additional_info,
                'partnership_since': partner.partnership_since,
                'order': partner.order
            })
    
        return jsonify({
            'hero': {
                'title': hero_content.title if hero_content else '',
                'description': hero_content.content if hero_content else ''
            } if hero_content else None,
            'benefits_section': {
                'title': benefits_content.title if benefits_content else '',
                'description': benefits_content.content if benefits_content else ''
            } if benefits_content else None,
            'partners': partners_data,
            'benefits': [
                {
                    'id': benefit.id,
                    'title': benefit.title,
                    'description': benefit.description,
                    'order': benefit.order
                } for benefit in benefits
            ]
        }), 200
        
    except Exception as e:
        print(f"Error in get_partners_content: {str(e)}")
        return jsonify({'error': str(e)}), 500

# Admin endpoints for Partners Hero
@partners_bp.route('/admin/partners/hero', methods=['GET'])
@jwt_required()
def get_partners_hero_admin():
    try:
        hero_content = PartnerContent.query.filter_by(section_type='hero').first()
        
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

@partners_bp.route('/admin/partners/hero', methods=['PUT'])
@jwt_required()
def update_partners_hero():
    try:
        data = request.get_json()
        
        hero_content = PartnerContent.query.filter_by(section_type='hero').first()
        
        if not hero_content:
            hero_content = PartnerContent(section_type='hero')
            db.session.add(hero_content)
        
        hero_content.title = data.get('title', '')
        hero_content.content = data.get('description', '')
        
        activity = ActivityLog(
            action='UPDATE',
            description='Updated Partners page hero section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Partners hero content updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints for Benefits Section
@partners_bp.route('/admin/partners/benefits-section', methods=['GET'])
@jwt_required()
def get_benefits_section_admin():
    try:
        benefits_content = PartnerContent.query.filter_by(section_type='benefits').first()
        
        if benefits_content:
            return jsonify({
                'title': benefits_content.title,
                'description': benefits_content.content
            }), 200
        else:
            return jsonify({
                'title': '',
                'description': ''
            }), 200
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@partners_bp.route('/admin/partners/benefits-section', methods=['PUT'])
@jwt_required()
def update_benefits_section():
    try:
        data = request.get_json()
        
        benefits_content = PartnerContent.query.filter_by(section_type='benefits').first()
        
        if not benefits_content:
            benefits_content = PartnerContent(section_type='benefits')
            db.session.add(benefits_content)
        
        benefits_content.title = data.get('title', '')
        benefits_content.content = data.get('description', '')
        
        activity = ActivityLog(
            action='UPDATE',
            description='Updated Partners benefits section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Benefits section updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints for Partners
@partners_bp.route('/admin/partners/partners', methods=['GET'])
@jwt_required()
def get_partners_admin():
    try:
        partners = Partner.query.order_by(Partner.order).all()
        
        partners_data = []
        for partner in partners:
            services = []
            if partner.services:
                try:
                    services = json.loads(partner.services)
                except (json.JSONDecodeError, TypeError):
                    services = []
            
            partners_data.append({
                'id': partner.id,
                'name': partner.name,
                'logo_url': partner.logo_url,
                'description': partner.description,
                'services': services,
                'website_url': partner.website_url,
                'email': partner.email,
                'phone': partner.phone,
                'additional_info': partner.additional_info,
                'partnership_since': partner.partnership_since,
                'order': partner.order,
                'is_active': partner.is_active
            })
        
        return jsonify(partners_data), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@partners_bp.route('/admin/partners/partners', methods=['POST'])
@jwt_required()
def create_partner():
    try:
        data = request.get_json()
        
        services = data.get('services', [])
        services_json = json.dumps(services) if services else None
        
        partner = Partner(
            name=data.get('name', ''),
            logo_url=data.get('logo_url', ''),
            description=data.get('description', ''),
            services=services_json,
            website_url=data.get('website_url', ''),
            email=data.get('email', ''),
            phone=data.get('phone', ''),
            additional_info=data.get('additional_info', ''),
            partnership_since=data.get('partnership_since', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(partner)
        
        activity = ActivityLog(
            action='CREATE',
            description=f'Created new partner: {data.get("name", "")}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Partner created successfully', 'id': partner.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@partners_bp.route('/admin/partners/partners/<int:partner_id>', methods=['DELETE'])
@jwt_required()
def delete_partner(partner_id):
    try:
        partner = Partner.query.get_or_404(partner_id)
        
        db.session.delete(partner)
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted partner: {partner.name}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Partner deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints for Partnership Benefits
@partners_bp.route('/admin/partners/benefits', methods=['GET'])
@jwt_required()
def get_partnership_benefits_admin():
    try:
        benefits = PartnershipBenefit.query.order_by(PartnershipBenefit.order).all()
        
        return jsonify([
            {
                'id': benefit.id,
                'title': benefit.title,
                'description': benefit.description,
                'order': benefit.order,
                'is_active': benefit.is_active
            } for benefit in benefits
        ]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@partners_bp.route('/admin/partners/benefits', methods=['POST'])
@jwt_required()
def create_partnership_benefit():
    try:
        data = request.get_json()
        
        benefit = PartnershipBenefit(
            title=data.get('title', ''),
            description=data.get('description', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(benefit)
        
        activity = ActivityLog(
            action='CREATE',
            description='Created new partnership benefit',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Partnership benefit created successfully', 'id': benefit.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@partners_bp.route('/admin/partners/benefits/<int:benefit_id>', methods=['DELETE'])
@jwt_required()
def delete_partnership_benefit(benefit_id):
    try:
        benefit = PartnershipBenefit.query.get_or_404(benefit_id)
        
        db.session.delete(benefit)
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted partnership benefit: {benefit.title}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Partnership benefit deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500