from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity, decode_token
from flask_jwt_extended.exceptions import NoAuthorizationError, InvalidHeaderError, WrongTokenError, RevokedTokenError, FreshTokenRequired
from ..extensions import db
from ..models.user import User
from ..models.activity_log import ActivityLog
from datetime import datetime

auth_bp = Blueprint('auth', __name__)

@auth_bp.errorhandler(NoAuthorizationError)
def handle_auth_error(e):
    return jsonify({'message': 'Missing authorization header'}), 401

@auth_bp.errorhandler(InvalidHeaderError)
def handle_invalid_header_error(e):
    return jsonify({'message': 'Invalid authorization header'}), 422

@auth_bp.errorhandler(WrongTokenError)
def handle_wrong_token_error(e):
    return jsonify({'message': 'Wrong token type'}), 422

@auth_bp.errorhandler(RevokedTokenError)
def handle_revoked_token_error(e):
    return jsonify({'message': 'Token has been revoked'}), 401

@auth_bp.errorhandler(FreshTokenRequired)
def handle_fresh_token_required_error(e):
    return jsonify({'message': 'Fresh token required'}), 401

@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        if not data:
            return jsonify({'message': 'No JSON data provided'}), 400
            
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            return jsonify({'message': 'Username and password are required'}), 400
        
        user = User.query.filter_by(username=username, is_active=True).first()
        
        if user and user.check_password(password):
            access_token = create_access_token(identity=str(user.id))
            print(f"Login successful for user: {username}")
            print(f"Token created for user_id: {user.id} (as string: '{user.id}')")
            print(f"Token: {access_token}")
            
            activity = ActivityLog(
                action='LOGIN',
                description=f'User {username} logged in successfully',
                user_id=user.id
            )
            db.session.add(activity)
            db.session.commit()
            
            try:
                decoded = decode_token(access_token)
                print(f"Decoded token subject: {decoded['sub']} (type: {type(decoded['sub']).__name__})")
            except Exception as e:
                print(f"Token decode error: {e}")
            
            return jsonify({
                'access_token': access_token,
                'user': user.to_dict()
            }), 200
        
        print(f"Login failed for user: {username}")
        
        failed_user = User.query.filter_by(username=username).first()
        if failed_user:
            activity = ActivityLog(
                action='LOGIN_FAILED',
                description=f'Failed login attempt for user {username}',
                user_id=failed_user.id
            )
        else:
            activity = ActivityLog(
                action='LOGIN_FAILED',
                description=f'Failed login attempt for non-existent user {username}',
                user_id=None
            )
        db.session.add(activity)
        db.session.commit()
        
        return jsonify({'message': 'Invalid username or password'}), 401
        
    except Exception as e:
        print(f"Login error: {str(e)}")
        
        activity = ActivityLog(
            action='LOGIN_ERROR',
            description=f'Server error during login: {str(e)}',
            user_id=None
        )
        db.session.add(activity)
        db.session.commit()
        
        return jsonify({'message': 'Server error', 'error': str(e)}), 500


@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        
        if user:
            activity = ActivityLog(
                action='LOGOUT',
                description=f'User {user.username} logged out',
                user_id=user.id
            )
            db.session.add(activity)
            db.session.commit()
            
            print(f"Logout successful for user: {user.username}")
        
        return jsonify({'message': 'Logout successful'}), 200
        
    except Exception as e:
        print(f"Logout error: {str(e)}")
        return jsonify({'message': 'Logout error', 'error': str(e)}), 500


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    try:
        print(f"Headers received: {dict(request.headers)}")
        print(f"Authorization header: {request.headers.get('Authorization')}")
        
        user_id = get_jwt_identity()
        print(f"JWT Identity: {user_id} (type: {type(user_id).__name__})")
        
        user = User.query.get(int(user_id))
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        return jsonify(user.to_dict())
        
    except ValueError as e:
        print(f"Error converting user_id to int: {e}")
        return jsonify({'message': 'Invalid user ID format'}), 422
    except Exception as e:
        print(f"JWT Error in /me: {str(e)}")
        print(f"Error type: {type(e).__name__}")
        return jsonify({'message': 'JWT validation failed', 'error': str(e)}), 422


@auth_bp.route('/test', methods=['GET'])
def test_auth():
    user = User.query.first()
    if user:
        return jsonify({
            'message': 'Test endpoint works',
            'user': user.to_dict()
        })
    return jsonify({'message': 'No users found'}), 404


@auth_bp.route('/test-jwt', methods=['GET'])
@jwt_required()
def test_jwt():
    user_id = get_jwt_identity()
    print(f"Test JWT Identity: {user_id} (type: {type(user_id).__name__})")
    
    user = User.query.get(int(user_id))
    
    activity = ActivityLog(
        action='TEST_ACCESS',
        description=f'User {user.username} accessed test JWT endpoint',
        user_id=user.id
    )
    db.session.add(activity)
    db.session.commit()
    
    return jsonify({
        'message': 'JWT endpoint works',
        'user': user.to_dict(),
        'jwt_identity': user_id
    })