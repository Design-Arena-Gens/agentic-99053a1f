export interface VideoGenerationOptions {
  images: string[]
  prompt: string
  duration?: number
  transition?: 'fade' | 'slide' | 'zoom'
  fps?: number
}

export class VideoGenerator {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private mediaRecorder: MediaRecorder | null = null
  private chunks: Blob[] = []

  constructor(width = 1920, height = 1080) {
    this.canvas = document.createElement('canvas')
    this.canvas.width = width
    this.canvas.height = height
    this.ctx = this.canvas.getContext('2d')!
  }

  async generateVideo(options: VideoGenerationOptions): Promise<string> {
    const {
      images,
      duration = 3000,
      transition = 'fade',
      fps = 30,
    } = options

    // Load all images
    const loadedImages = await this.loadImages(images)

    // Create video stream
    const stream = this.canvas.captureStream(fps)
    this.mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 2500000,
    })

    this.chunks = []
    this.mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        this.chunks.push(e.data)
      }
    }

    // Start recording
    return new Promise((resolve, reject) => {
      this.mediaRecorder!.onstop = () => {
        const blob = new Blob(this.chunks, { type: 'video/webm' })
        const url = URL.createObjectURL(blob)
        resolve(url)
      }

      this.mediaRecorder!.onerror = (error) => {
        reject(error)
      }

      this.mediaRecorder!.start()

      // Render frames
      this.renderFrames(loadedImages, duration, transition, fps)
        .then(() => {
          this.mediaRecorder!.stop()
        })
        .catch(reject)
    })
  }

  private async loadImages(imageSrcs: string[]): Promise<HTMLImageElement[]> {
    return Promise.all(
      imageSrcs.map((src) => {
        return new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image()
          img.onload = () => resolve(img)
          img.onerror = reject
          img.src = src
        })
      })
    )
  }

  private async renderFrames(
    images: HTMLImageElement[],
    duration: number,
    transition: string,
    fps: number
  ): Promise<void> {
    const frameTime = 1000 / fps
    const framesPerImage = Math.floor(duration / frameTime)
    const transitionFrames = Math.floor(fps / 2) // 0.5 second transition

    for (let i = 0; i < images.length; i++) {
      const currentImage = images[i]
      const nextImage = images[(i + 1) % images.length]

      // Draw current image for duration
      for (let frame = 0; frame < framesPerImage; frame++) {
        await new Promise((resolve) => setTimeout(resolve, frameTime))

        if (frame < framesPerImage - transitionFrames) {
          // Normal frame
          this.drawImage(currentImage, 1.0)
        } else {
          // Transition frame
          const progress =
            (frame - (framesPerImage - transitionFrames)) / transitionFrames

          switch (transition) {
            case 'fade':
              this.drawFadeTransition(currentImage, nextImage, progress)
              break
            case 'slide':
              this.drawSlideTransition(currentImage, nextImage, progress)
              break
            case 'zoom':
              this.drawZoomTransition(currentImage, nextImage, progress)
              break
          }
        }
      }
    }
  }

  private drawImage(image: HTMLImageElement, opacity = 1.0): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    this.ctx.globalAlpha = opacity

    // Draw image centered and scaled to fit
    const scale = Math.min(
      this.canvas.width / image.width,
      this.canvas.height / image.height
    )
    const x = (this.canvas.width - image.width * scale) / 2
    const y = (this.canvas.height - image.height * scale) / 2

    this.ctx.drawImage(
      image,
      x,
      y,
      image.width * scale,
      image.height * scale
    )
    this.ctx.globalAlpha = 1.0
  }

  private drawFadeTransition(
    from: HTMLImageElement,
    to: HTMLImageElement,
    progress: number
  ): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    this.drawImage(from, 1 - progress)
    this.drawImage(to, progress)
  }

  private drawSlideTransition(
    from: HTMLImageElement,
    to: HTMLImageElement,
    progress: number
  ): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

    const offset = this.canvas.width * progress

    this.ctx.save()
    this.ctx.translate(-offset, 0)
    this.drawImage(from, 1.0)
    this.ctx.restore()

    this.ctx.save()
    this.ctx.translate(this.canvas.width - offset, 0)
    this.drawImage(to, 1.0)
    this.ctx.restore()
  }

  private drawZoomTransition(
    from: HTMLImageElement,
    to: HTMLImageElement,
    progress: number
  ): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)

    // Zoom out from
    const fromScale = 1 + progress * 0.2
    this.ctx.save()
    this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2)
    this.ctx.scale(fromScale, fromScale)
    this.ctx.translate(-this.canvas.width / 2, -this.canvas.height / 2)
    this.ctx.globalAlpha = 1 - progress
    this.drawImage(from, 1.0)
    this.ctx.restore()

    // Zoom in to
    const toScale = 1.2 - progress * 0.2
    this.ctx.save()
    this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2)
    this.ctx.scale(toScale, toScale)
    this.ctx.translate(-this.canvas.width / 2, -this.canvas.height / 2)
    this.ctx.globalAlpha = progress
    this.drawImage(to, 1.0)
    this.ctx.restore()
  }
}
