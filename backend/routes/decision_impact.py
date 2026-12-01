from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import Meeting, DecisionAnalysis

decision_bp = Blueprint('decision_impact', __name__)

@decision_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_decision_impact_stats():
    current_user_id = int(get_jwt_identity())
    selected_meeting_id = request.args.get('meeting_id', '').strip()
    meetings = Meeting.query.filter_by(user_id=current_user_id).all()
    meeting_ids = [m.id for m in meetings]

    if selected_meeting_id and selected_meeting_id != 'all':
        try:
            selected_meeting_id = int(selected_meeting_id)
        except ValueError:
            return jsonify({'error': 'Invalid meeting_id'}), 400
        if selected_meeting_id not in meeting_ids:
            return jsonify({'error': 'Meeting not found'}), 404
        meeting_ids = [selected_meeting_id]

    if not meeting_ids:
        return jsonify({
            'total_decisions': 0,
            'high_risk_count': 0,
            'medium_risk_count': 0,
            'low_risk_count': 0,
            'decisions': []
        }), 200

    decisions = DecisionAnalysis.query.filter(DecisionAnalysis.meeting_id.in_(meeting_ids)).order_by(DecisionAnalysis.id.desc()).all()
    dec_dicts = [d.to_dict() for d in decisions]

    high_risk = sum(1 for d in decisions if d.risk_level == 'High')
    medium_risk = sum(1 for d in decisions if d.risk_level == 'Medium')
    low_risk = sum(1 for d in decisions if d.risk_level == 'Low')

    return jsonify({
        'total_decisions': len(decisions),
        'high_risk_count': high_risk,
        'medium_risk_count': medium_risk,
        'low_risk_count': low_risk,
        'decisions': dec_dicts
    }), 200
