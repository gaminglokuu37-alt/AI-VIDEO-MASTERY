import { getRepository } from '@/lib/db/repository';
import { AI_TOOLS_CATALOG } from '@/lib/db/seed-data';

export interface AiGenerationRequest {
  toolKey: string;
  inputs: Record<string, string>;
}

export interface AiGenerationResult {
  configured: boolean;
  setupRequired?: boolean;
  provider?: string;
  model?: string;
  output?: string;
  setupInstructions?: string[];
  error?: string;
}

function buildSystemPrompt(toolKey: string): string {
  const tool = AI_TOOLS_CATALOG.find((t) => t.key === toolKey);
  return `You are AI VIDEO MASTERY's senior creative director and AI prompt engineer.
Tool: ${tool?.title || toolKey}
Objective: ${tool?.description || 'Generate actionable, studio-ready creator output.'}
Produce structured, immediately usable output with clear headings and zero filler.`;
}

function buildUserPrompt(toolKey: string, inputs: Record<string, string>): string {
  const formatted = Object.entries(inputs)
    .filter(([, v]) => Boolean(v && v.trim()))
    .map(([k, v]) => `- ${k}: ${v.trim()}`)
    .join('\n');
  return `Generate output for tool "${toolKey}" using these parameters:\n${formatted || '- topic: General AI video creation'}`;
}

export async function runRealAiTool(req: AiGenerationRequest): Promise<AiGenerationResult> {
  const repo = getRepository();
  const creds = await repo.getAiRuntimeCredentials();

  if (creds.provider === 'unconfigured' || !creds.apiKey) {
    return {
      configured: false,
      setupRequired: true,
      setupInstructions: [
        'Open Admin Dashboard → AI & Monetization Config (or set GEMINI_API_KEY / OPENAI_API_KEY in web/.env.local).',
        'Select your provider (Google Gemini or OpenAI-compatible API) and paste your API key on the server.',
        'Save configuration and retry. AI Video Mastery never returns fake hardcoded AI output.',
      ],
    };
  }

  const systemPrompt = buildSystemPrompt(req.toolKey);
  const userPrompt = buildUserPrompt(req.toolKey, req.inputs);

  if (creds.provider === 'gemini') {
    const model = creds.model || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(creds.apiKey)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1400 },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      return {
        configured: true,
        provider: 'gemini',
        model,
        error: `Gemini API returned ${res.status}: ${errBody.slice(0, 240)}`,
      };
    }

    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n').trim();
    if (!text) {
      return { configured: true, provider: 'gemini', model, error: 'Gemini returned an empty response.' };
    }
    return { configured: true, provider: 'gemini', model, output: text };
  }

  // OpenAI-compatible provider
  const baseUrl = (creds.openaiBaseUrl || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = creds.model || 'gpt-4o-mini';
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${creds.apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    return {
      configured: true,
      provider: 'openai',
      model,
      error: `OpenAI-compatible API returned ${res.status}: ${errBody.slice(0, 240)}`,
    };
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const text = json.choices?.[0]?.message?.content?.trim();
  if (!text) {
    return { configured: true, provider: 'openai', model, error: 'Provider returned an empty response.' };
  }
  return { configured: true, provider: 'openai', model, output: text };
}
