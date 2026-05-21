import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

export function Blog() {
  const [posts, setPosts] = useState<any[]>([])

  useEffect(() => {
    fetch('http://localhost:3000/api/blogs')
      .then(res => res.json())
      .then(data => setPosts(data.filter((p: any) => p.status === 'Published')))
      .catch(console.error)
  }, [])

  return (
    <div className="min-h-screen px-4 md:px-6 py-12 md:py-24 max-w-7xl mx-auto space-y-12 md:space-y-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center space-y-4"
      >
        <h1 className="text-4xl md:text-8xl font-bold font-disket tracking-tighter uppercase text-black leading-tight">
          The Trading Desk
        </h1>
        <p className="text-lg md:text-xl text-gray-500 font-geist">Insights, strategies, and market wisdom from our experts.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map((post, i) => (
          <Link key={post.id} to={`/blog/${post.id}`} className="flex">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group cursor-pointer flex flex-col justify-between p-8 bg-white/40 backdrop-blur-md border border-gray-100 rounded-[32px] hover:border-black hover:bg-white transition-all duration-300 w-full"
            >
              <div className="space-y-6">
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 font-disket px-3 py-1 bg-blue-50 rounded-full inline-block">
                  {post.category}
                </span>
                <h3 className="text-2xl font-bold font-geist text-black leading-snug group-hover:text-blue-700 transition-colors">
                  {post.title}
                </h3>
                <p className="text-gray-500 font-geist leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>
              </div>
              <div className="pt-8 mt-auto flex items-center justify-between border-t border-gray-50">
                <div className="flex items-center gap-4">
                  <span className="text-[10px] text-gray-400 font-geist">{post.date}</span>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase">
                      <span className="size-1 bg-gray-300 rounded-full" /> {post.likes} Likes
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase">
                      <span className="size-1 bg-gray-300 rounded-full" /> {post.comments} Comments
                    </div>
                  </div>
                </div>
                <span className="font-disket font-bold text-xs uppercase tracking-wider text-black group-hover:translate-x-1 transition-transform">Read More →</span>
              </div>
            </motion.div>
          </Link>
        ))}
      </div>
    </div>
  )
}
