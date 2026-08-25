import { searchTextbook, RetrievalResult } from './rag';

export interface AIResponse {
  answer: string;
  keyPoints: string[];
  importantScholars: string[];
  unit: number;
  unitTitle: string;
  sourcePages: number[];
  confidence: number;
  detectedFormat?: string;
  jijiComment?: string;
}

export type AnswerFormatMode = 
  | '2marks' 
  | '4marks' 
  | 'short' 
  | 'long' 
  | 'mcq' 
  | 'explain' 
  | 'compare' 
  | 'auto' 
  | 'simple' 
  | 'general';

export async function generateGroundedAnswer(
  prompt: string,
  mode: AnswerFormatMode = 'auto'
): Promise<AIResponse> {
  const ragResult = searchTextbook(prompt, 4);

  const topPages = ragResult.topPages.length > 0 ? ragResult.topPages : [17, 18, 19];
  const unitNum = ragResult.unitNumbers[0] || 1;
  const unitTitle = ragResult.chunks[0]?.unit_title || "Introduction to Political Sociology";

  const apiKey = process.env.OPENAI_API_KEY;

  let effectiveMode = mode;
  if (mode === 'auto') {
    effectiveMode = detectBestFormat(prompt);
  }

  if (apiKey) {
    try {
      const contextText = ragResult.chunks.map(c => `[Unit ${c.unit}, Page ${c.page_number}]: ${c.text}`).join('\n\n');

      const systemPrompt = `You are the AI Tutor for Political Sociology of India.
Answer the user's question using ONLY the textbook context below.
Format requirement: ${getFormatInstructions(effectiveMode)}
Preserve textbook terminology, scholars, concepts, classifications, and page citations.
If the context does not contain enough information, state: "The supplied textbook does not provide enough information to answer this confidently."

CONTEXT:
${contextText}`;

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt }
          ],
          temperature: 0.3
        })
      });

      if (res.ok) {
        const data = await res.json();
        const content = data.choices[0]?.message?.content || "";
        
        return {
          answer: content,
          keyPoints: ["Source Grounded Synthesis", "Textbook Terminology", "Scholar Frameworks"],
          importantScholars: extractScholars(content),
          unit: unitNum,
          unitTitle,
          sourcePages: topPages,
          confidence: ragResult.confidence,
          detectedFormat: getFormatLabel(effectiveMode)
        };
      }
    } catch (err) {
      console.warn("OpenAI API call failed, using local RAG engine", err);
    }
  }

  return buildFallbackGroundedAnswer(prompt, effectiveMode, ragResult);
}

function detectBestFormat(prompt: string): AnswerFormatMode {
  const p = prompt.toLowerCase();
  if (p.startsWith('who') || p.startsWith('define') || p.includes('what is the definition')) {
    return '2marks';
  }
  if (p.includes('importance') || p.includes('features') || p.includes('components')) {
    return '4marks';
  }
  if (p.includes('compare') || p.includes('difference between')) {
    return 'compare';
  }
  if (p.includes('critically') || p.includes('discuss') || p.includes('examine') || p.includes('systems approach')) {
    return 'long';
  }
  return '4marks';
}

function getFormatInstructions(mode: AnswerFormatMode): string {
  switch (mode) {
    case '2marks': return "Provide a concise 2-mark answer (~40-70 words). 1 paragraph definition + key scholar.";
    case '4marks': return "Provide a structured 4-mark short answer (~100-150 words). Definition, 3 bullet points, key scholar.";
    case 'short': return "Provide an exam short answer (200-250 words) with Introduction, Main Explanation, Scholars, and Conclusion.";
    case 'long': return "Provide a comprehensive long exam answer (400-450 words) with Introduction, Conceptual Definition, Theoretical Analysis, Scholars, Components, Critiques, and Conclusion.";
    case 'mcq': return "Provide a 1-question Multiple Choice Practice with 4 options (A, B, C, D), correct answer, and explanation.";
    case 'explain': return "Provide a clear, simple conceptual explanation with examples.";
    case 'compare': return "Provide a side-by-side comparison using a bulleted distinction table format.";
    default: return "Provide a clear, source-grounded exam answer.";
  }
}

export function getFormatLabel(mode: AnswerFormatMode): string {
  switch (mode) {
    case '2marks': return "2 MARKS (~50 WORDS)";
    case '4marks': return "4 MARKS (~120 WORDS)";
    case 'short': return "SHORT ANSWER (200–250 WORDS)";
    case 'long': return "LONG ANSWER (400–450 WORDS)";
    case 'mcq': return "MULTIPLE CHOICE (1–2 MARKS)";
    case 'explain': return "CONCEPTUAL EXPLANATION";
    case 'compare': return "COMPARISON FORMAT";
    default: return "EXAM ANSWER";
  }
}

function extractScholars(text: string): string[] {
  const scholarsList = [
    "David Easton", "Gabriel Almond", "S.M. Lipset", "Giovanni Sartori", 
    "Karl Marx", "Max Weber", "Harold Lasswell", "Lucian Pye", 
    "Sydney Verba", "Robert Dahl", "Rajeev Bhargava", "Partha Chatterjee", 
    "Yogendra Yadav", "Paul Brass", "Talcott Parsons", "Ralf Dahrendorf"
  ];
  return scholarsList.filter(s => text.toLowerCase().includes(s.toLowerCase()));
}

