from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.rag_service import query_rag_chat

chat_bp = Blueprint('chat', __name__)

@chat_bp.route('', methods=['POST'])
@jwt_required()
def handle_chat():
    current_user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    query = data.get('query', '').strip()
    meeting_id = data.get('meeting_id')

    if not query:
        return jsonify({'error': 'Query string cannot be empty'}), 400

    if meeting_id is not None:
        try:
            meeting_id = int(meeting_id)
        except (TypeError, ValueError):
            return jsonify({'error': 'Meeting ID must be valid'}), 400

    result = query_rag_chat(query, current_user_id, meeting_id)
    return jsonify(result), 200
