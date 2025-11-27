import { useEffect, useState } from 'react'
import { Plus, Search, Trash2, Edit2, Filter } from 'lucide-react'
import { cn } from '../utils'
import { AddRecordModal } from '../components/AddRecordModal'
import { motion } from 'framer-motion'
import { format } from 'date-fns'

interface Record {
  id: number
  content: string
  date: string
  type: string
  tags: string | null
  metadata: string | null
  createdAt: number
  updatedAt: number
}

export function RecordsPage() {
  const [records, setRecords] = useState<Record[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadRecords()
  }, [])

  async function loadRecords() {
    try {
      const data = await window.api.getRecords()
      setRecords(data)
    } catch (error) {
      console.error('Failed to load records:', error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleDelete(id: number) {
    if (confirm('Are you sure you want to delete this record?')) {
      await window.api.deleteRecord(id)
      loadRecords()
    }
  }

  async function handleSave(record: any) {
    await window.api.createRecord(record)
    loadRecords()
  }

  const filteredRecords = records.filter(record => 
    record.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (record.tags && record.tags.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 p-2"
    >
      <AddRecordModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSave} 
      />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">
            Records
          </h2>
          <p className="text-muted-foreground mt-1">Manage your digital memory stream.</p>
        </div>
        <button 
          className="bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 flex items-center gap-2 font-medium"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus className="w-4 h-4" />
          Add Record
        </button>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-200px)]">
        <div className="p-4 border-b border-border/50 flex items-center gap-4 bg-muted/20">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search records..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-background border border-border/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm placeholder:text-muted-foreground/70 transition-all"
            />
          </div>
          <button className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          <div className="min-w-[600px]">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/30 text-muted-foreground uppercase font-medium text-xs tracking-wider sticky top-0 backdrop-blur-md z-10">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Content</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Tags</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">Loading...</td>
                  </tr>
                ) : filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                      {searchTerm ? 'No matching records found.' : 'No records found. Create one to get started.'}
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record, i) => (
                    <motion.tr 
                      key={record.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="hover:bg-muted/20 transition-colors group"
                    >
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                        {format(new Date(record.date), 'MMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 max-w-md truncate text-foreground/90">
                        {record.content}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide shadow-sm",
                          record.type === 'memo' ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300" :
                          record.type === 'event' ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300" :
                          "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                        )}>
                          {record.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1 flex-wrap">
                          {(() => {
                            try {
                              if (!record.tags) return <span className="text-muted-foreground/50">-</span>
                              const parsed = JSON.parse(record.tags)
                              if (!Array.isArray(parsed)) return <span className="text-muted-foreground/50">-</span>
                              return parsed.map((tag: string, idx: number) => (
                                <span key={idx} className="px-2 py-0.5 rounded-md bg-muted/50 border border-border/50 text-[10px] text-muted-foreground">
                                  #{tag}
                                </span>
                              ))
                            } catch (e) {
                              return <span className="text-muted-foreground/50">-</span>
                            }
                          })()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="text-muted-foreground hover:text-blue-600 transition-colors p-1 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          className="text-muted-foreground hover:text-destructive transition-colors p-1 hover:bg-destructive/10 rounded"
                          onClick={() => handleDelete(record.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
