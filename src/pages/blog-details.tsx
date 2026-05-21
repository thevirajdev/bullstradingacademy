import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock, Calendar, User, Share2, Bookmark, Heart, MessageCircle } from 'lucide-react'

const INITIAL_BLOG_CONTENT = null;

export function BlogDetails() {
  const { id } = useParams()
  const [isLiked, setIsLiked] = useState(false)
  const [blogData, setBlogData] = useState<any>(INITIAL_BLOG_CONTENT)

  useEffect(() => {
    window.scrollTo(0, 0)
    if (id) {
      fetch(`http://localhost:3000/api/blogs/${id}`)
        .then(res => res.json())
        .then(data => setBlogData(data))
        .catch(console.error)
    }
  }, [id])

  if (!blogData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-disket text-2xl animate-pulse">LOADING POST...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent pb-32">
      {/* Top Nav */}
      <div className="max-w-4xl mx-auto px-6 py-8 flex items-center justify-between">
        <Link to="/blog" className="inline-flex items-center gap-2 text-gray-500 hover:text-black transition-colors font-geist font-medium group">
          <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
          Back to Blog
        </Link>
        <div className="flex items-center gap-4">
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors"><Share2 className="size-5 text-gray-500" /></button>
          <button className="p-2 hover:bg-gray-100 rounded-full transition-colors"><Bookmark className="size-5 text-gray-500" /></button>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-6 space-y-12">
        {/* Header */}
        <header className="space-y-8">
          <div className="space-y-4">
            <span className="px-4 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold font-disket uppercase tracking-widest">
              {blogData.category}
            </span>
            <h1 className="text-4xl md:text-6xl font-bold font-disket tracking-tighter uppercase text-black leading-tight">
              {blogData.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-8 py-6 border-y border-gray-100">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-full bg-gray-200" />
              <div>
                <p className="text-sm font-bold text-black font-disket uppercase">{blogData.author}</p>
                <p className="text-xs text-gray-400 font-geist">Lead Mentor</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-gray-400 font-geist text-sm">
              <Calendar className="size-4" />
              {blogData.date}
            </div>
            <div className="flex items-center gap-2 text-gray-400 font-geist text-sm">
              <Clock className="size-4" />
              8 min read
            </div>
          </div>
        </header>

        {/* Featured Image */}
        <div className="relative aspect-video rounded-[40px] overflow-hidden shadow-2xl">
          <img src={blogData.imageUrl || "https://images.unsplash.com/photo-1611972820507-628d022b3b05?w=1200&q=80"} alt="Featured" className="w-full h-full object-cover" />
        </div>

        {/* Engagement Section */}
        <div className="flex items-center gap-6 py-8 border-y border-gray-100">
          <button 
            onClick={() => setIsLiked(!isLiked)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold font-disket text-[10px] tracking-widest transition-all ${
              isLiked ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
            }`}
          >
            <Heart className={`size-4 ${isLiked ? 'fill-current' : ''}`} />
            {isLiked ? 'LIKED' : 'LIKE'} (24)
          </button>
          <button 
            className="flex items-center gap-2 px-6 py-3 bg-gray-50 text-gray-400 hover:bg-gray-100 rounded-full font-bold font-disket text-[10px] tracking-widest transition-all"
            onClick={() => {
              const el = document.getElementById('comments-section')
              el?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            <MessageCircle className="size-4" />
            COMMENTS (12)
          </button>
        </div>

        {/* Article Body */}
        <div 
          className="prose prose-lg max-w-none"
          dangerouslySetInnerHTML={{ __html: blogData.content }}
        />

        {/* Comments Section */}
        <section id="comments-section" className="pt-20 space-y-12">
          <div className="flex items-center justify-between border-b border-gray-100 pb-6">
            <h3 className="text-2xl font-bold font-disket uppercase text-black">Comments ({blogData.comments || 3})</h3>
          </div>

          <div className="space-y-8">
            {/* Comment Item */}
            {[
              { name: "Rahul S.", date: "2 days ago", text: "Amazing insights! I never looked at order blocks this way. The 1% rule really changed my perspective." },
              { name: "Anita K.", date: "5 days ago", text: "Mastering psychology is definitely the hardest part. Thanks for the tips on MSS." },
              { name: "Vikram R.", date: "1 week ago", text: "Can you please explain how to identify liquidity pools in a sideways market?" }
            ].map((comment, i) => (
              <div key={i} className="flex gap-4 group">
                <div className="size-12 rounded-2xl bg-gray-100 shrink-0 flex items-center justify-center font-bold text-gray-400 font-disket">
                  {comment.name[0]}
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-black font-disket text-xs uppercase tracking-tight">{comment.name}</h4>
                    <span className="text-[10px] text-gray-400 uppercase font-geist">{comment.date}</span>
                  </div>
                  <p className="text-gray-500 font-geist leading-relaxed">{comment.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Comment Form */}
          <div className="p-8 bg-gray-50 rounded-[32px] space-y-6">
            <h4 className="text-lg font-bold font-disket uppercase text-black">Leave a Comment</h4>
            <div className="space-y-4">
              <textarea 
                rows={4}
                className="w-full p-6 bg-white border border-gray-100 rounded-2xl focus:border-black outline-none font-geist transition-all"
                placeholder="What are your thoughts on this article?"
              />
              <button className="px-10 py-4 bg-black text-white rounded-xl font-disket font-bold text-[10px] tracking-widest hover:scale-105 transition-all">
                POST COMMENT
              </button>
            </div>
          </div>
        </section>

        {/* Footer / CTA */}
        <footer className="pt-16 border-t border-gray-100">
          <div className="p-12 bg-gray-50 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
            <div className="space-y-2">
              <h3 className="text-2xl font-bold font-disket uppercase text-black">Master your trading</h3>
              <p className="text-gray-500 font-geist max-w-md">Join our elite community and learn institutional strategies directly from the experts.</p>
            </div>
            <Link to="/#pricing" className="px-10 py-5 bg-black text-white rounded-full font-disket font-bold text-xs tracking-widest hover:scale-105 transition-all">
              EXPLORE COURSES
            </Link>
          </div>
        </footer>
      </article>
    </div>
  )
}
