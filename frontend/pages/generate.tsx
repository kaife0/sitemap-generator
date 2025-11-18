import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { motion } from 'framer-motion'
import { ArrowLeft, Zap, CheckCircle, AlertCircle, Clock } from 'lucide-react'
import Link from 'next/link'
import { io, Socket } from 'socket.io-client'

interface JobStatus {
  jobId: string
  status: string
  progress: number
  pagesFound: number
  elapsed: number
  logs?: string
  sitemapId?: string
}

const GeneratePage = () => {
  const router = useRouter()
  const { jobId } = router.query
  const [jobStatus, setJobStatus] = useState<JobStatus | null>(null)
  const [socket, setSocket] = useState<Socket | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!jobId) return

    // Initialize socket connection
    const newSocket = io(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/jobs`, {
      transports: ['websocket'],
    })

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket')
      // Subscribe to job updates
      newSocket.emit('subscribe', { jobId })
    })

    newSocket.on('progress', (data) => {
      console.log('Progress update:', data)
      setJobStatus(prev => ({
        ...prev,
        progress: data.progress,
        status: data.status,
        pagesFound: data.data?.pagesFound || prev?.pagesFound || 0,
      }))
    })

    newSocket.on('complete', (data) => {
      console.log('Job completed:', data)
      setJobStatus(prev => ({
        ...prev,
        status: 'COMPLETED',
        progress: 100,
        sitemapId: data.sitemapId,
      }))
      
      // Redirect to results page after a short delay
      setTimeout(() => {
        router.push(`/results/${data.sitemapId}`)
      }, 2000)
    })

    newSocket.on('error', (data) => {
      console.error('Job error:', data)
      setError(data.error)
      setJobStatus(prev => ({
        ...prev,
        status: 'FAILED',
      }))
    })

    setSocket(newSocket)

    // Fallback: Poll for status if WebSocket fails
    const pollInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/crawl/status/${jobId}`)
        const data = await response.json()
        setJobStatus(data)
        
        if (data.status === 'COMPLETED') {
          clearInterval(pollInterval)
          router.push(`/results/${data.sitemapId}`)
        } else if (data.status === 'FAILED') {
          clearInterval(pollInterval)
          setError('Crawl job failed')
        }
      } catch (err) {
        console.error('Error polling status:', err)
      }
    }, 2000)

    return () => {
      newSocket.disconnect()
      clearInterval(pollInterval)
    }
  }, [jobId, router])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="w-8 h-8 text-green-500" />
      case 'FAILED':
        return <AlertCircle className="w-8 h-8 text-red-500" />
      case 'PROCESSING':
        return <Zap className="w-8 h-8 text-blue-500 animate-pulse" />
      default:
        return <Clock className="w-8 h-8 text-gray-500" />
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'Preparing to crawl...'
      case 'PROCESSING':
        return 'Crawling your website...'
      case 'COMPLETED':
        return 'Sitemap generated successfully!'
      case 'FAILED':
        return 'Crawl failed'
      default:
        return 'Processing...'
    }
  }

  const formatElapsedTime = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000)
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    
    if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`
    }
    return `${remainingSeconds}s`
  }

  return (
    <>
      <Head>
        <title>Generating Sitemap - SwiftSitemap</title>
        <meta name="description" content="Generating your sitemap..." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <Link href="/" className="flex items-center text-gray-600 hover:text-gray-900">
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back to Home
              </Link>
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <div className="ml-3">
                  <h1 className="text-xl font-bold text-gray-900">SwiftSitemap</h1>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="mb-8">
                {jobStatus && getStatusIcon(jobStatus.status)}
              </div>

              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                {jobStatus ? getStatusText(jobStatus.status) : 'Starting crawl...'}
              </h1>

              {jobStatus && (
                <div className="space-y-6">
                  {/* Progress Bar */}
                  <div className="w-full max-w-md mx-auto">
                    <div className="bg-gray-200 rounded-full h-3">
                      <motion.div
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${jobStatus.progress}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      {jobStatus.progress}% complete
                    </p>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                      <div className="text-2xl font-bold text-gray-900">
                        {jobStatus.pagesFound}
                      </div>
                      <div className="text-sm text-gray-600">Pages Found</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg shadow-sm">
                      <div className="text-2xl font-bold text-gray-900">
                        {jobStatus.elapsed ? formatElapsedTime(jobStatus.elapsed) : '0s'}
                      </div>
                      <div className="text-sm text-gray-600">Elapsed Time</div>
                    </div>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-md mx-auto">
                      <div className="flex items-center">
                        <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                        <p className="text-red-700">{error}</p>
                      </div>
                    </div>
                  )}

                  {/* Success Message */}
                  {jobStatus.status === 'COMPLETED' && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5 }}
                      className="bg-green-50 border border-green-200 rounded-lg p-4 max-w-md mx-auto"
                    >
                      <div className="flex items-center">
                        <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                        <p className="text-green-700">
                          Redirecting to results page...
                        </p>
                      </div>
                    </motion.div>
                  )}
                </div>
              )}

              {/* Loading Animation */}
              {!jobStatus && (
                <div className="flex justify-center">
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </motion.div>
          </div>
        </main>
      </div>
    </>
  )
}

export default GeneratePage
