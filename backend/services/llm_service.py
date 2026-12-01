import os
import json
import re
from datetime import datetime
from config import Config

def analyze_meeting_transcript(transcript_text):
    """
    Analyzes meeting transcript using Google Gemini API if GEMINI_API_KEY is configured,
    or fallback structured NLP extractor.
    Returns dict with structured meeting minutes, action items, missing info report, and decision impact analysis.
    """
    api_key = Config.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY", "")
    
    if api_key:
        try:
            import google.generativeai as genai
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel('gemini-1.5-flash')
            
            prompt = f"""
You are an expert AI Executive Assistant. Analyze the following meeting transcript and return a strictly valid JSON object matching this exact schema. Use only facts explicitly stated in the transcript. Do not invent names, dates, deadlines, decisions, risks, or project details. Use "Not mentioned" for an unavailable scalar value and [] for an unavailable list.

{{
  "title": "Meeting Title",
  "date": "YYYY-MM-DD",
  "duration": "Duration in minutes (e.g. 45 Mins)",
  "participants": ["Name 1", "Name 2"],
  "agenda": "Meeting agenda description",
  "summary": "Comprehensive executive summary of the meeting",
  "key_discussion_points": ["Point 1", "Point 2"],
  "decisions_taken": ["Decision 1", "Decision 2"],
  "action_items": [
    {{
      "task_name": "Task description",
      "responsible_person": "Assignee name",
      "deadline": "YYYY-MM-DD or Missing",
      "priority": "High / Medium / Low",
      "status": "Pending"
    }}
  ],
  "risks": "Identified project risks",
  "next_meeting": "Date or Not Mentioned",
  "missing_information": {{
    "completeness_score": 85,
    "missing_owners": ["Tasks without owners"],
    "missing_deadlines": ["Tasks without deadlines"],
    "missing_priorities": ["Tasks without priorities"],
    "unresolved_discussions": ["Unresolved topics"],
    "suggestions": ["Actionable improvement tips"]
  }},
  "decision_impact": [
    {{
      "decision": "Major decision text",
      "impact": "Predicted secondary & downstream impact",
      "risk_level": "High / Medium / Low",
      "affected_modules": "Modules or departments affected",
      "recommendation": "Suggested mitigation strategy"
    }}
  ]
}}

Transcript:
\"\"\"{transcript_text}\"\"\"
"""
            response = model.generate_content(prompt)
            clean_text = response.text.replace('```json', '').replace('```', '').strip()
            data = json.loads(clean_text)
            return data
        except Exception as e:
            print(f"[LLM Warning] Gemini API notice ({e}). Falling back to NLP heuristics processor.")

    # Rule-Based NLP Fallback Processor
    return _nlp_heuristic_extractor(transcript_text)


def _nlp_heuristic_extractor(text):
    """
    Transcript-only fallback used when Gemini is not configured.

    This intentionally favours quoted/extractive minutes over plausible-looking
    fabricated details. Any item not supported by the recording is left blank or
    marked "Not mentioned".
    """
    clean_text = re.sub(r'\s+', ' ', text).strip()
    sentences = [part.strip() for part in re.split(r'(?<=[.!?])\s+', clean_text) if part.strip()]
    lower_text = clean_text.lower()

    title_match = re.search(
        r'\b((?:weekly|monthly|quarterly|annual)\s+[a-z][a-z\s&-]{1,40}?\s+meeting)\b',
        lower_text
    )
    title = title_match.group(1).title() if title_match else "Meeting Minutes"

    participants = []
    for name in re.findall(r'(?:Speaker\s+\d+\s*\()?([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\)?\s*:', clean_text):
        if name not in participants:
            participants.append(name)

    action_sentences = [
        sentence for sentence in sentences
        if re.search(
            r'\b(we should|we will|i will|i can|i\'ll|let\'s try|need to|action item|follow up|send him)\b',
            sentence,
            re.I
        )
    ]
    action_items = [
        {
            "task_name": sentence,
            "responsible_person": "Not mentioned",
            "deadline": "Not mentioned",
            "priority": "Not mentioned",
            "status": "Pending"
        }
        for sentence in action_sentences[:8]
    ]

    decisions = [
        sentence for sentence in sentences
        if re.search(r'\b(decided|decision|agreed|approved|great idea|we\'ll)\b', sentence, re.I)
    ]
    risks = [
        sentence for sentence in sentences
        if re.search(r'\b(risk|risking|concern|troubling|problem|issue|difficult|behind|delay|absent)\b', sentence, re.I)
    ]

    missing_owners = [item["task_name"] for item in action_items]
    missing_info = {
        "completeness_score": 100 if not action_items else 65,
        "missing_owners": missing_owners,
        "missing_deadlines": missing_owners,
        "missing_priorities": missing_owners,
        "unresolved_discussions": [],
        "suggestions": ["Assign an owner, deadline, and priority to each recorded action item."] if action_items else []
    }

    decision_impact = []
    for decision in decisions:
        related_risks = [
            sentence for sentence in risks
            if sentence != decision
            and any(word in sentence.lower() for word in decision.lower().split() if len(word) > 4)
        ]
        impact_text = related_risks[0] if related_risks else "Potential downstream effects were not mentioned in the transcript."
        risk_level = "High" if related_risks and re.search(r'\b(delay|risk|problem|issue|behind|difficult)\b', impact_text, re.I) else "Low"
        recommendation = (
            "Review the stated risk and assign a follow-up owner."
            if related_risks
            else "Confirm an owner and follow-up date for this decision."
        )
        decision_impact.append({
            "decision": decision,
            "impact": impact_text,
            "risk_level": risk_level,
            "affected_modules": "Not mentioned",
            "recommendation": recommendation
        })

    return {
        "title": title,
        "date": "Not mentioned",
        "duration": "Not mentioned",
        "participants": participants,
        "agenda": sentences[0] if sentences else "Not mentioned",
        "summary": " ".join(sentences[:3]) if sentences else "No transcribable meeting content was found.",
        "key_discussion_points": sentences[:10],
        "decisions_taken": decisions,
        "action_items": action_items,
        "risks": " ".join(risks) if risks else "Not mentioned",
        "next_meeting": "Not mentioned",
        "missing_information": missing_info,
        "decision_impact": decision_impact
    }
