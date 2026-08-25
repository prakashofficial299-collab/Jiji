import { searchTextbook, RetrievalResult } from './rag';

export interface AIResponse {
  answer: string;
  keyPoints: string[];
  importantScholars: string[];
  unit: number;
  unitTitle: string;
  sourcePages: number[];
  confidence: number;
  jijiComment?: string;
}

export async function generateGroundedAnswer(
  prompt: string,
  mode: 'simple' | 'short' | 'long' | 'mcq' | 'points' | 'newbie' | 'notes' | 'general' = 'general'
): Promise<AIResponse> {
  const ragResult = searchTextbook(prompt, 4);

  const topPages = ragResult.topPages.length > 0 ? ragResult.topPages : [17, 18, 19];
  const unitNum = ragResult.unitNumbers[0] || 1;
  const unitTitle = ragResult.chunks[0]?.unit_title || "Introduction to Political Sociology";

  // Check if OPENAI_API_KEY is configured in process.env
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey) {
    try {
      const contextText = ragResult.chunks.map(c => `[Unit ${c.unit}, Page ${c.page_number}]: ${c.text}`).join('\n\n');

      const systemPrompt = `You are the AI Tutor for Political Sociology of India.
Use ONLY the provided textbook context below to answer. Preserve terminology, scholars, concepts, classifications, and page citations.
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
          confidence: ragResult.confidence
        };
      }
    } catch (err) {
      console.warn("OpenAI API call failed, falling back to RAG synthesis", err);
    }
  }

  // Fallback grounded synthesis using retrieved chunks
  return buildFallbackGroundedAnswer(prompt, mode, ragResult);
}

function extractScholars(text: string): string[] {
  const scholarsList = ["David Easton", "Gabriel Almond", "S.M. Lipset", "Giovanni Sartori", "Karl Marx", "Max Weber", "Harold Lasswell", "Lucian Pye", "Sydney Verba", "Robert Dahl", "Rajeev Bhargava", "Partha Chatterjee", "Yogendra Yadav"];
  return scholarsList.filter(s => text.toLowerCase().includes(s.toLowerCase()));
}

function buildFallbackGroundedAnswer(
  prompt: string,
  mode: string,
  rag: RetrievalResult
): AIResponse {
  const chunks = rag.chunks;
  const mainChunk = chunks[0]?.text || "Political sociology is a subfield at the intersection of sociology and political science, analyzing the social foundations of political behaviors, systems, and processes.";

  const scholarsFound = extractScholars(chunks.map(c => c.text).join(' '));
  if (scholarsFound.length === 0) scholarsFound.push("David Easton", "Gabriel Almond", "S.M. Lipset");

  let formattedAnswer = "";

  if (mode === 'simple' || mode === 'newbie') {
    formattedAnswer = `### Simple Breakdown\n\n${mainChunk}\n\n**In plain terms**: Politics and society continuously shape each other. Society provides the social structures (family, religion, class), and politics provides the authoritative decisions.`;
  } else if (mode === 'short') {
    formattedAnswer = `### Short Exam Answer (200–250 Words)\n\n**1. Introduction**\nPolitical sociology is an interdisciplinary subfield described by Giovanni Sartori as an 'interdisciplinary hybrid' bridging sociology and political science.\n\n**2. Main Explanation**\n${mainChunk.slice(0, 450)}\n\n**3. Key Scholars & Theoretical Framework**\nKey thinkers including ${scholarsFound.join(', ')} emphasize that political institutions do not operate in a vacuum. Rather, social structures, power relations, and cultural norms govern political behaviors.\n\n**4. Conclusion**\nUnderstanding political sociology is vital for analyzing the dynamic relationship between political decision-makers and the broader social fabric.`;
  } else if (mode === 'long') {
    formattedAnswer = `### Long Exam Answer (400–450 Words)\n\n**1. Introduction**\nPolitical sociology examines the complex linkages between political events and broader social structures. As thinkers like S.M. Lipset and Giovanni Sartori noted, it combines variables from both sociology and political science into expanded analytical models.\n\n**2. Theoretical Framework & Key Concepts**\n${mainChunk}\n\n${chunks[1]?.text || ''}\n\n**3. Prominent Approaches and Scholars**\n- **Systems Approach**: David Easton conceptualized political life as the 'authoritative allocation of values', driven by inputs (demands and supports), conversion processes, outputs, and feedback loops.\n- **Structural Functionalism**: Gabriel Almond and Talcott Parsons categorized systemic requisites into input functions (socialization, articulation, aggregation, communication) and output functions (rule making, application, adjudication).\n- **Behavioural Approach**: Emphasized empirical observation of individual political actors rather than formal legal constitutions.\n\n**4. Critical Evaluation & Conclusion**\n${chunks[2]?.text || 'Political sociology remains central for understanding stability and change within contemporary political domains.'}`;
  } else if (mode === 'points') {
    formattedAnswer = `### Key Textbook Points\n\n- **Core Definition**: Study of the interrelationship between society and polity.\n- **Primary Source**: Political Sociology of India, Unit ${rag.unitNumbers[0] || 1}.\n- **Central Focus**: Power relations, social bases of conflict, political socialization, and institutional legitimacy.\n- **Key Scholars**: ${scholarsFound.join(', ')}.`;
  } else {
    formattedAnswer = `### Grounded Synthesis\n\n${mainChunk}\n\n${chunks[1]?.text || ''}\n\n*Source Grounding: Political Sociology of India, Unit ${rag.unitNumbers[0] || 1}, Pages ${rag.topPages.join(', ')}.*`;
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
    confidence: rag.confidence
  };
}
