import type { NextPage } from 'next'
import Head from 'next/head'

const Custom404: NextPage = () => {
  return (
    <>
      <Head>
        <title>404 - Page Not Found | SwiftSitemap</title>
        <meta name="description" content="Page not found" />
      </Head>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">Page Not Found</h2>
          <p className="text-gray-600 mb-8">The page you're looking for doesn't exist.</p>
          <a
            href="/"
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 transition-all duration-200"
          >
            Go Home
          </a>
        </div>
      </div>
    </>
  )
}

export default Custom404
