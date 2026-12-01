# Python helper to generate sample audio files for demo testing
import os

uploads_dir = os.path.join(os.path.dirname(__file__), 'uploads')
os.makedirs(uploads_dir, exist_ok=True)

# Write demo mp3 header sample
sample_mp3 = os.path.join(uploads_dir, 'sample_scrum_meeting.mp3')
if not os.path.exists(sample_mp3):
    with open(sample_mp3, 'wb') as f:
        f.write(b'ID3\x03\x00\x00\x00\x00\x00\x00' + b'\x00' * 100)

sample_wav = os.path.join(uploads_dir, 'sample_architecture_review.wav')
if not os.path.exists(sample_wav):
    with open(sample_wav, 'wb') as f:
        f.write(b'RIFF\x24\x00\x00\x00WAVEfmt \x10\x00\x00\x00\x01\x00\x01\x00\x44\xac\x00\x00\x88\x58\x01\x00\x02\x00\x10\x00data\x00\x00\x00\x00')

print("Sample audio files generated in backend/uploads directory.")
