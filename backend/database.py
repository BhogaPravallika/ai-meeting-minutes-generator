from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import json

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    meetings = db.relationship('Meeting', backref='owner', lazy=True, cascade="all, delete-orphan")
    notifications = db.relationship('Notification', backref='user', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S')
        }

class Meeting(db.Model):
    __tablename__ = 'meetings'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    date = db.Column(db.String(50), nullable=False)
    duration = db.Column(db.String(50), nullable=False)
    participants = db.Column(db.Text, nullable=False) # JSON or comma separated string
    agenda = db.Column(db.Text, nullable=False)
    summary = db.Column(db.Text, nullable=False)
    key_discussion_points = db.Column(db.Text, nullable=True) # JSON array string
    decisions_taken = db.Column(db.Text, nullable=True) # JSON array string
    risks = db.Column(db.Text, nullable=True)
    next_meeting = db.Column(db.String(100), nullable=True)
    audio_filename = db.Column(db.String(255), nullable=True)
    pdf_filename = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    transcript = db.relationship('Transcript', backref='meeting', uselist=False, cascade="all, delete-orphan")
    action_items = db.relationship('ActionItem', backref='meeting', lazy=True, cascade="all, delete-orphan")
    decisions_analysis = db.relationship('DecisionAnalysis', backref='meeting', lazy=True, cascade="all, delete-orphan")
    missing_info = db.relationship('MissingInformation', backref='meeting', uselist=False, cascade="all, delete-orphan")
    history_logs = db.relationship('MeetingHistory', backref='meeting', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'title': self.title,
            'date': self.date,
            'duration': self.duration,
            'participants': json.loads(self.participants) if self.participants and self.participants.startswith('[') else self.participants,
            'agenda': self.agenda,
            'summary': self.summary,
            'key_discussion_points': json.loads(self.key_discussion_points) if self.key_discussion_points and self.key_discussion_points.startswith('[') else [],
            'decisions_taken': json.loads(self.decisions_taken) if self.decisions_taken and self.decisions_taken.startswith('[') else [],
            'risks': self.risks,
            'next_meeting': self.next_meeting,
            'audio_filename': self.audio_filename,
            'pdf_filename': self.pdf_filename,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S'),
            'action_items_count': len(self.action_items),
            'validation_score': self.missing_info.completeness_score if self.missing_info else 100
        }

class Transcript(db.Model):
    __tablename__ = 'transcripts'
    id = db.Column(db.Integer, primary_key=True)
    meeting_id = db.Column(db.Integer, db.ForeignKey('meetings.id'), nullable=False)
    full_text = db.Column(db.Text, nullable=False)
    segment_data = db.Column(db.Text, nullable=True) # JSON format timestamps/speakers

    def to_dict(self):
        return {
            'id': self.id,
            'meeting_id': self.meeting_id,
            'full_text': self.full_text,
            'segment_data': json.loads(self.segment_data) if self.segment_data else []
        }

class ActionItem(db.Model):
    __tablename__ = 'action_items'
    id = db.Column(db.Integer, primary_key=True)
    meeting_id = db.Column(db.Integer, db.ForeignKey('meetings.id'), nullable=False)
    task_name = db.Column(db.String(255), nullable=False)
    responsible_person = db.Column(db.String(100), nullable=False)
    deadline = db.Column(db.String(50), nullable=False)
    priority = db.Column(db.String(20), default='Medium') # High, Medium, Low
    status = db.Column(db.String(30), default='Pending') # Pending, In Progress, Completed, Overdue
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'meeting_id': self.meeting_id,
            'task_name': self.task_name,
            'responsible_person': self.responsible_person,
            'deadline': self.deadline,
            'priority': self.priority,
            'status': self.status,
            'meeting_title': self.meeting.title if self.meeting else ''
        }

class DecisionAnalysis(db.Model):
    __tablename__ = 'decision_analysis'
    id = db.Column(db.Integer, primary_key=True)
    meeting_id = db.Column(db.Integer, db.ForeignKey('meetings.id'), nullable=False)
    decision = db.Column(db.Text, nullable=False)
    impact = db.Column(db.Text, nullable=False)
    risk_level = db.Column(db.String(20), nullable=False) # Low, Medium, High
    affected_modules = db.Column(db.String(255), nullable=False)
    recommendation = db.Column(db.Text, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'meeting_id': self.meeting_id,
            'decision': self.decision,
            'impact': self.impact,
            'risk_level': self.risk_level,
            'affected_modules': self.affected_modules,
            'recommendation': self.recommendation,
            'meeting_title': self.meeting.title if self.meeting else ''
        }

class MissingInformation(db.Model):
    __tablename__ = 'missing_information'
    id = db.Column(db.Integer, primary_key=True)
    meeting_id = db.Column(db.Integer, db.ForeignKey('meetings.id'), nullable=False)
    completeness_score = db.Column(db.Integer, default=85) # 0-100
    missing_owners = db.Column(db.Text, nullable=True) # JSON list
    missing_deadlines = db.Column(db.Text, nullable=True) # JSON list
    missing_priorities = db.Column(db.Text, nullable=True) # JSON list
    unresolved_discussions = db.Column(db.Text, nullable=True) # JSON list
    suggestions = db.Column(db.Text, nullable=True) # JSON list

    def to_dict(self):
        return {
            'id': self.id,
            'meeting_id': self.meeting_id,
            'completeness_score': self.completeness_score,
            'missing_owners': json.loads(self.missing_owners) if self.missing_owners else [],
            'missing_deadlines': json.loads(self.missing_deadlines) if self.missing_deadlines else [],
            'missing_priorities': json.loads(self.missing_priorities) if self.missing_priorities else [],
            'unresolved_discussions': json.loads(self.unresolved_discussions) if self.unresolved_discussions else [],
            'suggestions': json.loads(self.suggestions) if self.suggestions else []
        }

class MeetingHistory(db.Model):
    __tablename__ = 'meeting_history'
    id = db.Column(db.Integer, primary_key=True)
    meeting_id = db.Column(db.Integer, db.ForeignKey('meetings.id'), nullable=False)
    action_type = db.Column(db.String(80), nullable=False) # e.g. "Meeting Created", "Status Updated", "PDF Exported"
    details = db.Column(db.Text, nullable=True)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'meeting_id': self.meeting_id,
            'action_type': self.action_type,
            'details': self.details,
            'timestamp': self.timestamp.strftime('%Y-%m-%d %H:%M:%S')
        }


class Notification(db.Model):
    __tablename__ = 'notifications'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    title = db.Column(db.String(160), nullable=False)
    message = db.Column(db.Text, nullable=False)
    link = db.Column(db.String(255), nullable=True)
    is_read = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'message': self.message,
            'link': self.link or '/dashboard',
            'is_read': self.is_read,
            'created_at': self.created_at.strftime('%Y-%m-%d %H:%M:%S'),
        }
