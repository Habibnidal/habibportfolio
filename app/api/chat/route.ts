import { NextRequest, NextResponse } from 'next/server'
import { validateNavigationAction, type ChatbotNavigationAction } from '@/lib/chatbot-navigation'
import { buildPortfolioSystemPrompt } from '@/lib/chatbot-prompt'
import { checkRateLimit } from '@/lib/rate-limit'

export const runtime = 'nodejs'

interface IncomingChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface ParsedAiResponse {
  message: string
  action: ChatbotNavigationAction | null
}

type ProviderKind = 'openai' | 'groq' | 'openrouter' | 'gemini' | 'anthropic'

interface ProviderConfig {
  kind: ProviderKind
  apiKey: string
  model: string
  baseUrl?: string
}

const MAX_MESSAGES = 16
const MAX_USER_MESSAGE_LENGTH = 2000
const MAX_ASSISTANT_MESSAGE_LENGTH = 8000
const PROVIDER_TIMEOUT_MS = 25000

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  const realIp = request.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp
  return 'local-client'
}

function resolveProviderConfig(): ProviderConfig | null {
  const openAiKey = process.env.OPENAI_API_KEY?.trim()
  const openAiModel = process.env.OPENAI_MODEL?.trim()
  const openAiBaseUrl = process.env.OPENAI_BASE_URL?.trim()

  const groqKey = process.env.GROQ_API_KEY?.trim()
  const groqModel = process.env.GROQ_MODEL?.trim()

  if (openAiKey) {
    if (openAiKey.startsWith('gsk_') || openAiBaseUrl?.includes('groq.com')) {
      return {
        kind: 'groq',
        apiKey: openAiKey,
        model: openAiModel || groqModel || 'openai/gpt-oss-120b',
        baseUrl: openAiBaseUrl || 'https://api.groq.com/openai/v1',
      }
    }
    if (openAiKey.startsWith('sk-or-')) {
      return {
        kind: 'openrouter',
        apiKey: openAiKey,
        model: openAiModel || process.env.OPENROUTER_MODEL?.trim() || 'openai/gpt-4o-mini',
      }
    }
    if (openAiKey.startsWith('AIza')) {
      return {
        kind: 'gemini',
        apiKey: openAiKey,
        model: openAiModel || process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',
      }
    }
    if (openAiKey.startsWith('sk-ant-')) {
      return {
        kind: 'anthropic',
        apiKey: openAiKey,
        model: openAiModel || process.env.ANTHROPIC_MODEL?.trim() || 'claude-3-5-haiku-latest',
      }
    }
    return {
      kind: 'openai',
      apiKey: openAiKey,
      model: openAiModel || 'gpt-4o-mini',
      baseUrl: openAiBaseUrl,
    }
  }

  if (groqKey) {
    return {
      kind: 'groq',
      apiKey: groqKey,
      model: groqModel || openAiModel || 'openai/gpt-oss-120b',
      baseUrl: openAiBaseUrl || 'https://api.groq.com/openai/v1',
    }
  }

  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim()
  if (openRouterKey) {
    return {
      kind: 'openrouter',
      apiKey: openRouterKey,
      model: process.env.OPENROUTER_MODEL?.trim() || openAiModel || 'openai/gpt-4o-mini',
    }
  }

  const geminiKey = process.env.GEMINI_API_KEY?.trim()
  if (geminiKey) {
    return {
      kind: 'gemini',
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL?.trim() || openAiModel || 'gemini-2.5-flash',
    }
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY?.trim()
  if (anthropicKey) {
    return {
      kind: 'anthropic',
      apiKey: anthropicKey,
      model: process.env.ANTHROPIC_MODEL?.trim() || openAiModel || 'claude-3-5-haiku-latest',
    }
  }

  return null
}

function validateMessages(rawBody: Record<string, unknown>): IncomingChatMessage[] | null {
  const rawMessages =
    Array.isArray(rawBody.messages)
      ? rawBody.messages
      : typeof rawBody.message === 'string'
        ? [{ role: 'user', content: rawBody.message }]
        : null

  if (!rawMessages || rawMessages.length === 0) {
    return null
  }

  const trimmedSlice = rawMessages.slice(-MAX_MESSAGES)
  const sanitized: IncomingChatMessage[] = []

  for (const item of trimmedSlice) {
    if (!item || typeof item !== 'object') return null
    const record = item as Record<string, unknown>

    if (record.role !== 'user' && record.role !== 'assistant') {
      return null
    }
    if (typeof record.content !== 'string') {
      return null
    }

    const trimmed = record.content.trim()
    if (!trimmed) {
      return null
    }

    if (record.role === 'user' && trimmed.length > MAX_USER_MESSAGE_LENGTH) {
      return null
    }

    const content =
      record.role === 'assistant' && trimmed.length > MAX_ASSISTANT_MESSAGE_LENGTH
        ? trimmed.slice(0, MAX_ASSISTANT_MESSAGE_LENGTH)
        : trimmed

    sanitized.push({ role: record.role, content })
  }

  if (sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
    return null
  }

  return sanitized
}

function parseStructuredOutput(rawText: string): ParsedAiResponse {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  try {
    const parsed = JSON.parse(cleaned) as Record<string, unknown>
    const message =
      typeof parsed.message === 'string' && parsed.message.trim()
        ? parsed.message.trim()
        : cleaned

    const action = validateNavigationAction(parsed.action)
    return { message, action }
  } catch {
    // Fallback if model returned plain text instead of strict JSON
    return {
      message:
        cleaned ||
        "I'm here to help you explore Habib Nidal's projects, skills, and experience.",
      action: null,
    }
  }
}

async function callOpenAiCompatible(
  endpoint: string,
  config: ProviderConfig,
  systemPrompt: string,
  messages: IncomingChatMessage[],
  signal: AbortSignal,
): Promise<string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${config.apiKey}`,
  }

  if (config.kind === 'openrouter') {
    headers['HTTP-Referer'] = 'https://habibportfolio-five.vercel.app'
    headers['X-Title'] = 'Habib Nidal Portfolio Assistant'
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    signal,
    body: JSON.stringify({
      model: config.model,
      temperature: 0.4,
      max_tokens: 1400,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  })

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => '')
    throw new Error(`Provider HTTP ${response.status}: ${errorPayload.slice(0, 200)}`)
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const content = data.choices?.[0]?.message?.content
  if (!content) {
    throw new Error('Empty response from AI provider')
  }
  return content
}

async function callGemini(
  config: ProviderConfig,
  systemPrompt: string,
  messages: IncomingChatMessage[],
  signal: AbortSignal,
): Promise<string> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.model,
  )}:generateContent?key=${encodeURIComponent(config.apiKey)}`

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 650,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => '')
    throw new Error(`Gemini HTTP ${response.status}: ${errorPayload.slice(0, 200)}`)
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
  }
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!content) {
    throw new Error('Empty response from Gemini')
  }
  return content
}

