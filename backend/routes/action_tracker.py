from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db, Meeting, ActionItem, MeetingHistory, Notification

action_bp = Blueprint('action', __name__)

@action_bp.route('', methods=['GET'])
@jwt_required()
def get_action_items():
    current_user_id = int(get_jwt_identity())
    status_filter = request.args.get('status', '').strip()
    
    meetings = Meeting.query.filter_by(user_id=current_user_id).all()
    meeting_ids = [m.id for m in meetings]

    if not meeting_ids:
        return jsonify({'action_items': [], 'stats': {'total': 0, 'pending': 0, 'in_progress': 0, 'completed': 0, 'overdue': 0}}), 200

    query = ActionItem.query.filter(ActionItem.meeting_id.in_(meeting_ids))
    if status_filter:
        query = query.filter_by(status=status_filter)
        
    items = query.order_by(ActionItem.id.desc()).all()
    item_dicts = [item.to_dict() for item in items]

    # Calculate statistics across all user action items
    all_items = ActionItem.query.filter(ActionItem.meeting_id.in_(meeting_ids)).all()
    stats = {
        'total': len(all_items),
        'pending': sum(1 for i in all_items if i.status == 'Pending'),
        'in_progress': sum(1 for i in all_items if i.status == 'In Progress'),
        'completed': sum(1 for i in all_items if i.status == 'Completed'),
        'overdue': sum(1 for i in all_items if i.status == 'Overdue')
    }

    return jsonify({'action_items': item_dicts, 'stats': stats}), 200

@action_bp.route('/<int:item_id>/status', methods=['PUT'])
@jwt_required()
def update_action_status(item_id):
    current_user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    new_status = data.get('status', '').strip()

    if new_status not in ['Pending', 'In Progress', 'Completed', 'Overdue']:
        return jsonify({'error': 'Invalid status. Must be Pending, In Progress, Completed, or Overdue'}), 400

    action_item = ActionItem.query.get(item_id)
    if not action_item or action_item.meeting.user_id != current_user_id:
        return jsonify({'error': 'Task not found'}), 404

    old_status = action_item.status
    action_item.status = new_status

    # Add history log
    log = MeetingHistory(
        meeting_id=action_item.meeting_id,
        action_type="Task Status Updated",
        details=f"Task '{action_item.task_name}' status changed from {old_status} to {new_status}."
    )
    db.session.add(log)
    if new_status == 'Completed' and old_status != 'Completed':
        db.session.add(Notification(
            user_id=current_user_id,
            title="Task completed",
            message=f"{action_item.task_name} has been marked as completed.",
            link="/actions"
        ))
    db.session.commit()

    return jsonify({'message': 'Task status updated', 'action_item': action_item.to_dict()}), 200
