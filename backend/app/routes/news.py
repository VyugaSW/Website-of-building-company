from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import os
from werkzeug.utils import secure_filename
import uuid
from ..extensions import db
from ..models.news import News
from ..models.activity_log import ActivityLog
from ..models.user import User
from datetime import datetime, timedelta

news_bp = Blueprint('news', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
UPLOAD_FOLDER = 'uploads/news'

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def ensure_upload_folder():
    if not os.path.exists(UPLOAD_FOLDER):
        os.makedirs(UPLOAD_FOLDER)

def log_activity(action, description, user_id=None):
    activity = ActivityLog(
        action=action,
        description=description,
        user_id=user_id
    )
    db.session.add(activity)
    db.session.commit()

@news_bp.route('/news', methods=['GET'])
def get_news():
    try:
        news = News.query.filter_by(is_published=True).order_by(News.publish_date.desc()).all()
        return jsonify([item.to_dict() for item in news])
    except Exception as e:
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@news_bp.route('/news/recent', methods=['GET'])
def get_recent_news():
    try:
        two_weeks_ago = datetime.utcnow() - timedelta(days=14)
        news = News.query.filter(
            News.is_published == True,
            News.publish_date >= two_weeks_ago
        ).order_by(News.publish_date.desc()).limit(5).all()
        return jsonify([item.to_dict() for item in news])
    except Exception as e:
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@news_bp.route('/admin/news', methods=['GET'])
@jwt_required()
def get_all_news_admin():
    try:
        user_id = get_jwt_identity()
        news = News.query.order_by(News.created_at.desc()).all()
        return jsonify([item.to_dict() for item in news])
    except Exception as e:
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@news_bp.route('/admin/news', methods=['POST'])
@jwt_required()
def create_news():
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        news = News(
            title=data['title'],
            content=data['content'],
            excerpt=data.get('excerpt'),
            image_url=data.get('image_url'),
            is_published=data.get('is_published', False),
            publish_date=datetime.utcnow() if data.get('is_published') else None
        )
        
        db.session.add(news)
        db.session.commit()
        
        log_activity('CREATE', f'Created news: {news.title}', user_id)
        
        return jsonify(news.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@news_bp.route('/admin/news/<int:news_id>', methods=['PUT'])
@jwt_required()
def update_news(news_id):
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        
        news = News.query.get_or_404(news_id)
        
        news.title = data.get('title', news.title)
        news.content = data.get('content', news.content)
        news.excerpt = data.get('excerpt', news.excerpt)
        news.image_url = data.get('image_url', news.image_url)
        news.is_published = data.get('is_published', news.is_published)
        
        if data.get('is_published') and not news.publish_date:
            news.publish_date = datetime.utcnow()
        
        db.session.commit()
        
        log_activity('UPDATE', f'Updated news: {news.title}', user_id)
        
        return jsonify(news.to_dict())
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@news_bp.route('/admin/news/<int:news_id>', methods=['DELETE'])
@jwt_required()
def delete_news(news_id):
    try:
        user_id = get_jwt_identity()
        news = News.query.get_or_404(news_id)
        
        if news.image_url and news.image_url.startswith('/uploads/'):
            try:
                if os.path.exists(news.image_url[1:]):
                    os.remove(news.image_url[1:])
            except Exception as e:
                print(f"Error deleting image file: {e}")
        
        db.session.delete(news)
        db.session.commit()
        
        log_activity('DELETE', f'Deleted news: {news.title}', user_id)
        
        return jsonify({'message': 'News deleted successfully'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500