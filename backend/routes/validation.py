from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import Meeting, MissingInformation

validation_bp = Blueprint('validation', __name__)

@validation_bp.route('/stats', methods=['GET'])
@jwt_required()
def get_validation_stats():
    current_user_id = int(get_jwt_identity())
    meetings = Meeting.query.filter_by(user_id=current_user_id).all()
    
    if not meetings:
        return jsonify({
            'average_score': 0,
            'total_alerts': 0,
            'missing_owners_count': 0,
            'missing_deadlines_count': 0,
            'reports': []
        }), 200

    reports = []
    total_score = 0
    missing_owners = 0
    missing_deadlines = 0

    for m in meetings:
        if m.missing_info:
            mi_dict = m.missing_info.to_dict()
            mi_dict['meeting_title'] = m.title
            mi_dict['meeting_date'] = m.date
            reports.append(mi_dict)
            
            total_score += mi_dict['completeness_score']
            missing_owners += len(mi_dict['missing_owners'])
            missing_deadlines += len(mi_dict['missing_deadlines'])

    avg_score = round(total_score / len(reports)) if reports else 100

    return jsonify({
        'average_score': avg_score,
        'total_alerts': missing_owners + missing_deadlines,
        'missing_owners_count': missing_owners,
        'missing_deadlines_count': missing_deadlines,
        'reports': reports
    }), 200
