import os
from datetime import timedelta
from dotenv import load_dotenv

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(BASE_DIR, '.env'))

class Config:
    BASE_DIR = BASE_DIR
    SECRET_KEY = os.environ.get('SECRET_KEY', 'ai-meeting-secret-key-2026-btech')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'jwt-super-secret-key-meeting-app')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    
    # Database Configuration
    DATABASE_URL = os.environ.get('DATABASE_URL')

    if DATABASE_URL:
        if DATABASE_URL.startswith('postgres://'):
            DATABASE_URL = DATABASE_URL.replace(
                'postgres://', 'postgresql://', 1
            )

        if DATABASE_URL.startswith('postgresql://'):
            DATABASE_URL = DATABASE_URL.replace(
                'postgresql://', 'postgresql+psycopg2://', 1
            )

    SQLALCHEMY_DATABASE_URI = DATABASE_URL or (
        f'sqlite:///{os.path.join(BASE_DIR, "meeting_minutes.db")}'
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
    "pool_pre_ping": True,
    "pool_recycle": 300
}
    
    # Upload & PDF Directories
    UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
    PDF_FOLDER = os.path.join(BASE_DIR, 'generated_pdfs')
    # WhatsApp and other recorders may label MP3 audio with a .mpeg extension.
    ALLOWED_EXTENSIONS = {'mp3', 'mpeg', 'wav', 'm4a', 'aac'}
    MAX_CONTENT_LENGTH = 50 * 1024 * 1024  # 50 MB max limit
    
    # AI Keys
    GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY', '')
    OPENAI_API_KEY = os.environ.get('OPENAI_API_KEY', '')

# Ensure required directories exist
os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
os.makedirs(Config.PDF_FOLDER, exist_ok=True)
