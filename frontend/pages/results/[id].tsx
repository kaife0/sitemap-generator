import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { motion } from 'framer-motion'
import { ArrowLeft, Download, Copy, ExternalLink, Zap, CheckCircle, Clock, FileText, Eye } from 'lucide-react'
import Link from 'next/link'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { tomorrow } from 'react-syntax-highlighter/dist/cjs/styles/prism'
import toast from 'react-hot-toast'

interface SitemapData {
  id: string
  url: string
  pagesCount: number
  status: string
  createdAt: string
  finishedAt: string
  options: any
  progress: number
  jobStatus: string
}

const ResultsPage = () => {
  const router = useRouter()
  const { id } = router.query
  const [sitemapData, setSitemapData] = useState<SitemapData | null>(null)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [xmlContent, setXmlContent] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'xml' | 'visual'>('xml')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return

    const fetchSitemapData = async () => {
      try {
        const response = await fetch(`/api/sitemaps/${id}`)
        if (!response.ok) {
          throw new Error('Sitemap not found')
        }
        const data = await response.json()
        setSitemapData(data)

        // Fetch download URL
        const downloadResponse = await fetch(`/api/sitemaps/${id}/download`)
        if (downloadResponse.ok) {
          const downloadData = await downloadResponse.json()
          setDownloadUrl(downloadData.downloadUrl)
        }

        // Fetch XML content
        const xmlResponse = await fetch(`/api/sitemaps/${id}/xml`)
        if (xmlResponse.ok) {
          const xml = await xmlResponse.text()
          setXmlContent(xml)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load sitemap')
      } finally {
        setLoading(false)
      }
    }

    fetchSitemapData()
  }, [id])

  const handleDownload = () => {
    if (downloadUrl) {
      window.open(downloadUrl, '_blank')
    }
  }

  const handleCopyUrl = () => {
    if (downloadUrl) {
      navigator.clipboard.writeText(downloadUrl)
      toast.success('Download URL copied to clipboard!')
    }
  }

  const handleCopyXml = () => {
    if (xmlContent) {
      navigator.clipboard.writeText(xmlContent)
      toast.success('XML content copied to clipboard!')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const formatDuration = (start: string, end: string) => {
    const startTime = new Date(start).getTime()
    const endTime = new Date(end).getTime()
    const duration = endTime - startTime
    const seconds = Math.floor(duration / 1000)
    const minutes = Math.floor(seconds / 60)
    
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`
    }
    return `${seconds}s`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading sitemap...</p>
        </div>
      </div>
    )
  }

  if (error || !sitemapData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ExternalLink className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Sitemap Not Found</h1>
          <p className="text-gray-600 mb-6">{error || 'The requested sitemap could not be found.'}</p>
          <Link
            href="/"
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 transition-all duration-200"
          >
            Generate New Sitemap
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Sitemap Results - SwiftSitemap</title>
        <meta name="description" content="Your sitemap has been generated successfully" />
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
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Success Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-8"
          >
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              Sitemap Generated Successfully!
            </h1>
            <p className="text-xl text-gray-600">
              Your XML sitemap is ready for download and submission to search engines.
            </p>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white p-6 rounded-lg shadow-sm"
            >
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {sitemapData.pagesCount}
              </div>
              <div className="text-sm text-gray-600">Pages Crawled</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white p-6 rounded-lg shadow-sm"
            >
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {sitemapData.finishedAt ? formatDuration(sitemapData.createdAt, sitemapData.finishedAt) : 'N/A'}
              </div>
              <div className="text-sm text-gray-600">Generation Time</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white p-6 rounded-lg shadow-sm"
            >
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {sitemapData.options.maxDepth || 3}
              </div>
              <div className="text-sm text-gray-600">Crawl Depth</div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-white p-6 rounded-lg shadow-sm"
            >
              <div className="text-3xl font-bold text-gray-900 mb-2">
                {formatDate(sitemapData.finishedAt || sitemapData.createdAt)}
              </div>
              <div className="text-sm text-gray-600">Generated</div>
            </motion.div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 justify-center mb-8">
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              onClick={handleDownload}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 flex items-center"
            >
              <Download className="w-5 h-5 mr-2" />
              Download Sitemap
            </motion.button>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              onClick={handleCopyUrl}
              className="bg-white text-gray-700 px-6 py-3 rounded-lg font-medium border border-gray-300 hover:bg-gray-50 transition-all duration-200 flex items-center"
            >
              <Copy className="w-5 h-5 mr-2" />
              Copy URL
            </motion.button>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="bg-white text-gray-700 px-6 py-3 rounded-lg font-medium border border-gray-300 hover:bg-gray-50 transition-all duration-200 flex items-center"
            >
              <ExternalLink className="w-5 h-5 mr-2" />
              Submit to Google
            </motion.button>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                <button
                  onClick={() => setActiveTab('xml')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'xml'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <FileText className="w-5 h-5 inline mr-2" />
                  XML View
                </button>
                <button
                  onClick={() => setActiveTab('visual')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'visual'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Eye className="w-5 h-5 inline mr-2" />
                  Visual View
                </button>
              </nav>
            </div>

            <div className="p-6">
              {activeTab === 'xml' && xmlContent && (
                <div className="relative">
                  <button
                    onClick={handleCopyXml}
                    className="absolute top-4 right-4 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-sm flex items-center"
                  >
                    <Copy className="w-4 h-4 mr-1" />
                    Copy
                  </button>
                  <SyntaxHighlighter
                    language="xml"
                    style={tomorrow}
                    className="rounded-lg"
                    showLineNumbers
                  >
                    {xmlContent}
                  </SyntaxHighlighter>
                </div>
              )}

              {activeTab === 'visual' && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Eye className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Visual Sitemap View
                  </h3>
                  <p className="text-gray-600">
                    Visual sitemap representation coming soon. For now, you can view the XML content above.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Generate Another */}
          <div className="text-center mt-8">
            <Link
              href="/"
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Generate another sitemap →
            </Link>
          </div>
        </main>
      </div>
    </>
  )
}

export default ResultsPage
