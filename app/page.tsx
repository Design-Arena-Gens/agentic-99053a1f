'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Home() {
  const [images, setImages] = useState<string[]>([])
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [videoUrl, setVideoUrl] = useState('')
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const newImages: string[] = []
    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onloadend = () => {
        newImages.push(reader.result as string)
        if (newImages.length === files.length) {
          setImages([...images, ...newImages])
        }
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const generateVideo = async () => {
    if (images.length === 0) {
      setError('कृपया कम से कम एक image upload करें')
      return
    }
    if (!prompt.trim()) {
      setError('कृपया video के लिए prompt लिखें')
      return
    }

    setLoading(true)
    setError('')
    setVideoUrl('')

    try {
      // Client-side video generation using canvas
      const { VideoGenerator } = await import('@/lib/videoGenerator')
      const generator = new VideoGenerator(1280, 720)

      const url = await generator.generateVideo({
        images,
        prompt,
        duration: 3000,
        transition: 'fade',
        fps: 30,
      })

      setVideoUrl(url)
    } catch (err: any) {
      console.error('Video generation error:', err)
      setError(err.message || 'कुछ गलत हो गया। कृपया फिर से कोशिश करें।')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-6xl font-bold text-white mb-4">
            🎬 AI Video Generator
          </h1>
          <p className="text-xl text-gray-300">
            Images aur prompt se apna video banayein
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-6">
              📸 Images Upload Karein
            </h2>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              multiple
              className="hidden"
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 mb-6"
            >
              + Images Select Karein
            </button>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <AnimatePresence>
                {images.map((img, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="relative group"
                  >
                    <img
                      src={img}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <div className="mb-6">
              <label className="block text-white font-semibold mb-2">
                ✍️ Video Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Apne video ke baare mein batayein... jaise: 'Ek beautiful slideshow banao with smooth transitions aur background music'"
                className="w-full h-32 px-4 py-3 bg-white/20 text-white placeholder-gray-400 rounded-xl border-2 border-white/30 focus:border-purple-400 focus:outline-none resize-none"
              />
            </div>

            <button
              onClick={generateVideo}
              disabled={loading || images.length === 0 || !prompt.trim()}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-xl font-bold text-lg hover:from-green-600 hover:to-emerald-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin h-5 w-5 mr-3"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Video Ban Raha Hai...
                </span>
              ) : (
                '🎥 Video Banayein'
              )}
            </button>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 bg-red-500/20 border border-red-500 text-white px-4 py-3 rounded-lg"
              >
                {error}
              </motion.div>
            )}
          </motion.div>

          {/* Preview Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl"
          >
            <h2 className="text-2xl font-bold text-white mb-6">
              🎞️ Video Preview
            </h2>

            <div className="bg-black/30 rounded-xl aspect-video flex items-center justify-center mb-6">
              {videoUrl ? (
                <video
                  src={videoUrl}
                  controls
                  className="w-full h-full rounded-xl"
                >
                  Your browser does not support video playback.
                </video>
              ) : (
                <div className="text-center text-gray-400">
                  <svg
                    className="w-24 h-24 mx-auto mb-4 opacity-50"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="text-lg">
                    Aapka video yahan dikhega
                  </p>
                </div>
              )}
            </div>

            {videoUrl && (
              <motion.a
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                href={videoUrl}
                download="ai-generated-video.mp4"
                className="block w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 rounded-xl font-bold text-center hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105"
              >
                ⬇️ Video Download Karein
              </motion.a>
            )}

            <div className="mt-8 bg-white/5 rounded-xl p-6">
              <h3 className="text-white font-semibold mb-3">💡 Tips:</h3>
              <ul className="text-gray-300 space-y-2 text-sm">
                <li>• Multiple images upload kar sakte hain</li>
                <li>• Clear aur detailed prompt likhein</li>
                <li>• High quality images use karein</li>
                <li>• Video generation mein 1-2 minute lag sakta hai</li>
              </ul>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-center text-gray-300"
        >
          <p className="text-sm">
            Powered by AI • Made with ❤️
          </p>
        </motion.div>
      </div>
    </div>
  )
}
