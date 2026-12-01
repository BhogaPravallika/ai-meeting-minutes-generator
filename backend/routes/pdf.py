import os
from flask import Blueprint, send_from_directory, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from config import Config
from database import db, Meeting
from services.pdf_service import generate_meeting_pdf

pdf_bp = Blueprint('pdf', __name__)

@pdf_bp.route('/download/<int:meeting_id>', methods=['GET'])
@jwt_required()
def download_pdf(meeting_id):
    current_user_id = int(get_jwt_identity())
    meeting = Meeting.query.filter_by(id=meeting_id, user_id=current_user_id).first()
    
    if not meeting:
        return jsonify({'error': 'Meeting not found'}), 404

    pdf_filename = f"Meeting_Report_{meeting.id}.pdf"
    pdf_path = os.path.join(Config.PDF_FOLDER, pdf_filename)

    # Always generate from the selected database record so an older artifact
    # cannot be returned after a meeting is updated or recreated.
    try:
        generate_meeting_pdf(meeting, pdf_path)
        meeting.pdf_filename = pdf_filename
        db.session.commit()
    except Exception as exc:
        current_app.logger.exception("Failed to generate PDF for meeting %s", meeting_id)
        return jsonify({'error': f'Unable to generate meeting PDF: {exc}'}), 500

    return send_from_directory(Config.PDF_FOLDER, pdf_filename, as_attachment=True)