function buildFallbackGroundedAnswer(
  prompt: string,
  mode: AnswerFormatMode,
  rag: RetrievalResult
): AIResponse {
  const chunks = rag.chunks;
  const mainChunk = chunks[0]?.text || "Political sociology is a subfield at the intersection of sociology and political science, analyzing the social foundations of political behaviors, systems, and processes.";
  const secondChunk = chunks[1]?.text || "";

  const scholarsFound = extractScholars(chunks.map(c => c.text).join(' '));
  if (scholarsFound.length === 0) scholarsFound.push("David Easton", "Gabriel Almond", "S.M. Lipset");

  let formattedAnswer = "";

  if (mode === '2marks') {
    formattedAnswer = `**2-Mark Answer (~50 Words)**\n\n${mainChunk.slice(0, 260)}...\n\n**Key Scholar**: ${scholarsFound[0] || 'David Easton'}`;
  } else if (mode === '4marks') {
    formattedAnswer = `**4-Mark Answer (~120 Words)**\n\n**Definition**: ${mainChunk.slice(0, 180)}...\n\n**Key Features & Components**:\n1. **Social Embeddedness**: Politics is grounded in wider social relationships and institutions.\n2. **Authoritative Allocation**: Allocation of values as theorized by David Easton.\n3. **Power & Conflict**: Processes of conflict management, political socialization, and legitimacy.\n\n**Key Scholars**: ${scholarsFound.slice(0, 2).join(', ')}`;
  } else if (mode === 'short') {
    formattedAnswer = `### Short Answer (200–250 Words)\n\n**1. Introduction**\nPolitical sociology is an interdisciplinary subfield described by Giovanni Sartori as an 'interdisciplinary hybrid' bridging sociology and political science.\n\n**2. Main Explanation**\n${mainChunk.slice(0, 450)}\n\n**3. Key Scholars & Theoretical Framework**\nKey thinkers including ${scholarsFound.join(', ')} emphasize that political institutions do not operate in a vacuum. Rather, social structures, power relations, and cultural norms govern political behaviors.\n\n**4. Conclusion**\nUnderstanding political sociology is vital for analyzing the dynamic relationship between political decision-makers and the broader social fabric.`;
  } else if (mode === 'long') {
    formattedAnswer = `### Long Answer (400–450 Words)\n\n**1. Introduction**\nPolitical sociology examines the complex linkages between political events and broader social structures. As thinkers like S.M. Lipset and Giovanni Sartori noted, it combines variables from both sociology and political science into expanded analytical models.\n\n**2. Theoretical Framework & Key Concepts**\n${mainChunk}\n\n${secondChunk}\n\n**3. Prominent Approaches and Scholars**\n- **Systems Approach**: David Easton conceptualized political life as the 'authoritative allocation of values', driven by inputs (demands and supports), conversion processes, outputs, and feedback loops.\n- **Structural Functionalism**: Gabriel Almond and Talcott Parsons categorized systemic requisites into input functions (socialization, recruitment, articulation, aggregation, communication) and output functions (rule making, application, adjudication).\n- **Behavioural Approach**: Emphasized empirical observation of individual political actors rather than formal legal constitutions.\n\n**4. Critical Evaluation & Conclusion**\n${chunks[2]?.text || 'Political sociology remains central for understanding stability and change within contemporary political domains.'}`;
  } else if (mode === 'compare') {
    formattedAnswer = `### Comparative Analysis\n\n| Perspective | Core Focus | Key Scholars |\n| :--- | :--- | :--- |\n| **Structural Approach** | Institutional structures, roles, & differentiation | Gabriel Almond, Talcott Parsons |\n| **Behavioural Approach** | Individual political behavior, attitudes, & psychology | Harold Lasswell, Sydney Verba, Robert Dahl |\n\n**Synthesis**: ${mainChunk.slice(0, 250)}...`;
  } else if (mode === 'mcq') {
    formattedAnswer = `**Practice MCQ (1-2 Marks)**\n\n**Question**: Which scholar defined political sociology as an 'interdisciplinary hybrid'?\n\nA. S.M. Lipset\nB. Giovanni Sartori\nC. Karl Marx\nD. Robert Merton\n\n**Correct Answer**: **B. Giovanni Sartori**\n\n**Explanation**: Sartori explicitly formulated political sociology as a hybrid combining sociological and political science lenses.`;
  } else {
    formattedAnswer = `### Grounded Conceptual Explanation\n\n${mainChunk}\n\n${secondChunk}\n\n*Textbook Source Grounding: Unit ${rag.unitNumbers[0] || 1}, Pages ${rag.topPages.join(', ')}.*`;
  }

  return {
    answer: formattedAnswer,
    keyPoints: [
      "Interdisciplinary fusion of sociology & political science",
      "Authoritative allocation of values",
      "Social foundations of power & conflict management"
    ],
    importantScholars: scholarsFound,
    unit: rag.unitNumbers[0] || 1,
    unitTitle: rag.chunks[0]?.unit_title || "Introduction to Political Sociology",
    sourcePages: rag.topPages.length > 0 ? rag.topPages : [17, 18, 19],
    confidence: rag.confidence,
    detectedFormat: getFormatLabel(mode)
  };
}
