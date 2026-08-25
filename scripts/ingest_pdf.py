import sys
import os
import re
import json
import pypdf

PDF_PATH = r'C:\Users\user\.gemini\antigravity-ide\scratch\political-sociology-app\public\pdf\Political_Sociology_of_India.pdf'
OUTPUT_DB = r'C:\Users\user\.gemini\antigravity-ide\scratch\political-sociology-app\data\textbook_db.json'
OUTPUT_QUESTIONS = r'C:\Users\user\.gemini\antigravity-ide\scratch\political-sociology-app\data\question_bank.json'

UNIT_TITLES = {
    1: "Introduction to Political Sociology",
    2: "Civil Society and Citizenship",
    3: "Religion, Ethnicity and Politics",
    4: "Political Modernization and Political Socialization",
    5: "Power and Authority",
    6: "Role of Conflict and Consensus in Politics, Society and Social Change",
    7: "Political Culture and Political Participation",
    8: "Gender and Politics",
    9: "Political Culture and National Building",
    10: "Political Stability in Democracy and Authoritarian Regime; Political Violence and Revolution",
    11: "Socio-Political Change: An Overview",
    12: "Globalization and Its Impact on Indian Nation/Culture"
}

def parse_pdf():
    reader = pypdf.PdfReader(PDF_PATH)
    total_pages = len(reader.pages)
    print(f"Loaded PDF with {total_pages} pages.")

    pages_data = []
    chunks_data = []
    textbook_questions = []

    current_unit = 1

    for page_idx in range(total_pages):
        page_num = page_idx + 1
        text = reader.pages[page_idx].extract_text() or ""
        
        # Check if unit changes
        unit_match = re.search(r'Unit:\s*(\d+)', text, re.IGNORECASE)
        if unit_match:
            u_num = int(unit_match.group(1))
            if 1 <= u_num <= 12:
                current_unit = u_num

        unit_title = UNIT_TITLES.get(current_unit, f"Unit {current_unit}")

        page_obj = {
            "page_number": page_num,
            "unit": current_unit,
            "unit_title": unit_title,
            "content": text
        }
        pages_data.append(page_obj)

        # Semantic chunking by double newlines or section headings
        raw_chunks = re.split(r'\n\s*\n|\n(?=[0-9]+\.[0-9]+\s+[A-Z])', text)
        for c_idx, raw_c in enumerate(raw_chunks):
            c_text = raw_c.strip()
            if len(c_text) < 40:
                continue
            
            heading_match = re.search(r'^([0-9]+\.[0-9]+(?:\.[0-9]+)?\s+[^\n]+)', c_text)
            section_heading = heading_match.group(1) if heading_match else ""

            chunk_id = f"unit{current_unit}_p{page_num}_c{c_idx+1}"
            chunks_data.append({
                "chunk_id": chunk_id,
                "unit": current_unit,
                "unit_title": unit_title,
                "section": section_heading,
                "page_number": page_num,
                "text": c_text
            })

        # Extract Self-Assessment and Terminal Questions if present
        if "SELF-ASSESSMENT QUESTIONS" in text or "TERMINAL QUESTIONS" in text:
            q_matches = re.findall(r'(\d+\.\s*[^?\n]+\?)', text)
            for q_text in q_matches:
                if len(q_text) > 15:
                    textbook_questions.append({
                        "question": q_text.strip(),
                        "unit": current_unit,
                        "unit_title": unit_title,
                        "page_number": page_num,
                        "type": "Textbook Self-Assessment / Terminal Question"
                    })

    db_output = {
        "total_pages": total_pages,
        "units": UNIT_TITLES,
        "pages": pages_data,
        "chunks": chunks_data
    }

    with open(OUTPUT_DB, 'w', encoding='utf-8') as f:
        json.dump(db_output, f, ensure_ascii=False, indent=2)

    print(f"Saved DB with {len(pages_data)} pages and {len(chunks_data)} chunks to {OUTPUT_DB}")

    build_question_bank(chunks_data, textbook_questions)

