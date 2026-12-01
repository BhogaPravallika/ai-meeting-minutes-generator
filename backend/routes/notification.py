from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from database import db, Notification

notification_bp = Blueprint('notification', __name__)


@notification_bp.route('', methods=['GET'])
@jwt_required()
def get_notifications():
    user_id = int(get_jwt_identity())
    notifications = Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).limit(20).all()
    return jsonify({'notifications': [notification.to_dict() for notification in notifications]}), 200


@notification_bp.route('/<int:notification_id>/read', methods=['PUT'])
@jwt_required()
def mark_notification_read(notification_id):
    notification = Notification.query.filter_by(id=notification_id, user_id=int(get_jwt_identity())).first()
    if not notification:
        return jsonify({'error': 'Notification not found'}), 404
    notification.is_read = True
    db.session.commit()
    return jsonify({'notification': notification.to_dict()}), 200


@notification_bp.route('/read-all', methods=['PUT'])
@jwt_required()
def mark_all_notifications_read():
    Notification.query.filter_by(user_id=int(get_jwt_identity()), is_read=False).update({'is_read': True})
    db.session.commit()
    return jsonify({'message': 'All notifications marked as read'}), 200
