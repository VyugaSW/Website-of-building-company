from flask import Flask, request
from flask_cors import CORS
from .config.config import config
from .extensions import db, migrate, mail, jwt
import os

def create_app(config_name=None):
    if config_name is None:
        config_name = 'default'
    
    app = Flask(__name__, static_folder='static')
    app.config.from_object(config[config_name])
    
    # Middleware 
    @app.before_request
    def log_request_info():
        if request.path.startswith('/api/'):
            print(f"?? {request.method} {request.path}")
            print(f"   Headers: {dict(request.headers)}")
            if request.method in ['POST', 'PUT']:
                print(f"   Body: {request.get_data()}")
    db.init_app(app)
    migrate.init_app(app, db)
    mail.init_app(app)
    jwt.init_app(app)
    
    # CORS 
    CORS(app, resources={
        r"/api/*": {
            "origins": ["http://localhost:3000", "http://127.0.0.1:3000"],
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization", "Access-Control-Allow-Headers"]
        }
    })
    
    # 
    from .routes.auth import auth_bp
    from .routes.admin import admin_bp
    from .routes.contact import contact_bp
    from .routes.news import news_bp
    from .routes.about import about_bp
    from .routes.projects import projects_bp
    from .routes.services import services_bp
    from .routes.settings import settings_bp
    from .routes.clients import clients_bp
    from .routes.investors import investors_bp
    from .routes.partners import partners_bp
    from .routes.uploads import uploads_bp
    from .routes.admin_users import admin_users_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(contact_bp, url_prefix='/api')
    app.register_blueprint(news_bp, url_prefix='/api')
    app.register_blueprint(about_bp, url_prefix='/api')
    app.register_blueprint(projects_bp, url_prefix='/api')
    app.register_blueprint(services_bp, url_prefix='/api')
    app.register_blueprint(settings_bp, url_prefix='/api')
    app.register_blueprint(clients_bp, url_prefix='/api')
    app.register_blueprint(investors_bp, url_prefix='/api')
    app.register_blueprint(partners_bp, url_prefix='/api')
    app.register_blueprint(uploads_bp, url_prefix='/api')
    app.register_blueprint(admin_users_bp, url_prefix='/api')

    config[config_name].init_app(app)


    from werkzeug.middleware.shared_data import SharedDataMiddleware
    app.wsgi_app = SharedDataMiddleware(app.wsgi_app, {
        '/static': os.path.join(os.path.dirname(__file__), 'static')
    })
    
    from .commands import create_super_admin
    app.cli.add_command(create_super_admin)

    return app