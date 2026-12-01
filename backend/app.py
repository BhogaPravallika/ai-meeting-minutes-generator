import os
import json
from datetime import datetime
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from werkzeug.security import generate_password_hash

from config import Config
from database import db, User, Meeting, Transcript, ActionItem, DecisionAnalysis, MissingInformation, MeetingHistory, Notification
from services.pdf_service import generate_meeting_pdf

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    CORS(app, resources={r"/api/*": {"origins": "*"}})
    JWTManager(app)
    db.init_app(app)

    # Register Blueprints
    from routes.auth import auth_bp
    from routes.meeting import meeting_bp
    from routes.action_tracker import action_bp
    from routes.validation import validation_bp
    from routes.decision_impact import decision_bp
    from routes.chat import chat_bp
    from routes.pdf import pdf_bp
    from routes.notification import notification_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(meeting_bp, url_prefix='/api/meetings')
    app.register_blueprint(action_bp, url_prefix='/api/actions')
    app.register_blueprint(validation_bp, url_prefix='/api/validation')
    app.register_blueprint(decision_bp, url_prefix='/api/decision-impact')
    app.register_blueprint(chat_bp, url_prefix='/api/chat')
    app.register_blueprint(pdf_bp, url_prefix='/api/pdf')
    app.register_blueprint(notification_bp, url_prefix='/api/notifications')

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return jsonify({
            'status': 'online',
            'application': 'AI Meeting Minutes Generator',
            'version': '1.0.0 (Production Release)',
            'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }), 200

    # Auto Seed Default Demo User & Meetings on Database Creation
    with app.app_context():
        db.create_all()
        _seed_demo_data()

    return app

def _seed_demo_data():
    if User.query.first() is not None:
        return

    print("[Database Seed] Creating demo user & sample meetings...")
    demo_user = User(
        username="admin",
        email="admin@corporate.com",
        password_hash=generate_password_hash("admin123")
    )
    db.session.add(demo_user)
    db.session.commit()

    # Meeting 1: Sprint Planning & System Architecture
    m1 = Meeting(
        user_id=demo_user.id,
        title="Sprint Planning & Technical Review",
        date="2026-08-04",
        duration="45 Mins",
        participants=json.dumps(["Rahul (Backend)", "Anita (Frontend)", "Priya (QA)", "Vikram (AI lead)"]),
        agenda="Review sprint milestones, backend API schema release, database migration timeline, and frontend integration.",
        summary="The team evaluated sprint progress. Backend authentication and database models are complete. A decision was made to delay database migration by 1 week to complete performance benchmarks, requiring mock APIs for the frontend.",
        key_discussion_points=json.dumps([
            "JWT Authentication and SQLite database models finalized.",
            "Database migration script performance tuning required.",
            "QA regression test environment deployment schedule."
        ]),
        decisions_taken=json.dumps([
            "Approved 1-week backend database optimization window.",
            "Adopted Google Gemini API & Sentence Transformers RAG pipeline.",
            "Authorized Anita to build mock endpoints so UI testing is not blocked."
        ]),
        risks="Integration testing schedule compressed; high risk if database schema changes after Aug 12.",
        next_meeting="2026-08-15",
        audio_filename="sample_scrum_meeting.mp3",
        pdf_filename="Meeting_Report_1.pdf"
    )
    db.session.add(m1)
    db.session.flush()

    t1 = Transcript(
        meeting_id=m1.id,
        full_text=(
            "Speaker 1 (PM): Welcome team to our Sprint Planning & Technical Review meeting for the AI Platform project. "
            "Our primary agenda today covers the Backend API release, Database migration to SQLite/PostgreSQL, and Frontend UI integration.\n"
            "Speaker 2 (Rahul): On the backend side, we have finished JWT authentication and meeting minutes generation service. "
            "However, the database migration script is running behind by 1 week due to schema updates. I need until August 12th to complete it.\n"
            "Speaker 3 (Anita): Frontend mockups are ready, but we are waiting for the final backend REST endpoints. "
            "If database migration is delayed, integration testing will be pushed back by 5 days, risking our release target.\n"
            "Speaker 4 (Priya): QA team needs the staging environment ready by August 18th to start end-to-end regression tests.\n"
            "Speaker 1 (PM): Okay, decision taken: Rahul will prioritize API stability by August 12th. Anita will build mock services so UI testing is not blocked."
        )
    )
    db.session.add(t1)

    act1 = ActionItem(meeting_id=m1.id, task_name="Backend REST APIs & Database Optimization", responsible_person="Rahul", deadline="2026-08-12", priority="High", status="In Progress")
    act2 = ActionItem(meeting_id=m1.id, task_name="Frontend Action Tracker & Decision Impact UI", responsible_person="Anita", deadline="2026-08-10", priority="High", status="Completed")
    act3 = ActionItem(meeting_id=m1.id, task_name="AI RAG Chatbot Engine Integration", responsible_person="Vikram", deadline="2026-08-12", priority="High", status="Pending")
    act4 = ActionItem(meeting_id=m1.id, task_name="Regression Test Suite & Staging Validation", responsible_person="Priya", deadline="Missing", priority="Medium", status="Pending")
    db.session.add_all([act1, act2, act3, act4])

    da1 = DecisionAnalysis(
        meeting_id=m1.id,
        decision="Backend delayed by one week for optimization",
        impact="Pushes QA regression testing schedule back by 4 days, creating potential integration risk.",
        risk_level="High",
        affected_modules="Backend API, Integration Testing, Staging Deploy",
        recommendation="Use mock API services for UI team to work independently while backend stabilizes."
    )
    db.session.add(da1)

    mi1 = MissingInformation(
        meeting_id=m1.id,
        completeness_score=78,
        missing_owners=json.dumps(["Cloud Storage Budget Approval Task"]),
        missing_deadlines=json.dumps(["Regression Test Suite & Staging Validation (Priya)"]),
        missing_priorities=json.dumps(["PDF Layout Formatting Review"]),
        unresolved_discussions=json.dumps(["Production deployment hosting budget & server specs"]),
        suggestions=json.dumps([
            "Assign explicit completion deadline for Priya's QA Regression task.",
            "Confirm cloud hosting vendor and budget before next sprint.",
            "Ensure every decision has a designated owner to track execution."
        ])
    )
    db.session.add(mi1)

    db.session.commit()

    # Generate initial PDF for sample meeting
    pdf_path = os.path.join(Config.PDF_FOLDER, "Meeting_Report_1.pdf")
    try:
        generate_meeting_pdf(m1, pdf_path)
    except Exception as e:
        print(f"[Seed PDF Error]: {e}")

if __name__ == '__main__':
    app = create_app()
    app.run(host='0.0.0.0', port=5000, debug=True)
