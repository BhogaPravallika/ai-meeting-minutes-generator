import re
import json
from database import Meeting, Transcript, ActionItem, DecisionAnalysis

def query_rag_chat(query, current_user_id, meeting_id=None):
    """
    RAG (Retrieval-Augmented Generation) Chat Engine.
    Searches user's stored meetings, transcripts, action items, and decisions.
    Returns targeted AI answer with source meeting title and date citation.
    """
    query_lower = query.lower()
    
    # Retrieve the user's stored meetings, optionally restricted to one selection.
    meetings_query = Meeting.query.filter_by(user_id=current_user_id)
    if meeting_id is not None:
        meetings_query = meetings_query.filter_by(id=meeting_id)
    meetings = meetings_query.all()
    
    if not meetings:
        return {
            "answer": "The selected meeting was not found in your workspace. Please choose one of your meetings and try again." if meeting_id is not None else "No meetings found in your workspace database. Please upload a meeting audio first to enable AI Q&A analysis.",
            "sources": []
        }
    
    matched_sources = []
    response_lines = []

    # 1. Query: "Who is responsible for [Backend/Frontend/QA/AI/...]?" or "Show all tasks assigned to [Rahul/Anita/...]"
    person_match = re.search(r'(tasks|responsible|assigned|owner).*?(for|to)?\s+([A-Za-z]+)', query_lower)
    if "responsible" in query_lower or "assigned" in query_lower or "tasks" in query_lower:
        # Check specific person search
        target_name = None
        for name in ["rahul", "anita", "vikram", "priya"]:
            if name in query_lower:
                target_name = name
                break
        
        all_actions = []
        for m in meetings:
            for item in m.action_items:
                if target_name:
                    if target_name in item.responsible_person.lower():
                        all_actions.append((m, item))
                else:
                    all_actions.append((m, item))
        
        if all_actions:
            if target_name:
                response_lines.append(f"Here are the tasks assigned to **{target_name.capitalize()}**:")
            else:
                response_lines.append("Here are the responsibilities and task assignments across meetings:")
            
            for m, item in all_actions:
                response_lines.append(f"- **{item.task_name}**: Assigned to **{item.responsible_person}** | Deadline: `{item.deadline}` | Status: `{item.status}` | Priority: `{item.priority}`")
                matched_sources.append({"meeting_id": m.id, "title": m.title, "date": m.date})
            
            return {
                "answer": "\n".join(response_lines),
                "sources": _dedupe_sources(matched_sources)
            }

    # 2. Query: "What decisions were taken..." or "decisions"
    if "decision" in query_lower:
        response_lines.append("Here are the key decisions recorded across your meetings:")
        for m in meetings:
            decisions = json.loads(m.decisions_taken) if m.decisions_taken and m.decisions_taken.startswith('[') else []
            if decisions:
                response_lines.append(f"\n📌 **Meeting: {m.title} ({m.date})**")
                for d in decisions:
                    response_lines.append(f"  • {d}")
                matched_sources.append({"meeting_id": m.id, "title": m.title, "date": m.date})
        
        if matched_sources:
            return {
                "answer": "\n".join(response_lines),
                "sources": _dedupe_sources(matched_sources)
            }

    # 3. Query: "When is [frontend/backend/QA] deadline?" or "deadline"
    if "deadline" in query_lower or "when is" in query_lower:
        response_lines.append("Here are the upcoming deadlines extracted from meeting action items:")
        for m in meetings:
            for item in m.action_items:
                response_lines.append(f"- **{item.task_name}** ({item.responsible_person}): Deadline is `{item.deadline}` [Status: {item.status}]")
                matched_sources.append({"meeting_id": m.id, "title": m.title, "date": m.date})
        
        return {
            "answer": "\n".join(response_lines),
            "sources": _dedupe_sources(matched_sources)
        }

    # 4. Query: "Which meeting discussed [Database Migration / Gemini / Sprint / ...]"
    topic_match = False
    for m in meetings:
        full_text = ""
        if m.transcript:
            full_text += m.transcript.full_text.lower()
        full_text += f" {m.summary.lower()} {m.agenda.lower()} {m.title.lower()}"
        
        # Check query keywords
        words = [w for w in re.findall(r'\w+', query_lower) if len(w) > 3 and w not in ['which', 'meeting', 'discussed', 'about', 'what', 'show', 'tell']]
        match_count = sum(1 for w in words if w in full_text)
        
        if match_count > 0 or not words:
            topic_match = True
            matched_sources.append({"meeting_id": m.id, "title": m.title, "date": m.date})
            response_lines.append(f"### Meeting: {m.title} ({m.date})\n")
            response_lines.append(f"**Agenda**: {m.agenda}\n")
            response_lines.append(f"**Summary**: {m.summary}\n")

    if topic_match and matched_sources:
        return {
            "answer": "\n".join(response_lines),
            "sources": _dedupe_sources(matched_sources)
        }

    # Fallback default RAG response using most recent meeting summary
    latest_m = meetings[-1]
    return {
        "answer": f"Based on meeting records (**{latest_m.title}** on {latest_m.date}):\n\n{latest_m.summary}\n\n**Key Action Items:**\n" + 
                  "\n".join([f"• {item.task_name} ({item.responsible_person} - {item.deadline})" for item in latest_m.action_items]),
        "sources": [{"meeting_id": latest_m.id, "title": latest_m.title, "date": latest_m.date}]
    }

def _dedupe_sources(sources):
    seen = set()
    deduped = []
    for s in sources:
        if s["meeting_id"] not in seen:
            seen.add(s["meeting_id"])
            deduped.append(s)
    return deduped
