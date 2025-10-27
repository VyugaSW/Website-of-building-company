import json
from datetime import datetime, date
from flask import jsonify

class JSONEncoder(json.JSONEncoder):
    
    def default(self, obj):
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        return super().default(obj)

class ResponseHelper:
    
    @staticmethod
    def success(data=None, message="Success", status_code=200):
        response = {
            'success': True,
            'message': message,
            'data': data,
            'timestamp': datetime.utcnow().isoformat()
        }
        return jsonify(response), status_code

    @staticmethod
    def error(message="Error", status_code=400, details=None):
        response = {
            'success': False,
            'message': message,
            'details': details,
            'timestamp': datetime.utcnow().isoformat()
        }
        return jsonify(response), status_code

    @staticmethod
    def paginated_data(data, page, per_page, total):
        return {
            'items': data,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            }
        }

class ValidationHelper:
    
    @staticmethod
    def validate_email(email):
        import re
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return re.match(pattern, email) is not None

    @staticmethod
    def validate_phone(phone):
        import re
        pattern = r'^(\+7|8)[\s\-]?\(?[0-9]{3}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$'
        return re.match(pattern, phone) is not None

    @staticmethod
    def sanitize_html(text):
        import re
        clean = re.sub(r'<(script|style|iframe)[^>]*>.*?</\1>', '', text, flags=re.DOTALL | re.IGNORECASE)
        return clean