import { NextRequest } from 'next/server';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, history = [], sourcesContext = "", attachments = [], transformationFmt } = body;

    console.log('[API/CHAT/STREAM REQUEST]', {
      userMessage: prompt,
      attachmentsCount: Array.isArray(attachments) ? attachments.length : 0,
      transformationFmt: transformationFmt || 'normal',
      sourcesProvided: !!sourcesContext
    });

    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL || 'gpt-4o';

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Rimmu couldn't reach the AI right now because the OPENAI_API_KEY is missing server-side." }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    let formatInstruction = "Answer naturally and directly as Rimmu, Jiji's friendly personal AI assistant.";
    if (transformationFmt === '2marks') {
      formatInstruction = "Transform this topic into a concise 2-mark exam answer (~50 words) with key definitions.";
    } else if (transformationFmt === '4marks') {
      formatInstruction = "Transform this topic into a structured 4-mark exam answer (~120 words) with 3 main bullet points.";
    } else if (transformationFmt === '200-250w') {
      formatInstruction = "Transform this topic into a short answer essay of 200–250 words.";
    } else if (transformationFmt === '400-450w') {
      formatInstruction = "Transform this topic into a comprehensive long essay of 400–450 words.";
    } else if (transformationFmt === 'simplify') {
      formatInstruction = "Explain this concept in simple terms with everyday examples ('Explain like I'm a beginner').";
    } else if (transformationFmt === 'mcqs') {
      formatInstruction = "Generate 5 practice MCQs with 4 options each, correct answers, and explanations.";
    } else if (transformationFmt === 'summary') {
      formatInstruction = "Summarize the key points into bullet points.";
    }

    const systemPrompt = `You are Rimmu, Jiji's personal AI assistant.

INSTRUCTIONS:
1. Answer the user's actual question naturally, directly, and conversationally.
2. If the user says "hi", "hello", or greets you, greet them warmly (e.g., "Hey Jiji 👋 What are we working on?").
3. If the user asks a casual question, joke, math problem, or general question, answer directly without forcing academic or textbook formatting.
4. When uploaded source context is provided below AND the user is specifically asking about their documents or textbook topics, use those sources as the primary basis and include citations in the exact format [Filename.pdf · Page X].
5. Never invent false page numbers or pretend to have sources that were not provided.
6. ${formatInstruction}

${sourcesContext ? `PROVIDED SOURCE CONTEXT:\n${sourcesContext}` : ''}`;

    const messages: any[] = [{ role: 'system', content: systemPrompt }];

    // Add conversation history
    if (Array.isArray(history)) {
      const recent = history.slice(-8);
      recent.forEach((m: any) => {
        if (m.role && m.content && typeof m.content === 'string') {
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

    const openAiRes = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.5,
        stream: true
      })
    });

    if (!openAiRes.ok) {
      const errText = await openAiRes.text();
      console.error('OpenAI Stream Error:', openAiRes.status, errText);
      return new Response(
        JSON.stringify({ error: `Rimmu couldn't reach OpenAI (${openAiRes.status}).` }),
        { status: openAiRes.status, headers: { 'Content-Type': 'application/json' } }
      );
    }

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
                  // Skip invalid JSON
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
