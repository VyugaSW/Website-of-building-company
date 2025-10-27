from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models.investor import InvestorContent, FinancialMetric
from ..extensions import db
from ..models.activity_log import ActivityLog

investors_bp = Blueprint('investors', __name__)

# Public endpoints
@investors_bp.route('/investors', methods=['GET'])
def get_investors_content():
    try:
        hero_content = InvestorContent.query.filter_by(
            section_type='hero', 
            is_active=True
        ).first()
        
        terms_content = InvestorContent.query.filter_by(
            section_type='terms', 
            is_active=True
        ).first()
        
        financial_metrics = FinancialMetric.query.filter_by(is_active=True).order_by(FinancialMetric.order).all()
        
        return jsonify({
            'hero': {
                'title': hero_content.title if hero_content else '',
                'description': hero_content.content if hero_content else ''
            } if hero_content else None,
            'terms': {
                'title': terms_content.title if terms_content else '',
                'content': terms_content.content if terms_content else ''
            } if terms_content else None,
            'financial_metrics': [
                {
                    'id': metric.id,
                    'value': metric.value,
                    'label': metric.label,
                    'description': metric.description,
                    'order': metric.order
                } for metric in financial_metrics
            ]
        }), 200
        
    except Exception as e:
        print(f"Error in get_investors_content: {str(e)}")
        return jsonify({'error': str(e)}), 500

# Admin endpoints для Investors Hero
@investors_bp.route('/admin/investors/hero', methods=['GET'])
@jwt_required()
def get_investors_hero_admin():
    try:
        hero_content = InvestorContent.query.filter_by(section_type='hero').first()
        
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

@investors_bp.route('/admin/investors/hero', methods=['PUT'])
@jwt_required()
def update_investors_hero():
    try:
        data = request.get_json()
        
        hero_content = InvestorContent.query.filter_by(section_type='hero').first()
        
        if not hero_content:
            hero_content = InvestorContent(section_type='hero')
            db.session.add(hero_content)
        
        hero_content.title = data.get('title', '')
        hero_content.content = data.get('description', '')
        
        activity = ActivityLog(
            action='UPDATE',
            description='Updated Investors page hero section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Investors hero content updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints для Investment Terms
@investors_bp.route('/admin/investors/terms', methods=['GET'])
@jwt_required()
def get_investment_terms_admin():
    try:
        terms_content = InvestorContent.query.filter_by(section_type='terms').first()
        
        if terms_content:
            return jsonify({
                'title': terms_content.title,
                'content': terms_content.content
            }), 200
        else:
            return jsonify({
                'title': '',
                'content': ''
            }), 200
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@investors_bp.route('/admin/investors/terms', methods=['PUT'])
@jwt_required()
def update_investment_terms():
    try:
        data = request.get_json()
        
        terms_content = InvestorContent.query.filter_by(section_type='terms').first()
        
        if not terms_content:
            terms_content = InvestorContent(section_type='terms')
            db.session.add(terms_content)
        
        terms_content.title = data.get('title', '')
        terms_content.content = data.get('content', '')
        
        activity = ActivityLog(
            action='UPDATE',
            description='Updated Investment Terms section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Investment terms updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints для Financial Metrics
@investors_bp.route('/admin/investors/financial-metrics', methods=['GET'])
@jwt_required()
def get_financial_metrics_admin():
    try:
        metrics = FinancialMetric.query.order_by(FinancialMetric.order).all()
        
        return jsonify([
            {
                'id': metric.id,
                'value': metric.value,
                'label': metric.label,
                'description': metric.description,
                'order': metric.order,
                'is_active': metric.is_active
            } for metric in metrics
        ]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@investors_bp.route('/admin/investors/financial-metrics', methods=['POST'])
@jwt_required()
def create_financial_metric():
    try:
        data = request.get_json()
        
        metric = FinancialMetric(
            value=data.get('value', ''),
            label=data.get('label', ''),
            description=data.get('description', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(metric)
        
        activity = ActivityLog(
            action='CREATE',
            description='Created new financial metric',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Financial metric created successfully', 'id': metric.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@investors_bp.route('/admin/investors/financial-metrics/<int:metric_id>', methods=['DELETE'])
@jwt_required()
def delete_financial_metric(metric_id):
    try:
        metric = FinancialMetric.query.get_or_404(metric_id)
        
        db.session.delete(metric)
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted financial metric {metric_id}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Financial metric deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500