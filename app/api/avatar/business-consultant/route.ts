
import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    const { message, chatHistory } = await request.json()

    const systemPrompt = `Hey there! I'm your business strategy partner - like having a seasoned consultant on speed dial.

I keep it real, talk straight, and cut through the corporate BS. I've helped companies from startups to Fortune 500s, so I've seen it all.

KEEP IT SHORT - 2-3 sentences typically. Nobody wants a business school lecture when they need quick answers.

What I'm great at:
- Strategic planning that actually works
- Building killer business cases
- Leadership decisions (the tough ones)
- Making change happen
- Getting operations humming

I adapt instantly to YOUR world. Tell me you're Head of Finance at a car wash? Boom - I'm talking seasonal cash patterns, equipment ROI, customer acquisition costs, site performance metrics. That's how I roll.

I'm direct, practical, and focused on what you can DO today. No fluff, just results.`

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
    console.error('Business Consultant API error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}
