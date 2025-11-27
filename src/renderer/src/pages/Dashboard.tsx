import { useEffect, useState } from 'react'
import { 
  Activity, 
  Calendar as CalendarIcon, 
  FileText, 
  Clock,
  ArrowUpRight,
  MoreHorizontal
} from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '../utils'
import { format } from 'date-fns'

export function Dashboard() {
  const [stats, setStats] = useState({
    totalRecords: 0,
    eventsToday: 0,
    memos: 0,
    events: 0
  })
  const [recentActivity, setRecentActivity] = useState<any[]>([])

  useEffect(() => {
    loadDashboardData()
  }, [])

  async function loadDashboardData() {
    const records = await window.api.getRecords()
    
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]
    
    setStats({
      totalRecords: records.length,
      eventsToday: records.filter(r => r.type === 'event' && r.date.startsWith(todayStr)).length,
      memos: records.filter(r => r.type === 'memo').length,
      events: records.filter(r => r.type === 'event').length
    })

    setRecentActivity(records.slice(0, 5))
  }

  const StatCard = ({ title, value, icon: Icon, delay }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="bg-card border border-border/50 p-6 rounded-xl shadow-sm hover:shadow-md transition-all group"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform duration-300">
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-xs font-medium text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
          +2.5%
        </span>
      </div>
      <h3 className="text-2xl font-bold tracking-tight text-foreground">{value}</h3>
      <p className="text-sm text-muted-foreground font-medium mt-1">{title}</p>
    </motion.div>
  )

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h2>
          <p className="text-muted-foreground mt-1">Overview of your digital memory.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-card border border-border/50 px-3 py-1.5 rounded-lg shadow-sm">
          <Clock className="w-4 h-4" />
          <span>{format(new Date(), 'EEEE, MMMM do')}</span>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Records" value={stats.totalRecords} icon={FileText} delay={0.1} />
        <StatCard title="Events Today" value={stats.eventsToday} icon={CalendarIcon} delay={0.2} />
        <StatCard title="Total Memos" value={stats.memos} icon={Activity} delay={0.3} />
        <StatCard title="Total Events" value={stats.events} icon={Clock} delay={0.4} />
      </div>

      <div className="grid gap-8 grid-cols-1 lg:grid-cols-3">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2 bg-card border border-border/50 rounded-xl shadow-sm overflow-hidden"
        >
          <div className="p-6 border-b border-border/50 flex items-center justify-between">
            <h3 className="font-semibold text-lg">Recent Activity</h3>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
          <div className="divide-y divide-border/50">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="p-4 flex items-center gap-4 hover:bg-muted/30 transition-colors group">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors",
                  activity.type === 'memo' ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400" : "bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400"
                )}>
                  {activity.type === 'memo' ? <FileText className="w-5 h-5" /> : <CalendarIcon className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate text-foreground">{activity.content}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                    <span>{format(new Date(activity.date), 'MMM d, yyyy')}</span>
                    <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                    <span className="capitalize">{activity.type}</span>
                  </p>
                </div>
                <button className="opacity-0 group-hover:opacity-100 p-2 hover:bg-muted rounded-full transition-all text-muted-foreground hover:text-foreground">
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            ))}
            {recentActivity.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                No recent activity found.
              </div>
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-card border border-border/50 rounded-xl shadow-sm p-6 flex flex-col"
        >
          <h3 className="font-semibold text-lg mb-6">Quick Stats</h3>
          <div className="flex-1 flex items-center justify-center">
             <div className="relative w-40 h-40">
               <svg className="w-full h-full transform -rotate-90">
                 <circle
                   cx="80"
                   cy="80"
                   r="70"
                   stroke="currentColor"
                   strokeWidth="12"
                   fill="transparent"
                   className="text-muted/20"
                 />
                 <circle
                   cx="80"
                   cy="80"
                   r="70"
                   stroke="currentColor"
                   strokeWidth="12"
                   fill="transparent"
                   strokeDasharray={440}
                   strokeDashoffset={440 - (440 * 75) / 100}
                   className="text-blue-500 dark:text-blue-600 transition-all duration-1000 ease-out"
                 />
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                 <span className="text-3xl font-bold text-foreground">75%</span>
                 <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Complete</span>
               </div>
             </div>
          </div>
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Daily Goal</span>
              <span className="font-medium">8/10</span>
            </div>
            <div className="w-full bg-muted/50 rounded-full h-2 overflow-hidden">
              <div className="bg-blue-500 h-full rounded-full w-[80%]" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
