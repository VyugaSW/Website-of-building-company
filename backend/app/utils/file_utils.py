import os
import uuid
from werkzeug.utils import secure_filename
from flask import current_app
from urllib.parse import urlparse

class FileUtils:
    
    ALLOWED_IMAGE_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'}
    ALLOWED_DOCUMENT_EXTENSIONS = {'pdf', 'doc', 'docx', 'txt', 'xlsx'}
    MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB
    
    @staticmethod
    def allowed_file(filename, file_type='image'):
        if '.' not in filename:
            return False
            
        extension = filename.rsplit('.', 1)[1].lower()
        
        if file_type == 'image':
            return extension in FileUtils.ALLOWED_IMAGE_EXTENSIONS
        elif file_type == 'document':
            return extension in FileUtils.ALLOWED_DOCUMENT_EXTENSIONS
        else:
            return False
    
    @staticmethod
    def generate_unique_filename(filename):
        extension = filename.rsplit('.', 1)[1].lower()
        unique_name = f"{uuid.uuid4().hex}.{extension}"
        return secure_filename(unique_name)
    
    @staticmethod
    def save_file(file, subfolder='', file_type='image'):
        if not file or not FileUtils.allowed_file(file.filename, file_type):
            return None
        
        file.seek(0, os.SEEK_END)
        file_length = file.tell()
        file.seek(0)
        
        if file_length > FileUtils.MAX_FILE_SIZE:
            return None
        
        unique_filename = FileUtils.generate_unique_filename(file.filename)

        upload_folder = os.path.join(current_app.config['UPLOAD_FOLDER'], subfolder)
        os.makedirs(upload_folder, exist_ok=True)
        
        file_path = os.path.join(upload_folder, unique_filename)
        file.save(file_path)
        
        if subfolder:
            return f"/static/uploads/{subfolder}/{unique_filename}"
        else:
            return f"/static/uploads/{unique_filename}"
    
    @staticmethod
    def delete_file(file_path):
        if file_path and file_path.startswith('/static/uploads/'):
            relative_path = file_path.replace('/static/uploads/', '')
            absolute_path = os.path.join(current_app.config['UPLOAD_FOLDER'], relative_path)
            
            if os.path.exists(absolute_path):
                os.remove(absolute_path)
                return True
        return False
    
    @staticmethod
    def is_valid_url(url, file_type='image'):
        try:
            parsed = urlparse(url)
            if not parsed.scheme in ['http', 'https']:
                return False
            
            path = parsed.path
            if '.' not in path:
                return False
                
            extension = path.rsplit('.', 1)[1].lower()
            
            if file_type == 'image':
                return extension in FileUtils.ALLOWED_IMAGE_EXTENSIONS
            elif file_type == 'document':
                return extension in FileUtils.ALLOWED_DOCUMENT_EXTENSIONS
            else:
                return False
                
        except Exception:
            return False
    
    @staticmethod
    def get_file_type_from_url(url):
        try:
            parsed = urlparse(url)
            path = parsed.path
            if '.' in path:
                extension = path.rsplit('.', 1)[1].lower()
                if extension in FileUtils.ALLOWED_IMAGE_EXTENSIONS:
                    return 'image'
                elif extension in FileUtils.ALLOWED_DOCUMENT_EXTENSIONS:
                    return 'document'
            return 'unknown'
        except Exception:
            return 'unknown'