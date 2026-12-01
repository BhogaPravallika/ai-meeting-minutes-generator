import os
import json
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename

from config import Config
from database import (
    db, Meeting, Transcript, ActionItem, DecisionAnalysis, MissingInformation, MeetingHistory, Notification
)
from services.stt_service import transcribe_audio, get_audio_metadata, TranscriptionUnavailableError
from services.llm_service import analyze_meeting_transcript
from services.pdf_service import generate_meeting_pdf

meeting_bp = Blueprint('meeting', __name__)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_EXTENSIONS

@meeting_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_meeting():
    current_user_id = int(get_jwt_identity())
    
    transcript_text = ""
    saved_audio_filename = None
    audio_metadata = {}

    if 'audio' in request.files and request.files['audio'].filename != '':
        file = request.files['audio']
        if file and allowed_file(file.filename):
            filename = secure_filename(f"{datetime.now().strftime('%Y%m%d_%H%M%S')}_{file.filename}")
            filepath = os.path.join(Config.UPLOAD_FOLDER, filename)
            file.save(filepath)
            saved_audio_filename = filename
            audio_metadata = get_audio_metadata(filepath)
            
            # Step 1: STT
            try:
                transcript_text = transcribe_audio(filepath)
            except TranscriptionUnavailableError as exc:
                if os.path.exists(filepath):
                    os.remove(filepath)
                return jsonify({'error': str(exc)}), 503
        else:
            return jsonify({'error': 'Invalid file format. Supported: MP3, MPEG, WAV, M4A, AAC'}), 400
    elif 'transcript' in request.form and request.form['transcript'].strip():
        transcript_text = request.form['transcript'].strip()
    elif request.is_json and request.get_json().get('transcript'):
        transcript_text = request.get_json().get('transcript')
    else:
        # Fallback default test audio simulation
        sample_path = os.path.join(Config.UPLOAD_FOLDER, "sample_scrum_meeting.mp3")
        if not os.path.exists(sample_path):
            with open(sample_path, "wb") as f:
                f.write(b"AUDIO_DEMO_HEADER_DATA")
        saved_audio_filename = "sample_scrum_meeting.mp3"
        transcript_text = transcribe_audio(sample_path)

    # Step 2: LLM Analysis
    ai_results = analyze_meeting_transcript(transcript_text)

    title = ai_results.get("title", f"Meeting - {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    extracted_date = ai_results.get("date", "Not mentioned")
    extracted_duration = ai_results.get("duration", "Not mentioned")
    date = audio_metadata.get("date") if extracted_date == "Not mentioned" else extracted_date
    duration = audio_metadata.get("duration") if extracted_duration == "Not mentioned" else extracted_duration
    date = date or datetime.now().strftime('%Y-%m-%d')
    duration = duration or "Not mentioned"
    participants = json.dumps(ai_results.get("participants", ["Rahul", "Anita", "Project Manager"]))
    agenda = ai_results.get("agenda", "General Technical Sync")
    summary = ai_results.get("summary", "Executive summary of discussed items.")
    discussion_points = json.dumps(ai_results.get("key_discussion_points", []))
    decisions = json.dumps(ai_results.get("decisions_taken", []))
    risks = ai_results.get("risks", "None identified")
    next_meeting = ai_results.get("next_meeting", "TBD")

    # Step 3: Save Meeting Record
    new_meeting = Meeting(
        user_id=current_user_id,
        title=title,
        date=date,
        duration=duration,
        participants=participants,
        agenda=agenda,
        summary=summary,
        key_discussion_points=discussion_points,
        decisions_taken=decisions,
        risks=risks,
        next_meeting=next_meeting,
        audio_filename=saved_audio_filename
    )
    db.session.add(new_meeting)
    db.session.flush() # Populate new_meeting.id

    # Save Transcript
    new_transcript = Transcript(
        meeting_id=new_meeting.id,
        full_text=transcript_text
    )
    db.session.add(new_transcript)

    # Save Action Items
    for item in ai_results.get("action_items", []):
        act = ActionItem(
            meeting_id=new_meeting.id,
            task_name=item.get("task_name", "Untitled Task"),
            responsible_person=item.get("responsible_person", "Unassigned"),
            deadline=item.get("deadline", "Missing"),
            priority=item.get("priority", "Medium"),
            status=item.get("status", "Pending")
        )
        db.session.add(act)

    # Save Decision Analysis
    for da in ai_results.get("decision_impact", []):
        dec_obj = DecisionAnalysis(
            meeting_id=new_meeting.id,
            decision=da.get("decision", ""),
            impact=da.get("impact", ""),
            risk_level=da.get("risk_level", "Medium"),
            affected_modules=da.get("affected_modules", "Core System"),
            recommendation=da.get("recommendation", "")
        )
        db.session.add(dec_obj)

    # Save Missing Information Report
    mi_data = ai_results.get("missing_information", {})
    mi_obj = MissingInformation(
        meeting_id=new_meeting.id,
        completeness_score=mi_data.get("completeness_score", 85),
        missing_owners=json.dumps(mi_data.get("missing_owners", [])),
        missing_deadlines=json.dumps(mi_data.get("missing_deadlines", [])),
        missing_priorities=json.dumps(mi_data.get("missing_priorities", [])),
        unresolved_discussions=json.dumps(mi_data.get("unresolved_discussions", [])),
        suggestions=json.dumps(mi_data.get("suggestions", []))
    )
    db.session.add(mi_obj)

    # Save History Log
    history = MeetingHistory(
        meeting_id=new_meeting.id,
        action_type="Meeting Created",
        details=f"Audio processed and AI minutes generated for '{title}'."
    )
    db.session.add(history)
    db.session.add(Notification(
        user_id=current_user_id,
        title="Meeting minutes generated",
        message=f"{title} has been processed and its minutes are ready.",
        link=f"/minutes?id={new_meeting.id}"
    ))
    db.session.commit()

    # Step 4: Generate ReportLab PDF
    pdf_filename = f"Meeting_Report_{new_meeting.id}.pdf"
    pdf_path = os.path.join(Config.PDF_FOLDER, pdf_filename)
    try:
        generate_meeting_pdf(new_meeting, pdf_path)
        new_meeting.pdf_filename = pdf_filename
        db.session.commit()
    except Exception as e:
        print(f"[PDF Error]: {e}")

    return jsonify({
        'message': 'Meeting processed successfully',
        'meeting': new_meeting.to_dict()
    }), 201

@meeting_bp.route('', methods=['GET'])
@jwt_required()
def get_meetings():
    current_user_id = int(get_jwt_identity())
    search = request.args.get('search', '').strip().lower()
    
    query = Meeting.query.filter_by(user_id=current_user_id)
    meetings = query.order_by(Meeting.created_at.desc()).all()
    
    results = []
    for m in meetings:
        m_dict = m.to_dict()
        if search:
            if search in m.title.lower() or search in m.summary.lower() or search in m.agenda.lower():
                results.append(m_dict)
        else:
            results.append(m_dict)
            
    return jsonify({'meetings': results}), 200

@meeting_bp.route('/<int:meeting_id>', methods=['GET'])
@jwt_required()
def get_meeting_detail(meeting_id):
    current_user_id = int(get_jwt_identity())
    meeting = Meeting.query.filter_by(id=meeting_id, user_id=current_user_id).first()
    if not meeting:
        return jsonify({'error': 'Meeting not found'}), 404
        
    m_dict = meeting.to_dict()
    m_dict['transcript'] = meeting.transcript.to_dict() if meeting.transcript else {'full_text': ''}
    m_dict['action_items'] = [item.to_dict() for item in meeting.action_items]
    m_dict['decisions_analysis'] = [da.to_dict() for da in meeting.decisions_analysis]
    m_dict['missing_info'] = meeting.missing_info.to_dict() if meeting.missing_info else {}
    m_dict['history_logs'] = [h.to_dict() for h in meeting.history_logs]
    
    return jsonify({'meeting': m_dict}), 200

@meeting_bp.route('/<int:meeting_id>', methods=['DELETE'])
@jwt_required()
def delete_meeting(meeting_id):
    current_user_id = int(get_jwt_identity())
    meeting = Meeting.query.filter_by(id=meeting_id, user_id=current_user_id).first()
    if not meeting:
        return jsonify({'error': 'Meeting not found'}), 404

    db.session.delete(meeting)
    db.session.commit()
    return jsonify({'message': 'Meeting deleted successfully'}), 200
