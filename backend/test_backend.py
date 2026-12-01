import os
import sys

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(__file__))

from app import create_app
from database import db, Meeting, User, ActionItem, DecisionAnalysis, MissingInformation

app = create_app()

with app.app_context():
    print("=== BACKEND INTEGRATION TEST ===")
    
    # 1. Check DB Users
    user_count = User.query.count()
    print(f"[Pass] Database Users count: {user_count}")
    
    # 2. Check DB Meetings
    meeting_count = Meeting.query.count()
    print(f"[Pass] Database Meetings count: {meeting_count}")
    
    # 3. Test Auth Endpoint via Test Client
    client = app.test_client()
    
    login_res = client.post('/api/auth/login', json={
        'email': 'admin@corporate.com',
        'password': 'admin123'
    })
    assert login_res.status_code == 200, f"Login failed: {login_res.data}"
    token = login_res.get_json()['token']
    headers = {'Authorization': f'Bearer {token}'}
    print("[Pass] Login JWT token acquired successfully.")
    
    # 4. Test Meetings list
    m_res = client.get('/api/meetings', headers=headers)
    assert m_res.status_code == 200
    meetings = m_res.get_json()['meetings']
    print(f"[Pass] Meetings retrieved: {len(meetings)} meetings.")
    
    # 5. Test Action Tracker
    act_res = client.get('/api/actions', headers=headers)
    assert act_res.status_code == 200
    act_data = act_res.get_json()
    print(f"[Pass] Action items retrieved: {len(act_data['action_items'])} items.")
    
    # 6. Test RAG AI Chat
    chat_res = client.post('/api/chat', json={'query': 'Who is responsible for Backend?'}, headers=headers)
    assert chat_res.status_code == 200
    chat_answer = chat_res.get_json()['answer']
    print(f"[Pass] RAG Chat Response: {chat_answer[:80]}...")
    
    # 7. Test Missing Info Detector
    v_res = client.get('/api/validation/stats', headers=headers)
    assert v_res.status_code == 200
    v_data = v_res.get_json()
    print(f"[Pass] Validation Score: {v_data['average_score']}%.")
    
    # 8. Test Decision Impact Analyzer
    d_res = client.get('/api/decision-impact/stats', headers=headers)
    assert d_res.status_code == 200
    d_data = d_res.get_json()
    print(f"[Pass] Decision Analysis Count: {d_data['total_decisions']}.")
    
    # 9. Test ReportLab PDF Generator
    pdf_res = client.get(f'/api/pdf/download/{meetings[0]["id"]}', headers=headers)
    assert pdf_res.status_code == 200
    print("[Pass] ReportLab PDF downloaded successfully.")
    
    print("\n[SUCCESS] ALL BACKEND TEST ASSERTIONS PASSED SUCCESSFULLY!")
