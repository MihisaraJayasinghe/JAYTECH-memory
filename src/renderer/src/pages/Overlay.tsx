import { useEffect, useState } from 'react'
import { CheckCircle, X, Clock } from 'lucide-react'
import { motion } from 'framer-motion'

export function Overlay() {
  const [params, setParams] = useState<{ id: string, title: string } | null>(null)

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.hash.split('?')[1])
    const id = searchParams.get('id')
    const title = searchParams.get('title')
    
    if (id && title) {
      setParams({ id, title: decodeURIComponent(title) })
    }
  }, [])

  async function handleComplete() {
    if (!params) return
    try {
      await window.api.updateReminder(Number(params.id), { isCompleted: true })
      await window.api.closeOverlay()
    } catch (error) {
      console.error('Failed to complete reminder:', error)
    }
  }

  async function handleDismiss() {
    await window.api.closeOverlay()
  }

  if (!params) return null

  return (
    <div className="h-screen w-screen flex items-center justify-center p-2 bg-transparent">
      <motion.div 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full h-full bg-card/90 backdrop-blur-xl border border-blue-500/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="h-1 bg-gradient-to-r from-blue-500 to-cyan-500" />
        
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-500/10 rounded-full text-blue-500">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-lg leading-tight text-foreground truncate">
                {params.title}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">Reminder</p>
            </div>
          </div>

          <div className="flex gap-2 mt-3">
            <button 
              onClick={handleDismiss}
              className="flex-1 px-3 py-2 text-xs font-medium bg-muted hover:bg-muted/80 text-muted-foreground rounded-lg transition-colors"
            >
              Snooze
            </button>
            <button 
              onClick={handleComplete}
              className="flex-1 px-3 py-2 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Done
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
