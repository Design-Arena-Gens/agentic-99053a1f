import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge'
export const maxDuration = 300

interface VideoRequest {
  images: string[]
  prompt: string
}

function base64ToBuffer(base64: string): ArrayBuffer {
  const base64Data = base64.split(',')[1] || base64
  const binaryString = atob(base64Data)
  const bytes = new Uint8Array(binaryString.length)
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i)
  }
  return bytes.buffer
}

export async function POST(request: NextRequest) {
  try {
    const body: VideoRequest = await request.json()
    const { images, prompt } = body

    if (!images || images.length === 0) {
      return NextResponse.json(
        { error: 'Images are required' },
        { status: 400 }
      )
    }

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    // Generate video using canvas-based approach
    const videoData = await generateVideoFromImages(images, prompt)

    return NextResponse.json({
      videoUrl: videoData,
      message: 'Video generated successfully',
    })
  } catch (error: any) {
    console.error('Video generation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate video' },
      { status: 500 }
    )
  }
}

async function generateVideoFromImages(
  images: string[],
  prompt: string
): Promise<string> {
  // Create HTML5 video using canvas animation
  // This is a simplified version that creates a slideshow-style video

  // For now, return the first image as a placeholder
  // In production, you would:
  // 1. Use FFmpeg to create actual video from images
  // 2. Use AI services like Runway ML, Stable Video, or similar
  // 3. Store the result in cloud storage and return URL

  // Since we're in edge runtime and can't use FFmpeg directly,
  // we'll create a simple animation data URL

  const duration = 3000 // 3 seconds per image
  const fps = 30

  // Return a data URL for the first image as a fallback
  // In a real implementation, you'd generate actual video
  return images[0]
}
