import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AdminLayout } from "@/components/layout/admin-layout"
import { 
  Plus, Search, Edit2, Trash2, Calendar, Tag, User, X, 
  Save, Eye, MessageSquare, Heart, BarChart2, CheckCircle,
  Clock, MoreVertical, ChevronRight, Bold, Italic, Underline,
  List, ListOrdered, Quote, Code, Link as LinkIcon, Image as ImageIcon,
  Type, Loader2
} from 'lucide-react'

export function AdminBlog() {
  const [blogs, setBlogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBlog, setEditingBlog] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all") // all, published, drafts

  const fetchBlogs = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/blogs')
      const data = await res.json()
      // ensure image -> imageUrl mapping if needed, though our API expects `image` as body and returns `imageUrl`
      const parsedData = data.map((b: any) => ({...b, image: b.imageUrl || ""}))
      setBlogs(parsedData)
    } catch (error) {
      console.error("Failed to fetch blogs", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBlogs()
  }, [])

  const [formData, setFormData] = useState<any>({
    title: "",
    category: "Technical Analysis",
    date: new Date().toISOString().split('T')[0],
    author: "Mr. Rajat",
    status: "Published",
    excerpt: "",
    content: "",
    image: ""
  })

  const handleOpenAdd = () => {
    setEditingBlog(null)
    setFormData({
      title: "",
      category: "Technical Analysis",
      date: new Date().toISOString().split('T')[0],
      author: "Mr. Rajat",
      status: "Published",
      excerpt: "",
      content: "",
      image: ""
    })
    setIsModalOpen(true)
  }

  const handleOpenEdit = (blog: any) => {
    setEditingBlog(blog)
    setFormData({ ...blog })
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this blog post?")) {
      try {
        await fetch(`http://localhost:3000/api/blogs/${id}`, { method: 'DELETE' })
        fetchBlogs()
      } catch (error) {
        console.error("Failed to delete", error)
      }
    }
  }

  const handleSave = async () => {
    try {
      const url = editingBlog 
        ? `http://localhost:3000/api/blogs/${editingBlog.id}` 
        : `http://localhost:3000/api/blogs`
      
      await fetch(url, {
        method: editingBlog ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      fetchBlogs()
      setIsModalOpen(false)
    } catch (error) {
      console.error("Failed to save", error)
      alert("Failed to save blog")
    }
  }

  const filteredBlogs = blogs.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         b.category.toLowerCase().includes(searchQuery.toLowerCase())
    if (activeTab === "published") return matchesSearch && b.status === "Published"
    if (activeTab === "drafts") return matchesSearch && b.status === "Draft"
    return matchesSearch
  })

  const insertText = (before: string, after: string) => {
    const textarea = document.getElementById('blog-textarea') as HTMLTextAreaElement
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const text = formData.content
    const beforeText = text.substring(0, start)
    const selectedText = text.substring(start, end)
    const afterText = text.substring(end)

    const newContent = beforeText + before + selectedText + after + afterText
    setFormData({ ...formData, content: newContent })
    
    // Focus back and set cursor position after a tick
    setTimeout(() => {
      textarea.focus()
      textarea.setSelectionRange(start + before.length, end + before.length)
    }, 0)
  }

  return (
    <AdminLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Blog Management</h1>
            <p className="text-neutral-500 font-geist">Write articles, manage comments, and track reader engagement.</p>
          </div>
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold font-disket text-xs tracking-widest transition-all shadow-lg shadow-red-600/20"
          >
            <Plus size={16} /> NEW ARTICLE
          </button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: "Total Articles", value: blogs.length, icon: Eye, color: "text-blue-500", bg: "bg-blue-500/10" },
            { label: "Total Views", value: blogs.reduce((acc, b) => acc + b.views, 0).toLocaleString(), icon: BarChart2, color: "text-purple-500", bg: "bg-purple-500/10" },
            { label: "Total Likes", value: blogs.reduce((acc, b) => acc + b.likes, 0), icon: Heart, color: "text-red-500", bg: "bg-red-500/10" },
            { label: "Total Comments", value: blogs.reduce((acc, b) => acc + b.comments, 0), icon: MessageSquare, color: "text-green-500", bg: "bg-green-500/10" }
          ].map((stat, i) => (
            <div key={i} className="bg-neutral-900 border border-neutral-800 p-6 rounded-3xl space-y-4">
              <div className={`size-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-[0.2em] font-disket">{stat.label}</p>
                <p className="text-3xl font-bold font-bebas text-white tracking-tight mt-1">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col lg:flex-row gap-6 items-center justify-between bg-neutral-900/50 p-4 border border-neutral-800 rounded-3xl">
          <div className="flex gap-2 p-1 bg-black rounded-xl w-full lg:w-fit">
            {["all", "published", "drafts"].map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 lg:flex-none px-6 py-2 rounded-lg font-bold font-disket text-[10px] tracking-widest uppercase transition-all ${
                  activeTab === tab ? 'bg-red-600 text-white' : 'text-neutral-500 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="relative group w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-red-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search by title or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-6 py-3 bg-black border border-neutral-800 rounded-2xl text-white font-geist focus:border-red-600/50 outline-none transition-all"
            />
          </div>
        </div>

        {/* Blog List Table */}
        {loading ? (
          <div className="flex justify-center p-20">
            <Loader2 className="animate-spin text-red-500" size={40} />
          </div>
        ) : (
        <div className="bg-neutral-900 border border-neutral-800 rounded-[40px] overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-800 bg-black/20">
                <th className="px-8 py-5 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket">Article Content</th>
                <th className="px-8 py-5 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket">Details</th>
                <th className="px-8 py-5 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket">Engagement</th>
                <th className="px-8 py-5 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket">Status</th>
                <th className="px-8 py-5 text-[10px] font-bold text-neutral-500 uppercase tracking-widest font-disket text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50 font-geist">
              {filteredBlogs.map(blog => (
                <tr key={blog.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-8 py-8 max-w-md">
                    <div className="space-y-2">
                       <span className="text-[9px] font-bold text-red-500 uppercase tracking-widest font-disket px-2 py-0.5 bg-red-500/10 rounded-md">
                        {blog.category}
                       </span>
                       <h3 className="text-white font-bold text-lg group-hover:text-red-500 transition-colors line-clamp-1">{blog.title}</h3>
                       <p className="text-xs text-neutral-500 line-clamp-1">{blog.excerpt}</p>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-neutral-300">
                        <Calendar size={12} className="text-red-500" /> {blog.date}
                      </div>
                      <div className="flex items-center gap-2 text-neutral-500">
                        <User size={12} /> {blog.author}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    <div className="flex items-center gap-4">
                       <div className="text-center">
                          <p className="text-xs font-bold text-white">{blog.views}</p>
                          <p className="text-[9px] text-neutral-500 uppercase font-disket">Views</p>
                       </div>
                       <div className="text-center">
                          <p className="text-xs font-bold text-red-500">{blog.likes}</p>
                          <p className="text-[9px] text-neutral-500 uppercase font-disket">Likes</p>
                       </div>
                       <div className="text-center">
                          <p className="text-xs font-bold text-blue-500">{blog.comments}</p>
                          <p className="text-[9px] text-neutral-500 uppercase font-disket">Cmnts</p>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-8">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      blog.status === 'Published' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'
                    }`}>
                      {blog.status === 'Published' ? <CheckCircle size={10} /> : <Clock size={10} />}
                      {blog.status}
                    </span>
                  </td>
                  <td className="px-8 py-8 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleOpenEdit(blog)}
                        className="p-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-xl transition-all"
                        title="Edit Article"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        className="p-3 bg-neutral-800 hover:bg-blue-600/10 text-neutral-400 hover:text-blue-500 rounded-xl transition-all"
                        title="View Comments"
                      >
                        <MessageSquare size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(blog.id)}
                        className="p-3 bg-neutral-800 hover:bg-red-600/10 text-neutral-400 hover:text-red-500 rounded-xl transition-all"
                        title="Delete Article"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredBlogs.length === 0 && (
            <div className="py-24 text-center">
               <div className="size-20 bg-neutral-800 rounded-full flex items-center justify-center mx-auto text-neutral-600 mb-4">
                  <Search size={32} />
               </div>
               <p className="text-neutral-500 font-geist text-lg">No articles found matching your search.</p>
            </div>
          )}
        </div>
        )}

        {/* Article Editor Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsModalOpen(false)}
                className="absolute inset-0 bg-black/90 backdrop-blur-md" 
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-6xl bg-neutral-900 border border-neutral-800 rounded-[40px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
              >
                {/* Modal Header */}
                <div className="px-10 py-6 border-b border-neutral-800 flex items-center justify-between bg-black/20 shrink-0">
                  <div className="flex items-center gap-4">
                    <div className="size-10 bg-red-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-red-600/20">
                      <Edit2 size={20} />
                    </div>
                    <h2 className="text-3xl font-bold font-bebas text-white tracking-tight uppercase">
                      {editingBlog ? 'Edit Article' : 'Draft New Article'}
                    </h2>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-neutral-800 rounded-full text-neutral-500 hover:text-white transition-colors">
                    <X size={24} />
                  </button>
                </div>

                {/* Modal Content */}
                <div className="flex-1 overflow-y-auto p-10 custom-scrollbar font-geist">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                    
                    {/* Left Side: Inputs */}
                    <div className="lg:col-span-2 space-y-8">
                      <div className="space-y-4">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Article Title</label>
                        <input 
                          type="text" 
                          value={formData.title}
                          onChange={(e) => setFormData({...formData, title: e.target.value})}
                          className="w-full px-6 py-4 bg-black border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white text-xl font-bold" 
                          placeholder="Enter a compelling title..."
                        />
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                           <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Article Content (HTML/Markdown)</label>
                           <div className="flex items-center gap-2 text-[9px] font-bold text-neutral-600 uppercase tracking-[0.2em]">
                              <Eye size={12} /> Live Preview
                           </div>
                        </div>
                        
                        <div className="bg-black border border-neutral-800 rounded-3xl overflow-hidden flex flex-col focus-within:border-red-600/30 transition-all">
                          {/* Toolbar */}
                          <div className="px-4 py-3 bg-neutral-900/50 border-b border-neutral-800 flex flex-wrap items-center gap-1">
                             {[
                               { icon: <Type size={16} />, title: "Heading", action: () => insertText('<h2>', '</h2>') },
                               { icon: <Bold size={16} />, title: "Bold", action: () => insertText('<strong>', '</strong>') },
                               { icon: <Italic size={16} />, title: "Italic", action: () => insertText('<em>', '</em>') },
                               { icon: <Underline size={16} />, title: "Underline", action: () => insertText('<u>', '</u>') },
                               { type: 'divider' },
                               { icon: <List size={16} />, title: "List", action: () => insertText('<ul>\n  <li>', '</li>\n</ul>') },
                               { icon: <ListOrdered size={16} />, title: "Ordered List", action: () => insertText('<ol>\n  <li>', '</li>\n</ol>') },
                               { type: 'divider' },
                               { icon: <Quote size={16} />, title: "Quote", action: () => insertText('<blockquote class="border-l-4 border-black pl-8 py-4 my-10 italic text-2xl font-geist text-black">', '</blockquote>') },
                               { icon: <Code size={16} />, title: "Code", action: () => insertText('<pre><code>', '</code></pre>') },
                               { type: 'divider' },
                               { icon: <LinkIcon size={16} />, title: "Link", action: () => insertText('<a href="#" class="text-blue-600 underline">', '</a>') },
                               { icon: <ImageIcon size={16} />, title: "Image", action: () => insertText('<img src="', '" class="w-full h-auto rounded-3xl my-8" />') },
                               { type: 'divider' },
                               { icon: <span className="text-[10px] font-bold">L</span>, title: "Align Left", action: () => insertText('<div class="text-left">', '</div>') },
                               { icon: <span className="text-[10px] font-bold">C</span>, title: "Align Center", action: () => insertText('<div class="text-center">', '</div>') },
                               { icon: <span className="text-[10px] font-bold">R</span>, title: "Align Right", action: () => insertText('<div class="text-right">', '</div>') },
                               { icon: <div className="size-3 bg-red-600 rounded-full" />, title: "Red Text", action: () => insertText('<span class="text-red-600">', '</span>') },
                             ].map((tool, idx) => (
                               tool.type === 'divider' ? (
                                 <div key={idx} className="w-px h-6 bg-neutral-800 mx-2" />
                               ) : (
                                 <button 
                                   key={idx}
                                   type="button"
                                   onClick={tool.action}
                                   className="p-2 hover:bg-neutral-800 rounded-lg text-neutral-500 hover:text-white transition-all"
                                   title={tool.title}
                                 >
                                   {tool.icon}
                                 </button>
                               )
                             ))}
                          </div>
                          
                          <textarea 
                            id="blog-textarea"
                            rows={15}
                            value={formData.content}
                            onChange={(e) => setFormData({...formData, content: e.target.value})}
                            className="w-full px-6 py-4 bg-transparent outline-none text-white font-mono text-sm resize-none custom-scrollbar" 
                            placeholder="Start writing your wisdom here... use the toolbar for formatting."
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Short Excerpt</label>
                        <textarea 
                          rows={3}
                          value={formData.excerpt}
                          onChange={(e) => setFormData({...formData, excerpt: e.target.value})}
                          className="w-full px-6 py-4 bg-black border border-neutral-800 rounded-2xl focus:border-red-600/50 outline-none text-white text-sm resize-none" 
                          placeholder="A quick summary for the blog card."
                        />
                      </div>
                    </div>

                    {/* Right Side: Sidebar settings */}
                    <div className="space-y-8">
                      
                      <div className="p-6 bg-black border border-neutral-800 rounded-3xl space-y-6">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 border-b border-neutral-800 pb-2">Publish Settings</h4>
                        
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-neutral-600 uppercase">Category</label>
                            <select 
                              value={formData.category}
                              onChange={(e) => setFormData({...formData, category: e.target.value})}
                              className="w-full px-4 py-3 bg-neutral-900 border border-neutral-800 rounded-xl text-sm text-white outline-none focus:border-red-500/50"
                            >
                              <option>Technical Analysis</option>
                              <option>Mindset</option>
                              <option>Mentorship</option>
                              <option>SMC Concepts</option>
                              <option>Fundamentals</option>
                              <option>Crypto</option>
                              <option>Strategy</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-neutral-600 uppercase">Status</label>
                            <select 
                              value={formData.status}
                              onChange={(e) => setFormData({...formData, status: e.target.value})}
                              className="w-full px-4 py-3 bg-neutral-900 border border-neutral-800 rounded-xl text-sm text-white outline-none focus:border-red-500/50"
                            >
                              <option>Published</option>
                              <option>Draft</option>
                              <option>Archived</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-neutral-600 uppercase">Publish Date</label>
                            <input 
                              type="date"
                              value={formData.date}
                              onChange={(e) => setFormData({...formData, date: e.target.value})}
                              className="w-full px-4 py-3 bg-neutral-900 border border-neutral-800 rounded-xl text-sm text-white outline-none"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="p-6 bg-black border border-neutral-800 rounded-3xl space-y-6">
                        <h4 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 border-b border-neutral-800 pb-2">Featured Image</h4>
                        <div className="aspect-video bg-neutral-900 rounded-xl border-2 border-dashed border-neutral-800 flex flex-col items-center justify-center gap-2 group cursor-pointer hover:border-red-600/30 transition-all">
                           <Eye className="text-neutral-600 group-hover:text-red-500" />
                           <span className="text-[9px] font-bold text-neutral-600 uppercase group-hover:text-neutral-400">Upload Image</span>
                        </div>
                        <input 
                          type="text" 
                          placeholder="Or paste URL here..."
                          value={formData.image}
                          onChange={(e) => setFormData({...formData, image: e.target.value})}
                          className="w-full px-4 py-3 bg-neutral-900 border border-neutral-800 rounded-xl text-[10px] text-white outline-none"
                        />
                      </div>

                    </div>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="px-10 py-8 border-t border-neutral-800 flex items-center justify-end gap-4 bg-black/20 shrink-0">
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="px-8 py-4 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 rounded-2xl font-bold font-disket text-xs tracking-widest transition-all"
                  >
                    DISCARD
                  </button>
                  <button 
                    onClick={handleSave}
                    className="px-12 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold font-disket text-xs tracking-widest transition-all flex items-center gap-2 shadow-xl shadow-red-600/20"
                  >
                    <Save size={16} /> {editingBlog ? 'UPDATE ARTICLE' : 'PUBLISH NOW'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AdminLayout>
  )
}
