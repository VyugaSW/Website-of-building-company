from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from ..extensions import db
from ..models.user import User
from ..models.contact import ContactRequest
from ..models.setting import Setting
from ..models.activity_log import ActivityLog

admin_bp = Blueprint('admin', __name__)

# Contact requests
@admin_bp.route('/contact-requests', methods=['GET'])
@jwt_required()
def get_contact_requests():
    try:
        requests = ContactRequest.query.order_by(ContactRequest.created_at.desc()).all()
        return jsonify([{
            'id': req.id,
            'name': req.name,
            'email': req.email,
            'phone': req.phone,
            'subject': req.subject,
            'message': req.message,
            'status': req.status,
            'ip_address': req.ip_address,
            'user_agent': req.user_agent,
            'created_at': req.created_at.isoformat() if req.created_at else None,
            'updated_at': req.updated_at.isoformat() if req.updated_at else None
        } for req in requests])
    except Exception as e:
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@admin_bp.route('/contact-requests/<int:request_id>', methods=['DELETE'])
@jwt_required()
def delete_contact_request(request_id):
    try:
        user_id = get_jwt_identity()
        contact_request = ContactRequest.query.get_or_404(request_id)
        
        request_info = f"{contact_request.name} ({contact_request.email})"
        
        db.session.delete(contact_request)
        db.session.commit()
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Deleted contact request from {request_info}',
            user_id=user_id
        )
        db.session.add(activity)
        db.session.commit()
        
        return jsonify({'message': 'Contact request deleted successfully'})
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@admin_bp.route('/activity-log', methods=['GET'])
@jwt_required()
def get_activity_log():
    try:
        activities = ActivityLog.query.order_by(ActivityLog.created_at.desc()).limit(50).all()
        return jsonify([activity.to_dict() for activity in activities])
    except Exception as e:
        return jsonify({'message': 'Server error', 'error': str(e)}), 500


@admin_bp.route('/contact-requests/<int:request_id>/status', methods=['PUT'])
@jwt_required()
def update_contact_request_status(request_id):
    try:
        user_id = get_jwt_identity()
        data = request.get_json()
        new_status = data.get('status')
        
        if new_status not in ['new', 'read', 'replied']:
            return jsonify({'message': 'Invalid status'}), 400
        
        contact_request = ContactRequest.query.get_or_404(request_id)
        old_status = contact_request.status
        contact_request.status = new_status
        
        db.session.commit()
        
        activity = ActivityLog(
            action='UPDATE',
            description=f'Updated contact request from {contact_request.name}: {old_status} ? {new_status}',
            user_id=user_id
        )
        db.session.add(activity)
        db.session.commit()
        
        return jsonify(contact_request.to_dict())
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@admin_bp.route('/activity-log/clear', methods=['DELETE'])
@jwt_required()
def clear_activity_log():
    try:
        user_id = get_jwt_identity()
        
        deleted_count = ActivityLog.query.delete()
        db.session.commit()
        
        activity = ActivityLog(
            action='DELETE',
            description=f'Cleared activity log ({deleted_count} entries removed)',
            user_id=user_id
        )
        db.session.add(activity)
        db.session.commit()
        
        return jsonify({
            'message': f'Activity log cleared successfully',
            'deleted_count': deleted_count
        })
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500