from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..models.project import Project, ProjectStat, ProjectContent
from ..extensions import db
from ..models.activity_log import ActivityLog

projects_bp = Blueprint('projects', __name__)

# Public endpoints
@projects_bp.route('/projects', methods=['GET'])
def get_projects():
    try:
        hero_content = ProjectContent.query.filter_by(
            section_type='hero', 
            is_active=True
        ).first()
        
        projects = Project.query.filter_by(is_active=True).order_by(Project.order).all()
        stats = ProjectStat.query.filter_by(is_active=True).order_by(ProjectStat.order).all()
        
        return jsonify({
            'hero': {
                'title': hero_content.title if hero_content else '',
                'description': hero_content.content if hero_content else ''
            } if hero_content else None,
            'projects': [
                {
                    'id': project.id,
                    'title': project.title,
                    'description': project.description,
                    'image_url': project.image_url,
                    'year': project.year,
                    'area': project.area,
                    'status': project.status,
                    'project_url': project.project_url,
                    'order': project.order
                } for project in projects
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

# Admin endpoints для Project Hero
@projects_bp.route('/admin/projects/hero', methods=['GET'])
@jwt_required()
def get_projects_hero_admin():
    try:
        hero_content = ProjectContent.query.filter_by(section_type='hero').first()
        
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

@projects_bp.route('/admin/projects/hero', methods=['PUT'])
@jwt_required()
def update_projects_hero():
    try:
        data = request.get_json()
        print(f"Received projects hero update data: {data}")
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        hero_content = ProjectContent.query.filter_by(section_type='hero').first()
        
        if not hero_content:
            hero_content = ProjectContent(section_type='hero')
            db.session.add(hero_content)
        
        hero_content.title = data.get('title', '')
        hero_content.content = data.get('description', '')
        
        print(f"Saving projects hero content - title: '{hero_content.title}', description: '{hero_content.content}'")
        
        # Log activity
        activity = ActivityLog(
            action='UPDATE',
            description='Updated Projects page hero section',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        print("Projects hero content updated successfully")
        return jsonify({'message': 'Projects hero content updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        print(f"Error updating projects hero content: {str(e)}")
        return jsonify({'error': str(e)}), 500

# Admin endpoints для Projects
@projects_bp.route('/admin/projects', methods=['GET'])
@jwt_required()
def get_projects_admin():
    try:
        projects = Project.query.order_by(Project.order).all()
        
        return jsonify([
            {
                'id': project.id,
                'title': project.title,
                'description': project.description,
                'image_url': project.image_url,
                'year': project.year,
                'area': project.area,
                'status': project.status,
                'project_url': project.project_url,
                'order': project.order,
                'is_active': project.is_active
            } for project in projects
        ]), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@projects_bp.route('/admin/projects', methods=['POST'])
@jwt_required()
def create_project():
    try:
        data = request.get_json()
        
        project = Project(
            title=data.get('title', ''),
            description=data.get('description', ''),
            image_url=data.get('image_url', ''),
            year=data.get('year', ''),
            area=data.get('area', ''),
            status=data.get('status', 'Completed'),
            project_url=data.get('project_url', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(project)
        
        activity = ActivityLog(
            action='CREATE',
            description='Created new project',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Project created successfully', 'id': project.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@projects_bp.route('/admin/projects/<int:project_id>', methods=['PUT'])
@jwt_required()
def update_project(project_id):
    try:
        data = request.get_json()
        
        project = Project.query.get_or_404(project_id)
        
        project.title = data.get('title', project.title)
        project.description = data.get('description', project.description)
        project.image_url = data.get('image_url', project.image_url)
        project.year = data.get('year', project.year)
        project.area = data.get('area', project.area)
        project.status = data.get('status', project.status)
        project.project_url = data.get('project_url', project.project_url)
        project.order = data.get('order', project.order)
        project.is_active = data.get('is_active', project.is_active)
        
        activity = ActivityLog(
            action='UPDATE',
            description=f'Updated project {project_id}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Project updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@projects_bp.route('/admin/projects/<int:project_id>', methods=['DELETE'])
@jwt_required()
def delete_project(project_id):
    try:
        project = Project.query.get_or_404(project_id)
        
        db.session.delete(project)
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted project {project_id}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Project deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Admin endpoints для Project Stats
@projects_bp.route('/admin/project-stats', methods=['GET'])
@jwt_required()
def get_project_stats_admin():
    try:
        stats = ProjectStat.query.order_by(ProjectStat.order).all()
        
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

@projects_bp.route('/admin/project-stats', methods=['POST'])
@jwt_required()
def create_project_stat():
    try:
        data = request.get_json()
        
        stat = ProjectStat(
            value=data.get('value', ''),
            label=data.get('label', ''),
            description=data.get('description', ''),
            order=data.get('order', 0),
            is_active=data.get('is_active', True)
        )
        
        db.session.add(stat)
        
        activity = ActivityLog(
            action='CREATE',
            description='Created new project stat',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Project stat created successfully', 'id': stat.id}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@projects_bp.route('/admin/project-stats/<int:stat_id>', methods=['PUT'])
@jwt_required()
def update_project_stat(stat_id):
    try:
        data = request.get_json()
        
        stat = ProjectStat.query.get_or_404(stat_id)
        
        stat.value = data.get('value', stat.value)
        stat.label = data.get('label', stat.label)
        stat.description = data.get('description', stat.description)
        stat.order = data.get('order', stat.order)
        stat.is_active = data.get('is_active', stat.is_active)
        
        activity = ActivityLog(
            action='UPDATE',
            description=f'Updated project stat {stat_id}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Project stat updated successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@projects_bp.route('/admin/project-stats/<int:stat_id>', methods=['DELETE'])
@jwt_required()
def delete_project_stat(stat_id):
    try:
        stat = ProjectStat.query.get_or_404(stat_id)
        
        db.session.delete(stat)
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted project stat {stat_id}',
            user_id=get_jwt_identity()
        )
        db.session.add(activity)
        
        db.session.commit()
        
        return jsonify({'message': 'Project stat deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500