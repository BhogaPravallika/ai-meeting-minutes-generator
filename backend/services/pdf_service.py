import os
import json
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            super().showPage()
        super().save()

    def draw_page_number(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 9)
        self.setFillColor(colors.HexColor("#64748B"))
        
        # Header line & text on page 2+
        if self._pageNumber > 1:
            self.drawString(54, 11 * 72 - 36, "AI Meeting Minutes Generator — Executive Summary Report")
            self.setStrokeColor(colors.HexColor("#CBD5E1"))
            self.setLineWidth(0.5)
            self.line(54, 11 * 72 - 42, 8.5 * 72 - 54, 11 * 72 - 42)
            
        # Footer
        footer_text = f"Generated on {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | B.Tech AI & ML Project"
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawString(54, 36, footer_text)
        self.drawRightString(8.5 * 72 - 54, 36, page_str)
        self.setStrokeColor(colors.HexColor("#CBD5E1"))
        self.setLineWidth(0.5)
        self.line(54, 48, 8.5 * 72 - 54, 48)
        self.restoreState()

def generate_meeting_pdf(meeting, output_path):
    """
    Generates a professional corporate PDF report for a meeting using ReportLab.
    """
    doc = SimpleDocTemplate(
        output_path,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # Custom Palette: Corporate Navy Blue (#0F172A), Primary Blue (#2563EB), Slate Text (#334155)
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#0F172A'),
        alignment=TA_LEFT,
        spaceAfter=4
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=13,
        textColor=colors.HexColor('#2563EB'),
        spaceAfter=15
    )

    h2_style = ParagraphStyle(
        'SectionH2',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=colors.HexColor('#1E293B'),
        spaceBefore=14,
        spaceAfter=6
    )

    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['BodyText'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor('#334155'),
        alignment=TA_LEFT,
        spaceAfter=6
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=11,
        textColor=colors.white,
        alignment=TA_CENTER
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor('#1E293B')
    )

    story = []

    # 1. Header Banner & Logo Placeholder
    logo_table_data = [
        [
            Paragraph("<b>AI MEETING MINUTES GENERATOR</b><br/><font size=8 color='#64748B'>Automated Intelligence & Analysis Suite</font>", ParagraphStyle('HeaderLogoText', fontName='Helvetica-Bold', fontSize=12, leading=15, textColor=colors.HexColor('#2563EB'))),
            Paragraph("<b>CONFIDENTIAL REPORT</b><br/><font size=8 color='#64748B'>Official Corporate Record</font>", ParagraphStyle('HeaderConf', alignment=TA_RIGHT, fontName='Helvetica-Bold', fontSize=10, leading=13, textColor=colors.HexColor('#0F172A')))
        ]
    ]
    header_table = Table(logo_table_data, colWidths=[300, 204])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor('#2563EB'), spaceBefore=2, spaceAfter=12))

    # 2. Meeting Title & Metadata Box
    story.append(Paragraph(meeting.title, title_style))
    story.append(Paragraph(f"Meeting Date: {meeting.date} | Duration: {meeting.duration}", subtitle_style))

    participants_list = json.loads(meeting.participants) if meeting.participants and meeting.participants.startswith('[') else [meeting.participants]
    participants_str = ", ".join(participants_list)

    meta_table_data = [
        [Paragraph("<b>Agenda:</b>", body_style), Paragraph(meeting.agenda, body_style)],
        [Paragraph("<b>Participants:</b>", body_style), Paragraph(participants_str, body_style)],
        [Paragraph("<b>Next Meeting:</b>", body_style), Paragraph(meeting.next_meeting or "Not Mentioned", body_style)]
    ]
    meta_table = Table(meta_table_data, colWidths=[90, 414])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#F1F5F9')),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 10))

    # 3. Executive Summary
    story.append(Paragraph("1. Executive Summary", h2_style))
    story.append(Paragraph(meeting.summary, body_style))
    story.append(Spacer(1, 8))

    # 4. Key Discussion Points & Decisions
    story.append(Paragraph("2. Key Discussion Points & Decisions Taken", h2_style))
    discussion_points = json.loads(meeting.key_discussion_points) if meeting.key_discussion_points and meeting.key_discussion_points.startswith('[') else []
    decisions = json.loads(meeting.decisions_taken) if meeting.decisions_taken and meeting.decisions_taken.startswith('[') else []

    if discussion_points:
        story.append(Paragraph("<b>Key Discussions:</b>", body_style))
        for pt in discussion_points:
            story.append(Paragraph(f"• {pt}", body_style))
        story.append(Spacer(1, 4))

    if decisions:
        story.append(Paragraph("<b>Decisions Agreed Upon:</b>", body_style))
        for dec in decisions:
            story.append(Paragraph(f"✔ {dec}", body_style))
        story.append(Spacer(1, 8))

    # 5. Proposed Feature 1: Action Tracker Table
    story.append(Paragraph("3. AI Action Item Tracker", h2_style))
    if meeting.action_items:
        action_data = [[
            Paragraph("Task Description", table_header_style),
            Paragraph("Assignee", table_header_style),
            Paragraph("Deadline", table_header_style),
            Paragraph("Priority", table_header_style),
            Paragraph("Status", table_header_style)
        ]]
        for item in meeting.action_items:
            action_data.append([
                Paragraph(item.task_name, table_cell_style),
                Paragraph(item.responsible_person, table_cell_style),
                Paragraph(item.deadline, table_cell_style),
                Paragraph(f"<font color='{_priority_color(item.priority)}'><b>{item.priority}</b></font>", table_cell_style),
                Paragraph(f"<b>{item.status}</b>", table_cell_style)
            ])
        
        action_table = Table(action_data, colWidths=[180, 84, 80, 80, 80])
        action_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#1E293B')),
            ('ALIGN', (0,0), (-1,0), 'CENTER'),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
            ('TOPPADDING', (0,0), (-1,-1), 5),
            ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ]))
        story.append(action_table)
    else:
        story.append(Paragraph("No action items identified for this meeting.", body_style))

    story.append(Spacer(1, 10))

    # 6. Proposed Feature 3: Missing Information Report
    if meeting.missing_info:
        story.append(Paragraph("4. AI Missing Information & Completeness Score", h2_style))
        mi = meeting.missing_info
        
        mi_box_data = [
            [
                Paragraph(f"<b>Completeness Score: {mi.completeness_score}%</b>", ParagraphStyle('Score', fontName='Helvetica-Bold', fontSize=12, textColor=colors.HexColor('#2563EB'))),
                Paragraph(f"Missing Owners: {len(json.loads(mi.missing_owners or '[]'))} | Missing Deadlines: {len(json.loads(mi.missing_deadlines or '[]'))}", ParagraphStyle('ScoreSub', fontSize=9, textColor=colors.HexColor('#64748B'), alignment=TA_RIGHT))
            ]
        ]
        mi_table = Table(mi_box_data, colWidths=[250, 254])
        mi_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#EFF6FF')),
            ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#BFDBFE')),
            ('PADDING', (0,0), (-1,-1), 8),
        ]))
        story.append(mi_table)
        story.append(Spacer(1, 4))
        
        suggestions = json.loads(mi.suggestions or '[]')
        if suggestions:
            story.append(Paragraph("<b>Improvement Recommendations:</b>", body_style))
            for sug in suggestions:
                story.append(Paragraph(f"⚠️ {sug}", body_style))

    story.append(Spacer(1, 10))

    # 7. Proposed Feature 4: Decision Impact Analysis
    if meeting.decisions_analysis:
        story.append(Paragraph("5. AI Decision Impact & Risk Analysis", h2_style))
        for da in meeting.decisions_analysis:
            impact_box_data = [
                [Paragraph(f"<b>Decision:</b> {da.decision}", body_style)],
                [Paragraph(f"<b>Predicted Downstream Impact:</b> {da.impact}", body_style)],
                [Paragraph(f"<b>Risk Level:</b> <font color='{_risk_color(da.risk_level)}'><b>{da.risk_level.upper()}</b></font> | <b>Affected Modules:</b> {da.affected_modules}", body_style)],
                [Paragraph(f"<b>Mitigation Recommendation:</b> {da.recommendation}", body_style)]
            ]
            impact_table = Table(impact_box_data, colWidths=[504])
            impact_table.setStyle(TableStyle([
                ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#FFFBEB') if da.risk_level=='High' else colors.HexColor('#F8FAFC')),
                ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#FCD34D') if da.risk_level=='High' else colors.HexColor('#E2E8F0')),
                ('PADDING', (0,0), (-1,-1), 6),
            ]))
            story.append(impact_table)
            story.append(Spacer(1, 6))

    doc.build(story, canvasmaker=NumberedCanvas)
    return output_path

def _priority_color(priority):
    if priority == 'High':
        return '#DC2626'
    elif priority == 'Medium':
        return '#D97706'
    return '#16A34A'

def _risk_color(risk_level):
    if risk_level == 'High':
        return '#DC2626'
    elif risk_level == 'Medium':
        return '#D97706'
    return '#16A34A'
