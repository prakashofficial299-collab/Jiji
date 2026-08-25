import { searchNotebookSources, SourceChunk, ChatMessage, ChatCitation } from '../notebook-engine';

export interface NotebookAIResponse {
  answer: string;
  citations: ChatCitation[];
  keyPoints: string[];
  suggestedFollowups: string[];
}

export async function chatWithNotebook(
  notebookId: string,
  query: string,
  history: ChatMessage[] = [],
  activeSourceIds: string[] = [],
  transformationFmt?: string
): Promise<NotebookAIResponse> {
  // 1. Retrieve relevant source passages
  const retrievedChunks = searchNotebookSources(notebookId, query, activeSourceIds, 4);

  const citations: ChatCitation[] = retrievedChunks.map(c => ({
    sourceId: c.source_id,
    filename: c.filename,
    pageNumber: c.page_number,
    section: c.section || (c.unit ? `Unit ${c.unit}` : undefined),
    excerpt: c.text.slice(0, 160) + "..."
  }));

  const apiKey = process.env.OPENAI_API_KEY;
  const modelName = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  if (apiKey) {
    try {
      const contextText = retrievedChunks.map(c => `[Source: ${c.filename}, Page ${c.page_number}]:\n${c.text}`).join('\n\n---\n\n');

      let instruction = "Provide a warm, human, clear, and well-structured answer explaining the concept naturally like a brilliant private tutor.";
      if (transformationFmt === '2marks') {
        instruction = "Transform this topic into a concise 2-mark exam answer (~40-70 words). 1 paragraph definition + key scholar.";
      } else if (transformationFmt === '4marks') {
        instruction = "Transform this topic into a structured 4-mark exam answer (~100-150 words). Definition, 3 core features, and key scholars.";
      } else if (transformationFmt === '200-250w') {
        instruction = "Transform this topic into a short answer essay of 200–250 words with Introduction, Main Points, Scholars, and Conclusion.";
      } else if (transformationFmt === '400-450w') {
        instruction = "Transform this topic into a comprehensive long answer essay of 400–450 words with Introduction, Conceptual Analysis, Major Thinkers, Critiques, and Conclusion.";
      } else if (transformationFmt === 'simplify') {
        instruction = "Explain this concept in extremely simple, intuitive terms with everyday real-world examples ('Explain like I'm new to this').";
      } else if (transformationFmt === 'mcqs') {
        instruction = "Generate 5 Multiple Choice Questions (MCQs) based on this topic with 4 options each, correct answers, and textbook explanations.";
      } else if (transformationFmt === 'summary') {
        instruction = "Summarize the key points, core definitions, and main scholar contributions in bullet point format.";
      }

      const systemPrompt = `You are the AI Notebook Tutor for JUSTCHILLJIJI.
Your job is to answer questions strictly grounded in the user's uploaded sources provided below.

INSTRUCTIONS:
1. ${instruction}
2. Ground your facts strictly in the provided sources. Do not invent information or page numbers.
3. If the sources do not contain enough information, state: "I couldn't find enough information about this in your uploaded sources."

PROVIDED SOURCES:
${contextText}`;

      // Build conversation history messages (up to last 6 messages)
      const apiMessages: any[] = [{ role: 'system', content: systemPrompt }];
      
      const recentHistory = history.slice(-6);
      recentHistory.forEach(m => {
        apiMessages.push({
          role: m.role,
          content: m.content
        });
      });

      apiMessages.push({ role: 'user', content: query });

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: modelName,
          messages: apiMessages,
          temperature: 0.35
        })
      });

      if (res.ok) {
        const data = await res.json();
        const content = data.choices[0]?.message?.content || "";

        return {
          answer: content,
          citations,
          keyPoints: ["Source Grounded Analysis", "Textbook Framework", "Scholarly Concepts"],
          suggestedFollowups: [
            "Why is this important?",
            "Give me a 4-mark version",
            "Expand to 200–250 words",
            "Generate 5 MCQs on this"
          ]
        };
      }
    } catch (err) {
      console.warn("OpenAI API call failed in Notebook AI, using grounded fallback", err);
    }
  }

  // Grounded fallback answer generator
  return buildFallbackNotebookResponse(query, retrievedChunks, citations, transformationFmt);
}

function buildFallbackNotebookResponse(
  query: string,
  chunks: SourceChunk[],
  citations: ChatCitation[],
  fmt?: string
): NotebookAIResponse {
  return {
    answer: "Rimmu couldn't reach the OpenAI AI service right now. Please verify your internet connection or check your OpenAI API key settings.",
    citations: [],
    keyPoints: [],
    suggestedFollowups: []
  };
}
