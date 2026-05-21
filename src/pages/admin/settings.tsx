import { useState, useEffect, useRef } from 'react'
import { AdminLayout } from '@/components/layout/admin-layout'
import { motion } from 'framer-motion'
import { Save, Upload, Loader2 } from 'lucide-react'

export function AdminSettings() {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchKnowledge();
  }, []);

  const fetchKnowledge = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/knowledge', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken') || ''}` }
      });
      const data = await res.json();
      if (res.ok) setContent(data.content);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('http://localhost:3000/api/knowledge', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken') || ''}`
        },
        body: JSON.stringify({ content })
      });
      if (res.ok) {
        alert('Knowledge file updated successfully!');
      } else {
        alert('Failed to update knowledge file.');
      }
    } catch (err) {
      alert('Error saving knowledge file.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setContent(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  return (
    <AdminLayout>
      <div className="p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-4xl font-bold font-bebas tracking-tight text-white uppercase">Settings Management</h1>
            <button 
              onClick={handleSave} 
              disabled={isSaving || isLoading}
              className="flex items-center gap-2 px-6 py-3 bg-brand-gold text-brand-green rounded-xl font-disket uppercase text-sm tracking-widest font-bold hover:bg-brand-gold/90 transition-colors disabled:opacity-50"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
          </div>

          <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-8 space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-xl font-bold font-disket uppercase text-white tracking-widest mb-2">Bot Knowledge Base</h2>
                  <p className="text-neutral-400 font-geist text-sm max-w-2xl">
                    Update the knowledge text file (knowledge.txt) used by the AI Agent. You can paste the text directly, edit it here, or upload a .txt file to replace the contents.
                  </p>
                </div>
                <div className="flex gap-2">
                  <input 
                    type="file" 
                    accept=".txt" 
                    className="hidden" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-neutral-800 text-white rounded-lg font-disket text-xs uppercase tracking-widest hover:bg-neutral-700 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Upload .txt File
                  </button>
                </div>
              </div>

              {isLoading ? (
                <div className="w-full h-[500px] bg-neutral-950 rounded-xl flex items-center justify-center border border-neutral-800">
                  <Loader2 className="w-8 h-8 animate-spin text-brand-gold" />
                </div>
              ) : (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Paste or type knowledge base information here..."
                  className="w-full h-[500px] bg-neutral-950 border border-neutral-800 rounded-xl p-6 text-white font-geist focus:border-brand-gold focus:ring-1 focus:ring-brand-gold outline-none resize-y"
                  spellCheck={false}
                />
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  )
}
