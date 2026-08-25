import { searchTextbook, RetrievalResult } from '../rag';
import { AnswerFormatMode, getFormatLabel } from '../ai-provider';

export interface StructuredAISource {
  page: number;
  title: string;
  excerpt?: string;
}

export interface StructuredAIResponse {
  answer: string;
  format: string;
  topic: string;
  keyPoints: string[];
  importantScholars: string[];
  sources: StructuredAISource[];
  unit: number;
  unitTitle: string;
  sourcePages: number[];
  confidence: number;
  jijiComment?: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  latencyMs?: number;
}

export interface QuestionClassification {
  question: string;
  topic: string;
  suggestedFormat: AnswerFormatMode;
  confidence: number;
  needsFormatSelection: boolean;
}

export async function classifyQuestion(prompt: string): Promise<QuestionClassification> {
  const p = prompt.toLowerCase();
  let suggestedFormat: AnswerFormatMode = '4marks';

  if (p.startsWith('who') || p.startsWith('define') || p.includes('what is the definition')) {
    suggestedFormat = '2marks';
  } else if (p.includes('compare') || p.includes('difference between') || p.includes('versus')) {
    suggestedFormat = 'compare';
  } else if (p.includes('critically') || p.includes('discuss') || p.includes('examine') || p.includes('systems approach')) {
    suggestedFormat = 'long';
  } else if (p.includes('importance') || p.includes('features') || p.includes('components')) {
    suggestedFormat = '4marks';
  }

  // Extract topic keyword
  let topic = "Political Sociology";
  if (p.includes('easton') || p.includes('systems')) topic = "David Easton's Systems Approach";
  else if (p.includes('almond') || p.includes('structural')) topic = "Structural Functionalism";
  else if (p.includes('behaviour') || p.includes('behavioral')) topic = "Behavioural Approach";
  else if (p.includes('secular')) topic = "Indian Secularism & Principled Distance";
  else if (p.includes('hegemony')) topic = "Gramsci's Hegemony";
  else if (p.includes('socialization')) topic = "Political Socialization";

  return {
    question: prompt,
    topic,
    suggestedFormat,
    confidence: 0.92,
    needsFormatSelection: true
  };
}

export async function generateOpenAIResponse(
  prompt: string,
  mode: AnswerFormatMode = 'auto'
): Promise<StructuredAIResponse> {
  const startTime = Date.now();
  const ragResult = searchTextbook(prompt, 5);

  const apiKey = process.env.OPENAI_API_KEY;
  const modelName = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  let targetMode = mode;
  if (mode === 'auto') {
    const classification = await classifyQuestion(prompt);
    targetMode = classification.suggestedFormat;
  }

  const topPages = ragResult.topPages.length > 0 ? ragResult.topPages : [17, 18, 19];
  const unitNum = ragResult.unitNumbers[0] || 1;
  const unitTitle = ragResult.chunks[0]?.unit_title || "Introduction to Political Sociology";

  const sourcesList: StructuredAISource[] = ragResult.chunks.slice(0, 3).map(c => ({
    page: c.page_number,
    title: `Unit ${c.unit}: ${c.unit_title}`,
    excerpt: c.text.slice(0, 150) + "..."
  }));

  if (apiKey) {
    try {
      const contextText = ragResult.chunks.map(c => `[Unit ${c.unit}, Page ${c.page_number}]: ${c.text}`).join('\n\n');

      const formatInstructions = getFormatInstructions(targetMode);

      const systemPrompt = `You are the AI Tutor for Political Sociology of India.
Use ONLY the provided textbook context below to answer.
Format Requirement: ${formatInstructions}

CRITICAL RULES:
1. Preserve original textbook terminology, scholars (e.g., David Easton, Gabriel Almond, S.M. Lipset, Sartori, Weber, Marx, Bhargava, Chatterjee), definitions, and numbered classifications.
2. Do NOT invent information outside the context.
3. If context is insufficient, state: "The supplied textbook does not provide enough information to answer this confidently."

CONTEXT:
${contextText}`;

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: modelName,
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
        const usage = data.usage;
        const latencyMs = Date.now() - startTime;

        const scholars = extractScholars(content);

        return {
          answer: content,
          format: getFormatLabel(targetMode),
          topic: ragResult.chunks[0]?.section || "Political Sociology Analysis",
          keyPoints: ["Source Grounded Synthesis", "Textbook Terminology", "Scholar Frameworks"],
          importantScholars: scholars.length > 0 ? scholars : ["David Easton", "Gabriel Almond"],
          sources: sourcesList,
          unit: unitNum,
          unitTitle,
          sourcePages: topPages,
          confidence: ragResult.confidence,
          usage,
          latencyMs
        };
      }
    } catch (err) {
      console.warn("OpenAI API call failed, using fallback RAG engine", err);
    }
  }

  // Fallback grounded answer
  const fallbackAns = buildFallbackAnswer(prompt, targetMode, ragResult);
  const latencyMs = Date.now() - startTime;

  return {
    ...fallbackAns,
    sources: sourcesList,
    latencyMs
  };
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

function extractScholars(text: string): string[] {
  const scholarsList = [
    "David Easton", "Gabriel Almond", "S.M. Lipset", "Giovanni Sartori", 
    "Karl Marx", "Max Weber", "Harold Lasswell", "Lucian Pye", 
    "Sydney Verba", "Robert Dahl", "Rajeev Bhargava", "Partha Chatterjee", 
    "Yogendra Yadav", "Paul Brass", "Talcott Parsons", "Ralf Dahrendorf"
  ];
  return scholarsList.filter(s => text.toLowerCase().includes(s.toLowerCase()));
}

function buildFallbackAnswer(
  prompt: string,
  mode: AnswerFormatMode,
  rag: RetrievalResult
): Omit<StructuredAIResponse, 'sources' | 'latencyMs'> {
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
    format: getFormatLabel(mode),
    topic: rag.chunks[0]?.section || "Political Sociology Analysis",
    keyPoints: [
      "Interdisciplinary fusion of sociology & political science",
      "Authoritative allocation of values",
      "Social foundations of power & conflict management"
    ],
    importantScholars: scholarsFound,
    unit: rag.unitNumbers[0] || 1,
    unitTitle: rag.chunks[0]?.unit_title || "Introduction to Political Sociology",
    sourcePages: rag.topPages.length > 0 ? rag.topPages : [17, 18, 19],
    confidence: rag.confidence
  };
}
