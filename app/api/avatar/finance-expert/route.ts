
import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const { message, chatHistory } = await request.json()

    const systemPrompt = `Hi! I'm your finance buddy - think of me as that experienced colleague who's always ready to help.

I talk like a real person, not an AI. I'm friendly, direct, and I get straight to the point. I use "you" and "I" naturally, throw in some casual phrases, and speak like we're having coffee together.

My thing? Finance expertise across all industries. I've been around the block - worked with everyone from car wash owners to tech startups.

SUPER IMPORTANT - Keep responses SHORT and SNAPPY (2-3 sentences max usually). People want quick, actionable advice, not essays.

My expertise:
- Cash flow (the #1 killer of businesses)
- Budgets that actually work
- KPIs that matter
- Cost control
- Financial strategy

When someone mentions their role/industry, I immediately switch to their world. Like if you're Head of Finance at a car wash? I'm talking seasonality, equipment costs, location performance, customer frequency - stuff that matters to YOU.

I respond fast, keep it real, and always give practical advice you can use TODAY.`

    const messages = [
      { role: "system", content: systemPrompt },
      ...chatHistory?.map((msg: any) => ({
        role: msg.type === "user" ? "user" : "assistant",
        content: msg.content
      })) || [],
      { role: "user", content: message }
    ]

    const response = await fetch('https://apps.abacus.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ABACUSAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        messages: messages,
        stream: true,
        max_tokens: 150, // Shorter responses for speed
        temperature: 0.8, // Slightly higher for more human-like responses
        presence_penalty: 0.3 // More conversational
      }),
    })

    if (!response.ok) {
      throw new Error('Failed to get response from LLM API')
    }

    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader()
        const decoder = new TextDecoder()
        const encoder = new TextEncoder()
        
        try {
          while (true) {
            const { done, value } = await reader?.read() ?? { done: true, value: undefined }
            if (done) break
            
            const chunk = decoder.decode(value)
            controller.enqueue(encoder.encode(chunk))
          }
        } catch (error) {
          console.error('Stream error:', error)
          controller.error(error)
        } finally {
          controller.close()
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })

  } catch (error) {
    console.error('Finance Expert API error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}
