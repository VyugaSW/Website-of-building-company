from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models.about import AboutContent, CompanyStat
from ..extensions import db
from ..models.activity_log import ActivityLog

about_bp = Blueprint('about', __name__)

# Public endpoints - убираем /api из маршрутов
@about_bp.route('/about', methods=['GET'])
def get_about_content():
    try:
        hero_content = AboutContent.query.filter_by(
            section_type='hero', 
            is_active=True
        ).first()
        
        content_blocks = AboutContent.query.filter_by(
            section_type='content_block', 
            is_active=True
        ).order_by(AboutContent.order).all()
        
        stats = CompanyStat.query.filter_by(is_active=True).order_by(CompanyStat.order).all()
        
        return jsonify({
            'hero': {
                'title': hero_content.title if hero_content else '',
                'description': hero_content.content if hero_content else ''
            } if hero_content else None,
            'content_blocks': [
                {
                    'id': block.id,
                    'title': block.title,
                    'content': block.content,
                    'image_url': block.image_url,
                    'order': block.order
                } for block in content_blocks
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

@about_bp.route('/admin/about/hero', methods=['GET'])
@jwt_required()
def get_hero_content_admin():
    try:
        hero_content = AboutContent.query.filter_by(section_type='hero').first()
        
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

@about_bp.route('/admin/about/hero', methods=['PUT'])
@jwt_required()
def update_hero_content():
    try:
        data = request.get_json()
        print(f"?? Received hero update data: {data}") 
        
        hero_content = AboutContent.query.filter_by(section_type='hero').first()
        
        if not hero_content:
            hero_content = AboutContent(section_type='hero')
            db.session.add(hero_content)
        
        hero_content.title = data.get('title', '')
        hero_content.content = data.get('description', '')
        
        # Log activity
        activity = ActivityLog(
            action='UPDATE',
            description='Updated About page hero section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Hero content updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@about_bp.route('/admin/about/content-blocks', methods=['GET'])
@jwt_required()
def get_content_blocks_admin():
    try:
        blocks = AboutContent.query.filter_by(section_type='content_block').order_by(AboutContent.order).all()
        
        return jsonify([
            {
                'id': block.id,
                'title': block.title,
                'content': block.content,
                'image_url': block.image_url,
                'order': block.order,
                'is_active': block.is_active
            } for block in blocks
        ]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@about_bp.route('/admin/about/content-blocks', methods=['POST'])
@jwt_required()
def create_content_block():
    try:
        data = request.get_json()
        
        block = AboutContent(
            section_type='content_block',
            title=data.get('title', ''),
            content=data.get('content', ''),
            image_url=data.get('image_url', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(block)
        
        # Log activity
        activity = ActivityLog(
            action='CREATE',
            description='Created new content block for About page',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Content block created successfully', 'id': block.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@about_bp.route('/admin/about/content-blocks/<int:block_id>', methods=['DELETE'])
@jwt_required()
def delete_content_block(block_id):
    try:
        block = AboutContent.query.get_or_404(block_id)
        
        db.session.delete(block)
        
        # Log activity
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted content block {block_id} from About page',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Content block deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@about_bp.route('/admin/about/stats', methods=['GET'])
@jwt_required()
def get_stats_admin():
    try:
        stats = CompanyStat.query.order_by(CompanyStat.order).all()
        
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

@about_bp.route('/admin/about/stats', methods=['POST'])
@jwt_required()
def create_stat():
    try:
        data = request.get_json()
        
        stat = CompanyStat(
            value=data.get('value', ''),
            label=data.get('label', ''),
            description=data.get('description', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(stat)
        
        # Log activity
        activity = ActivityLog(
            action='CREATE',
            description='Created new company stat',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Stat created successfully', 'id': stat.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@about_bp.route('/admin/about/stats/<int:stat_id>', methods=['DELETE'])
@jwt_required()
def delete_stat(stat_id):
    try:
        stat = CompanyStat.query.get_or_404(stat_id)
        
        db.session.delete(stat)
        
        # Log activity
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted company stat {stat_id}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Stat deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500