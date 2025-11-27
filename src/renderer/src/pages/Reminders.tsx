import { useEffect, useState } from 'react'
import { Plus, Search, Trash2, CheckCircle, Circle, Clock, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { format } from 'date-fns'
import { cn } from '../utils'

interface Reminder {
  id: number
  title: string
  dueDate: string
  isCompleted: boolean
  createdAt: number
}

export function RemindersPage() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDate, setNewDate] = useState('')
  const [newTime, setNewTime] = useState('')

  useEffect(() => {
    loadReminders()
  }, [])

  async function loadReminders() {
    try {
      const data = await window.api.getReminders()
      setReminders(data)
    } catch (error) {
      console.error('Failed to load reminders:', error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleToggle(id: number, currentStatus: boolean) {
    try {
      // Optimistic update
      setReminders(prev => prev.map(r => r.id === id ? { ...r, isCompleted: !currentStatus } : r))
      await window.api.updateReminder(id, { isCompleted: !currentStatus })
    } catch (error) {
      console.error('Failed to toggle reminder:', error)
      loadReminders() // Revert on error
    }
  }

  async function handleDelete(id: number) {
    if (confirm('Delete this reminder?')) {
      try {
        setReminders(prev => prev.filter(r => r.id !== id))
        await window.api.deleteReminder(id)
      } catch (error) {
        console.error('Failed to delete reminder:', error)
        loadReminders()
      }
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!newTitle || !newDate || !newTime) return

    try {
      const dueDate = new Date(`${newDate}T${newTime}`).toISOString()
      await window.api.createReminder({ title: newTitle, dueDate })
      setNewTitle('')
      setNewDate('')
      setNewTime('')
      setIsModalOpen(false)
      loadReminders()
    } catch (error) {
      console.error('Failed to create reminder:', error)
    }
  }

  const activeReminders = reminders.filter(r => !r.isCompleted)
  const completedReminders = reminders.filter(r => r.isCompleted)

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 p-2"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Reminders
          </h2>
          <p className="text-muted-foreground mt-1">Stay on top of your tasks.</p>
        </div>
        <button 
          className="bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 flex items-center gap-2 font-medium"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus className="w-4 h-4" />
          Add Reminder
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Active Reminders */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Up Next</h3>
          <div className="space-y-2">
            {activeReminders.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-border/50 rounded-2xl text-muted-foreground/50">
                No active reminders
              </div>
            ) : (
              activeReminders.map(reminder => (
                <ReminderCard 
                  key={reminder.id} 
                  reminder={reminder} 
                  onToggle={() => handleToggle(reminder.id, reminder.isCompleted)}
                  onDelete={() => handleDelete(reminder.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Completed Reminders */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Completed</h3>
          <div className="space-y-2 opacity-60">
            {completedReminders.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-border/50 rounded-2xl text-muted-foreground/50">
                No completed reminders
              </div>
            ) : (
              completedReminders.map(reminder => (
                <ReminderCard 
                  key={reminder.id} 
                  reminder={reminder} 
                  onToggle={() => handleToggle(reminder.id, reminder.isCompleted)}
                  onDelete={() => handleDelete(reminder.id)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card w-full max-w-md rounded-2xl border border-border shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold">New Reminder</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">Title</label>
                  <input
                    autoFocus
                    required
                    className="w-full px-3 py-2.5 bg-muted/50 border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Buy milk..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Date</label>
                    <input
                      type="date"
                      required
                      className="w-full px-3 py-2.5 bg-muted/50 border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">Time</label>
                    <input
                      type="time"
                      required
                      className="w-full px-3 py-2.5 bg-muted/50 border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors shadow-lg shadow-blue-500/20"
                  >
                    Create Reminder
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function ReminderCard({ reminder, onToggle, onDelete }: { reminder: Reminder, onToggle: () => void, onDelete: () => void }) {
  const isOverdue = !reminder.isCompleted && new Date(reminder.dueDate) < new Date()

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "group flex items-center gap-3 p-3 rounded-xl border border-border/50 bg-card hover:border-blue-500/30 transition-all shadow-sm",
        isOverdue && "border-red-500/30 bg-red-500/5"
      )}
    >
      <button 
        onClick={onToggle}
        className={cn(
          "flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
          reminder.isCompleted 
            ? "bg-blue-500 border-blue-500 text-white" 
            : "border-muted-foreground/30 hover:border-blue-500 text-transparent"
        )}
      >
        <CheckCircle className="w-3.5 h-3.5" />
      </button>
      
      <div className="flex-1 min-w-0">
        <p className={cn(
          "font-medium truncate transition-all",
          reminder.isCompleted && "line-through text-muted-foreground"
        )}>
          {reminder.title}
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span className={cn(isOverdue && "text-red-500 font-medium")}>
            {format(new Date(reminder.dueDate), 'MMM d, h:mm a')}
          </span>
          {isOverdue && <span className="text-red-500 font-medium">• Overdue</span>}
        </div>
      </div>

      <button 
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </motion.div>
  )
}