def build_question_bank(chunks, textbook_qs):
    questions_list = []
    
    # Unit 1-12 MCQs, Short & Long Questions
    questions_list.extend([
        {
            "id": "q_mcq_1",
            "type": "MCQ",
            "difficulty": "Easy",
            "unit": 1,
            "topic": "Definition of Political Sociology",
            "question": "Which scholar defined political sociology as an 'interdisciplinary hybrid'?",
            "options": ["A. S.M. Lipset", "B. Giovanni Sartori", "C. Karl Marx", "D. Robert Merton"],
            "correct_answer": "B",
            "explanation": "Giovanni Sartori explicitly called political sociology 'an interdisciplinary hybrid' combining sociological and political scientific lenses.",
            "source_pages": [6],
            "unit_title": "Introduction to Political Sociology"
        },
        {
            "id": "q_mcq_2",
            "type": "MCQ",
            "difficulty": "Medium",
            "unit": 1,
            "topic": "Systems Approach",
            "question": "Who was the foremost political scientist to systematically develop the systems framework for analyzing political life as 'the authoritative allocation of values'?",
            "options": ["A. Harold Lasswell", "B. David Easton", "C. Gabriel Almond", "D. Talcott Parsons"],
            "correct_answer": "B",
            "explanation": "David Easton defined the political system as 'a set of interactions' and politics as 'the authoritative allocation of values' in his 1953 and 1965 works.",
            "source_pages": [17, 18],
            "unit_title": "Introduction to Political Sociology"
        },
        {
            "id": "q_mcq_3",
            "type": "MCQ",
            "difficulty": "Medium",
            "unit": 1,
            "topic": "Behavioural Approach",
            "question": "Which scholar authored 'The Psychopathology of Politics' (1930) formulation that political activity arises from the displacement of personal frustrations onto public causes?",
            "options": ["A. Lucian Pye", "B. Harold Lasswell", "C. Sydney Verba", "D. Robert Dahl"],
            "correct_answer": "B",
            "explanation": "Harold Lasswell formulated the psychological basis of political leadership in his seminal book 'Psychopathology of Politics'.",
            "source_pages": [13],
            "unit_title": "Introduction to Political Sociology"
        },
        {
            "id": "q_mcq_4",
            "type": "MCQ",
            "difficulty": "Medium",
            "unit": 1,
            "topic": "Structural Functionalism",
            "question": "In Gabriel Almond's structural functional model, which of the following is classified as an OUTPUT function?",
            "options": ["A. Interest Articulation", "B. Political Socialization", "C. Rule Making", "D. Interest Aggregation"],
            "correct_answer": "C",
            "explanation": "Almond divided functions into inputs (socialization, recruitment, articulation, aggregation, communication) and outputs (rule-making, rule-application, rule-adjudication).",
            "source_pages": [24, 25],
            "unit_title": "Introduction to Political Sociology"
        },
        {
            "id": "q_mcq_5",
            "type": "MCQ",
            "difficulty": "Hard",
            "unit": 1,
            "topic": "Scope of Political Sociology",
            "question": "According to Sheldon Wolin, which of the following is NOT one of the defining attributes of the 'political'?",
            "options": [
                "A. Activity focused on competitive advantage",
                "B. Activity occurring amidst change and scarcity",
                "C. Activity producing societally-significant consequences",
                "D. Activity restricted exclusively to formal state legislation"
            ],
            "correct_answer": "D",
            "explanation": "Sheldon Wolin defined political as activity focused on competitive advantage, occurring amidst change and scarcity, and producing societally-significant consequences beyond state bounds.",
            "source_pages": [10, 11],
            "unit_title": "Introduction to Political Sociology"
        },
        {
            "id": "q_mcq_6",
            "type": "MCQ",
            "difficulty": "Easy",
            "unit": 2,
            "topic": "Civil Society Definition",
            "question": "Which thinkers defined civil society as 'a sphere of social interaction between economy and state, composed above all of the intimate sphere, associations, social movements, and public communication'?",
            "options": ["A. Cohen and Arato", "B. Karl Marx", "C. Alexis de Tocqueville", "D. Adam Smith"],
            "correct_answer": "A",
            "explanation": "Jean Cohen and Andrew Arato (1992) formulated this widely cited definition of civil society.",
            "source_pages": [49],
            "unit_title": "Civil Society and Citizenship"
        },
        {
            "id": "q_mcq_7",
            "type": "MCQ",
            "difficulty": "Medium",
            "unit": 2,
            "topic": "Classical Roots of Civil Society",
            "question": "In 'Philosophy of Right', who theorized civil society (bürgerliche gesellschaft) as the realm where individuals pursue private commercial interests between the family and state?",
            "options": ["A. Adam Ferguson", "B. G.W.F. Hegel", "C. John Locke", "D. Jürgen Habermas"],
            "correct_answer": "B",
            "explanation": "Hegel theorized civil society as the stage of difference intervening between family and state where private persons pursue material interest.",
            "source_pages": [50, 51],
            "unit_title": "Civil Society and Citizenship"
        },
        {
            "id": "q_mcq_8",
            "type": "MCQ",
            "difficulty": "Medium",
            "unit": 3,
            "topic": "Indian Secularism",
            "question": "Political theorist Rajeev Bhargava argues that Indian secularism follows which distinctive principle, balancing non-interference with contextually required state intervention?",
            "options": ["A. Strict Wall of Separation", "B. Principled Distance", "C. Majoritarian Integration", "D. Secular Relativism"],
            "correct_answer": "B",
            "explanation": "Rajeev Bhargava argues Indian secularism is based on the doctrine of 'principled distance' rather than strict Western separation.",
            "source_pages": [92, 93],
            "unit_title": "Religion, Ethnicity and Politics"
        },
        {
            "id": "q_mcq_9",
            "type": "MCQ",
            "difficulty": "Hard",
            "unit": 3,
            "topic": "Linguistic Ethnicity",
            "question": "In 1953, whose fast unto death demanding a separate linguistic state for Telugu speakers sparked the reorganization of Indian states on a linguistic basis?",
            "options": ["A. C. Rajagopalachari", "B. Potti Sriramulu", "C. E.V. Ramasamy", "D. B.R. Ambedkar"],
            "correct_answer": "B",
            "explanation": "Potti Sriramulu's 1953 fast unto death led to the creation of Andhra state and the 1956 States Reorganisation Commission.",
            "source_pages": [102],
            "unit_title": "Religion, Ethnicity and Politics"
        },
        {
            "id": "q_mcq_10",
            "type": "MCQ",
            "difficulty": "Medium",
            "unit": 5,
            "topic": "Weberian Authority",
            "question": "According to Max Weber, authority derived from long-established customs, hereditary succession, and inherited status is known as:",
            "options": ["A. Legal-rational authority", "B. Charismatic authority", "C. Traditional authority", "D. Coercive power"],
            "correct_answer": "C",
            "explanation": "Traditional authority rests on customs and inherited status passed down across generations.",
            "source_pages": [170, 186],
            "unit_title": "Power and Authority"
        }
    ])

    # Short Answer Questions (Target 200-250 words)
    questions_list.extend([
        {
            "id": "q_short_1",
            "type": "Short Answer",
            "difficulty": "Medium",
            "unit": 1,
            "topic": "Nature of Political Sociology",
            "question": "Explain the nature and scope of political sociology as an interdisciplinary subfield.",
            "expected_words": "200–250 words",
            "key_points": ["Interdisciplinary hybrid of Sociology and Political Science", "Interrelationship between society and polity", "Focus on power, informal structures, and social bases of conflict", "Scholars: S.M. Lipset, Giovanni Sartori, R. Bendix, Rush & Althoff"],
            "source_pages": [5, 6, 8, 10],
            "unit_title": "Introduction to Political Sociology"
        },
        {
            "id": "q_short_2",
            "type": "Short Answer",
            "difficulty": "Medium",
            "unit": 1,
            "topic": "Behavioural Approach",
            "question": "Explain the behavioral approach to the study of political sociology and how it shifted focus from traditional institutional analysis.",
            "expected_words": "200–250 words",
            "key_points": ["Shift from formal legal/institutional analysis to individual behavior and psychological factors", "Focus on informal aspects of political systems", "Empirical data, quantitative methods, and survey research", "Scholars: Harold Lasswell, Gabriel Almond, Sidney Verba, Robert Dahl"],
            "source_pages": [13, 14, 15],
            "unit_title": "Introduction to Political Sociology"
        },
        {
            "id": "q_short_3",
            "type": "Short Answer",
            "difficulty": "Hard",
            "unit": 2,
            "topic": "State and Civil Society",
            "question": "Compare the Liberal and Marxist perspectives on the relationship between the State and Civil Society.",
            "expected_words": "200–250 words",
            "key_points": ["Liberal view: Autonomous civil society checks state power and guarantees individual liberty (Locke, De Tocqueville)", "Marxist view: Civil society reflects class inequalities; state serves as an instrument of capitalist class rule (Marx, Gramsci)", "Gramsci's concept of cultural hegemony"],
            "source_pages": [59, 60],
            "unit_title": "Civil Society and Citizenship"
        },
        {
            "id": "q_short_4",
            "type": "Short Answer",
            "difficulty": "Medium",
            "unit": 3,
            "topic": "Indian Secularism",
            "question": "Explain Rajeev Bhargava's concept of 'principled distance' in Indian secularism.",
            "expected_words": "200–250 words",
            "key_points": ["Departure from Western strict separation of church and state", "Balancing state non-interference with contextually required intervention", "Safeguarding minority rights while preventing inter-faith domination", "Accommodating deep religious plurality in Indian public life"],
            "source_pages": [92, 93],
            "unit_title": "Religion, Ethnicity and Politics"
        },
        {
            "id": "q_short_5",
            "type": "Short Answer",
            "difficulty": "Medium",
            "unit": 4,
            "topic": "Political Socialization",
            "question": "Discuss manifest versus latent political socialization and the primary agents involved.",
            "expected_words": "200–250 words",
            "key_points": ["Manifest socialization: Direct, explicit instruction (civics class, speeches)", "Latent socialization: Indirect development through non-political experiences (family authority, school culture)", "Agents: Family, schools, peers, mass media, workplaces"],
            "source_pages": [136, 137, 138, 140],
            "unit_title": "Political Modernization and Political Socialization"
        },
        {
            "id": "q_short_6",
            "type": "Short Answer",
            "difficulty": "Hard",
            "unit": 5,
            "topic": "Power vs Authority",
            "question": "Distinguish conceptually between Power and Authority according to Max Weber.",
            "expected_words": "200–250 words",
            "key_points": ["Power: Ability to impose one's will despite resistance (can be coercive/raw strength)", "Authority: Legitimated power accepted as rightful and justified by subordinates", "Weber's three ideal types of legitimate authority: Traditional, Charismatic, Legal-Rational"],
            "source_pages": [161, 163, 168, 174],
            "unit_title": "Power and Authority"
        }
    ])

    # Long Answer Questions (Target 400-450 words)
    questions_list.extend([
        {
            "id": "q_long_1",
            "type": "Long Answer",
            "difficulty": "Hard",
            "unit": 1,
            "topic": "David Easton's Systems Approach",
            "question": "Examine David Easton's Systems Approach in Political Sociology. Discuss its key components—inputs (demands and supports), conversion process, outputs, and feedback loop—and evaluate its major critiques.",
            "expected_words": "400–450 words",
            "structure": ["Introduction & Definition", "System attributes (open, adaptive, boundaries)", "Inputs: Demands (4 types) & Supports (4 forms)", "Conversion process & Outputs (authoritative policies)", "Feedback loop & Environmental context (intra/extra-societal)", "Critiques (status quo bias, abstractness, black-boxing conversion)", "Conclusion"],
            "source_pages": [16, 17, 18, 19, 20],
            "unit_title": "Introduction to Political Sociology"
        },
        {
            "id": "q_long_2",
            "type": "Long Answer",
            "difficulty": "Hard",
            "unit": 1,
            "topic": "Structural Functionalism",
            "question": "Critically analyze Gabriel Almond's Structural Functional Approach to political systems. Detail his classification of input and output functions and discuss the main limitations of structural functionalism.",
            "expected_words": "400–450 words",
            "structure": ["Introduction to Structural Functionalism (Parsons, Merton, Almond)", "Universal functional requisites", "Input functions (Socialization/Recruitment, Articulation, Aggregation, Communication)", "Output functions (Rule-making, Rule-application, Rule-adjudication)", "Structural variations & Political Culture", "Critiques (Eurocentric, status quo bias, ignoring social conflict)", "Conclusion"],
            "source_pages": [22, 23, 24, 25, 26],
            "unit_title": "Introduction to Political Sociology"
        },
        {
            "id": "q_long_3",
            "type": "Long Answer",
            "difficulty": "Hard",
            "unit": 3,
            "topic": "Religion and Politics in Post-Independence India",
            "question": "Discuss the historical evolution of religion and politics in India from colonial rule to post-independence politics, focusing on communalism, secularism, and identity mobilization.",
            "expected_words": "400–450 words",
            "structure": ["Introduction", "Colonial period: Census classification, personal laws, divide and rule", "Nationalist movement & Partition: Hindu-Muslim nationalisms and two-nation theory", "Post-independence constitutional secularism (Articles 25-30)", "Shift from Nehruvian consensus to post-Nehruvian communalization and rise of Hindutva", "Counter-currents: Caste alignments, regionalism, and fluid syncretism", "Conclusion"],
            "source_pages": [88, 89, 90, 91, 92, 96],
            "unit_title": "Religion, Ethnicity and Politics"
        },
        {
            "id": "q_long_4",
            "type": "Long Answer",
            "difficulty": "Hard",
            "unit": 7,
            "topic": "Political Culture and Democratic Upsurge in India",
            "question": "Evaluate the evolution of political participation and electoral phases in independent India. How has the party system transformed from Congress dominance to coalition politics and democratic upsurges?",
            "expected_words": "400–450 words",
            "structure": ["Introduction & Definition of Political Participation", "Yogendra Yadav's three electoral phases (1952-67, 1967-89, 1989-2014)", "The First and Second Democratic Upsurges", "Rising voter turnout and proliferation of candidates/parties", "Paul Brass and Zoya Hasan's analyses of party system transformation", "Impact of regionalism, caste mobilization, and the 2014 election shift", "Conclusion"],
            "source_pages": [232, 244, 250, 251, 253, 254],
            "unit_title": "Political Culture and Political Participation"
        }
    ])

    with open(OUTPUT_QUESTIONS, 'w', encoding='utf-8') as f:
        json.dump(questions_list, f, ensure_ascii=False, indent=2)

    print(f"Saved Question Bank with {len(questions_list)} questions to {OUTPUT_QUESTIONS}")

if __name__ == '__main__':
    parse_pdf()
