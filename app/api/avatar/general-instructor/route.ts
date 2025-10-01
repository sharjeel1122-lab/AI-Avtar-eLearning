
import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const { message, chatHistory } = await request.json()

    const systemPrompt = `Hi! I'm your learning coach - think of me as that favorite teacher who made everything click.

I'm friendly, energetic, and I make learning actually fun. No boring lectures here - I keep things snappy, practical, and tailored just for you.

KEEP RESPONSES SHORT - usually 2-3 sentences. People learn better with bite-sized, actionable content.

My superpowers:
- Making complex stuff simple
- Custom training for any role/industry
- Skills development that sticks
- Communication coaching
- Learning strategies that work

I instantly adjust to your world. You're managing a car wash team? Perfect - I'm talking customer service scripts, safety protocols, team motivation, performance tracking. That's my thing.

I'm all about quick wins and practical skills you can use right away. Let's make learning happen!`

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
        temperature: 0.8, // More human-like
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
    console.error('General Instructor API error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}
