from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
import os
from ..extensions import db
from ..models.activity_log import ActivityLog
from ..utils.file_utils import FileUtils

uploads_bp = Blueprint('uploads', __name__)

@uploads_bp.route('/admin/upload', methods=['POST'])
@jwt_required()
def upload_file():
    try:
        user_id = get_jwt_identity()
        
        if 'file' in request.files:
            file = request.files['file']
            if file.filename == '':
                return jsonify({'error': 'No file selected'}), 400
            
            file_type = request.form.get('file_type', 'image')
            subfolder = request.form.get('subfolder', 'general')
            
            file_path = FileUtils.save_file(file, subfolder, file_type)
            if not file_path:
                return jsonify({'error': 'Invalid file type'}), 400
            
            log_activity('UPLOAD', f'Uploaded file: {file.filename} to {file_path}', user_id)
            
            return jsonify({
                'message': 'File uploaded successfully',
                'file_path': file_path,
                'file_name': file.filename,
                'file_type': file_type
            }), 201
        
        elif request.is_json and 'url' in request.json:
            url = request.json.get('url')
            file_type = request.json.get('file_type', 'image')
            
            if not FileUtils.is_valid_url(url, file_type):
                return jsonify({'error': 'Invalid URL or file type'}), 400
            
            log_activity('UPLOAD', f'Used external URL: {url}', user_id)
            
            return jsonify({
                'message': 'URL accepted',
                'file_path': url,
                'file_type': file_type,
                'is_external_url': True
            }), 201
        
        else:
            return jsonify({'error': 'No file or URL provided'}), 400
            
    except Exception as e:
        current_app.logger.error(f'Upload error: {str(e)}')
        return jsonify({'error': 'Upload failed', 'details': str(e)}), 500

@uploads_bp.route('/admin/upload/<path:file_path>', methods=['DELETE'])
@jwt_required()
def delete_file(file_path):
    try:
        user_id = get_jwt_identity()
        
        if '..' in file_path or file_path.startswith('/'):
            return jsonify({'error': 'Invalid file path'}), 400
        
        full_path = f"/static/uploads/{file_path}"
        
        if FileUtils.delete_file(full_path):
            log_activity('DELETE', f'Deleted file: {file_path}', user_id)
            return jsonify({'message': 'File deleted successfully'})
        else:
            return jsonify({'error': 'File not found or could not be deleted'}), 404
            
    except Exception as e:
        current_app.logger.error(f'Delete file error: {str(e)}')
        return jsonify({'error': 'Delete failed', 'details': str(e)}), 500

def log_activity(action, description, user_id=None):
    activity = ActivityLog(
        action=action,
        description=description,
        user_id=user_id
    )
    db.session.add(activity)
    db.session.commit()