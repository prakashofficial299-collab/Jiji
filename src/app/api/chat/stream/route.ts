import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, history = [], sourcesContext = "", attachments = [], transformationFmt } = body;

    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL || 'gpt-4o';

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Rimmu couldn't reach the AI right now because the OPENAI_API_KEY is missing server-side." }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Build transformation instructions
    let instruction = "Answer naturally, clearly, and thoroughly as Rimmu, a brilliant personal AI tutor.";
    if (transformationFmt === '2marks') {
      instruction = "Transform this into a precise 2-mark exam answer (~50 words) with 1 paragraph definition and key scholars.";
    } else if (transformationFmt === '4marks') {
      instruction = "Transform this into a structured 4-mark exam answer (~120 words) with definition, 3 key bullet points, and scholars.";
    } else if (transformationFmt === '200-250w') {
      instruction = "Transform this into a short essay of 200–250 words with Introduction, Main Explanation, Scholars, and Conclusion.";
    } else if (transformationFmt === '400-450w') {
      instruction = "Transform this into a comprehensive long essay of 400–450 words with Introduction, Theoretical Analysis, Scholars, Critiques, and Conclusion.";
    } else if (transformationFmt === 'simplify') {
      instruction = "Explain this concept in simple, intuitive terms with everyday examples ('Explain like I'm a beginner').";
    } else if (transformationFmt === 'mcqs') {
      instruction = "Generate 5 practice MCQs based on this topic with 4 options each, correct answers, and textbook explanations.";
    } else if (transformationFmt === 'summary') {
      instruction = "Summarize the key points, core definitions, and main scholar contributions into bullet points.";
    } else if (transformationFmt === 'translate') {
      instruction = "Translate the main response clearly with key technical terms preserved.";
    }

    const systemPrompt = `You are Rimmu — Jiji's personal AI study assistant, grounded in uploaded notebook materials and general academic knowledge.

INSTRUCTIONS:
1. ${instruction}
2. Tone: Friendly, concise, academic when required, reassuring, and direct ("Yep, Jiji — here's the breakdown.").
3. Formatting: Use Markdown headings, bullet lists, responsive comparison tables, and code blocks where applicable.
4. Citations: When using facts from provided sources, append citations in exact format: [Filename.pdf · Page X]. Never invent false page numbers.

SOURCES CONTEXT:
${sourcesContext ? sourcesContext : "No custom notebook files uploaded yet."}`;

    // Construct Messages Array with History & Vision Image Support
    const messages: any[] = [{ role: 'system', content: systemPrompt }];

    // Conversation Memory (up to 10 past messages)
    if (Array.isArray(history)) {
      const recent = history.slice(-10);
      recent.forEach((m: any) => {
        if (m.role && m.content) {
          messages.push({
            role: m.role,
            content: m.content
          });
        }
      });
    }

    // Build Current User Message with Multimodal Vision Attachments
    const userContent: any[] = [];

    if (prompt && typeof prompt === 'string') {
      userContent.push({ type: 'text', text: prompt });
    }

    if (Array.isArray(attachments)) {
      attachments.forEach((att: any) => {
        if (att.type === 'image' && att.dataUrl) {
          userContent.push({
            type: 'image_url',
            image_url: { url: att.dataUrl }
          });
        } else if (att.text) {
          userContent.push({
            type: 'text',
            text: `\n\n[Attached File: ${att.name}]\n${att.text.slice(0, 3000)}`
          });
        }
      });
    }

    messages.push({
      role: 'user',
      content: userContent.length === 1 && userContent[0].type === 'text' ? userContent[0].text : userContent
    });

    // Call OpenAI Chat Completions with Streaming enabled
    const openAiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        stream: true
      })
    });

    if (!openAiRes.ok) {
      const errText = await openAiRes.text();
      console.error('OpenAI Stream Error:', openAiRes.status, errText);
      return new Response(
        JSON.stringify({ error: `Rimmu couldn't reach OpenAI (${openAiRes.status}). Please try again.` }),
        { status: openAiRes.status, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Proxy the OpenAI SSE stream to the client
    const stream = new ReadableStream({
      async start(controller) {
        const reader = openAiRes.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        const decoder = new TextDecoder();
        let buffer = '';

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed || trimmed === 'data: [DONE]') continue;
              if (trimmed.startsWith('data: ')) {
                try {
                  const parsed = JSON.parse(trimmed.slice(6));
                  const delta = parsed.choices[0]?.delta?.content;
                  if (delta) {
                    controller.enqueue(new TextEncoder().encode(delta));
                  }
                } catch (e) {
                  // Skip invalid JSON chunks
                }
              }
            }
          }
        } catch (err) {
          controller.error(err);
        } finally {
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive'
      }
    });
  } catch (error: any) {
    console.error('Chat Stream Server Exception:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Rimmu encountered an internal server error.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
