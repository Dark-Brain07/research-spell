import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json();

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_GROK_API_KEY}`,
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: 'You are a helpful research assistant. Provide detailed, accurate, and well-structured research responses. Format your responses in markdown with clear sections, bullet points, and citations where applicable.'
          },
          {
            role: 'user',
            content: query
          }
        ],
        model: 'grok-beta',
        stream: false,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Grok API Error:', errorData);
      return NextResponse.json(
        { error: 'Failed to get research from Grok AI' },
        { status: response.status }
      );
    }

    const data = await response.json();
    const researchContent = data.choices[0]?.message?.content || '';

    return NextResponse.json({
      content: researchContent,
      model: 'grok-beta',
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Research API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
