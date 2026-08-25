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
  return {
    answer: "Rimmu couldn't reach the OpenAI AI service right now. Please verify your internet connection or check your OpenAI API key settings.",
    keyPoints: [],
    importantScholars: [],
    unit: 1,
    unitTitle: "AI Service Error",
    sourcePages: [],
    confidence: 0,
    detectedFormat: getFormatLabel(mode)
  };
}