async function callAnthropic(
  config: ProviderConfig,
  systemPrompt: string,
  messages: IncomingChatMessage[],
  signal: AbortSignal,
): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01',
    },
    signal,
    body: JSON.stringify({
      model: config.model,
      max_tokens: 650,
      temperature: 0.4,
      system: systemPrompt,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  })

  if (!response.ok) {
    const errorPayload = await response.text().catch(() => '')
    throw new Error(`Anthropic HTTP ${response.status}: ${errorPayload.slice(0, 200)}`)
  }

  const data = (await response.json()) as {
    content?: Array<{ type?: string; text?: string }>
  }
  const textBlock = data.content?.find((part) => part.type === 'text')?.text
  if (!textBlock) {
    throw new Error('Empty response from Anthropic')
  }
  return textBlock
}

async function generateAssistantReply(
  config: ProviderConfig,
  messages: IncomingChatMessage[],
): Promise<ParsedAiResponse> {
  const systemPrompt = buildPortfolioSystemPrompt()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS)

  try {
    let rawOutput: string

    if (config.kind === 'openai' || config.kind === 'groq') {
      const defaultBase =
        config.kind === 'groq'
          ? 'https://api.groq.com/openai/v1'
          : 'https://api.openai.com/v1'
      const rawBase = (config.baseUrl || defaultBase).replace(/\/+$/, '')
      const endpoint = rawBase.endsWith('/chat/completions')
        ? rawBase
        : `${rawBase}/chat/completions`
      rawOutput = await callOpenAiCompatible(
        endpoint,
        config,
        systemPrompt,
        messages,
        controller.signal,
      )
    } else if (config.kind === 'openrouter') {
      rawOutput = await callOpenAiCompatible(
        'https://openrouter.ai/api/v1/chat/completions',
        config,
        systemPrompt,
        messages,
        controller.signal,
      )
    } else if (config.kind === 'gemini') {
      rawOutput = await callGemini(config, systemPrompt, messages, controller.signal)
    } else {
      rawOutput = await callAnthropic(config, systemPrompt, messages, controller.signal)
    }

    return parseStructuredOutput(rawOutput)
  } finally {
    clearTimeout(timeout)
  }
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request)
  const rateLimit = checkRateLimit(clientIp)

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${rateLimit.retryAfterSeconds}s and try again.`,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateLimit.retryAfterSeconds),
        },
      },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 },
    )
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { error: 'Request body must be a JSON object.' },
      { status: 400 },
    )
  }

  const messages = validateMessages(body as Record<string, unknown>)
  if (!messages) {
    return NextResponse.json(
      {
        error: `Please provide 1 to ${MAX_MESSAGES} valid messages (user messages up to ${MAX_USER_MESSAGE_LENGTH} characters).`,
      },
      { status: 400 },
    )
  }

  const provider = resolveProviderConfig()
  if (!provider) {
    return NextResponse.json(
      {
        error:
          'AI assistant is not configured yet. Add OPENAI_API_KEY (or another supported provider key) to your environment variables.',
      },
      { status: 503 },
    )
  }

  try {
    const result = await generateAssistantReply(provider, messages)
    return NextResponse.json(
      {
        message: result.message,
        action: result.action,
      },
      {
        status: 200,
        headers: {
          'X-RateLimit-Remaining': String(rateLimit.remaining),
        },
      },
    )
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'AbortError'
    console.error(
      'Chatbot API error:',
      isTimeout ? 'Provider request timed out' : 'Upstream AI provider failure',
    )

    return NextResponse.json(
      {
        error: isTimeout
          ? 'The AI assistant took too long to respond. Please try again.'
          : 'Unable to reach the AI assistant right now. Please try again in a moment.',
      },
      { status: isTimeout ? 504 : 502 },
    )
  }
}
