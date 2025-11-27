
import { useEffect, useState } from 'react'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  isToday
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../utils'
import { motion, AnimatePresence } from 'framer-motion'

interface Record {
  id: number
  content: string
  date: string
  type: string
}

export function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [records, setRecords] = useState<Record[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  useEffect(() => {
    loadRecords()
  }, [])

  async function loadRecords() {
    const data = await window.api.getRecords()
    setRecords(data)
  }

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart)
  const endDate = endOfWeek(monthEnd)

  const days = eachDayOfInterval({ start: startDate, end: endDate })

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const getRecordsForDay = (day: Date) => {
    return records.filter(record => isSameDay(new Date(record.date), day))
  }

  const selectedDayRecords = selectedDate ? getRecordsForDay(selectedDate) : []

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6 h-full flex flex-col p-2"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-foreground">
          Calendar
        </h2>
        <div className="flex items-center gap-4 bg-card border border-border/50 p-1.5 rounded-full shadow-sm">
          <button
            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
            className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-lg font-medium min-w-[140px] text-center">
            {format(currentDate, 'MMMM yyyy')}
          </span>
          <button
            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
            className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-7 grid-rows-[auto_1fr] gap-1 sm:gap-4 min-h-0 overflow-hidden">
        {/* Weekday headers */}
        {weekDays.map(day => (
          <div key={day} className="text-center font-medium text-muted-foreground/80 py-2 text-[10px] sm:text-sm uppercase tracking-wider">
            {day}
          </div>
        ))}

        {/* Calendar grid */}
        <div className="col-span-7 grid grid-cols-7 grid-rows-6 gap-1 sm:gap-2">
          {days.map((day, i) => {
            const dayRecords = getRecordsForDay(day)
            const isSelected = selectedDate && isSameDay(day, selectedDate)
            const isCurrentMonth = isSameMonth(day, monthStart)
            
            return (
              <motion.div
                key={day.toString()}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.01 }}
                onClick={() => setSelectedDate(day)}
                className={cn(
                  "relative p-1 sm:p-2 rounded-lg sm:rounded-xl border transition-all cursor-pointer flex flex-col gap-1 overflow-hidden group",
                  !isCurrentMonth ? "bg-muted/10 text-muted-foreground/50 border-transparent" : "bg-card border-border/50 hover:border-blue-500/50 hover:shadow-sm",
                  isToday(day) && "ring-1 ring-blue-500 border-blue-500/50 bg-blue-50/50 dark:bg-blue-900/10",
                  isSelected && "ring-2 ring-blue-500 border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md scale-[1.02] z-10",
                )}
              >
                <span className={cn(
                  "text-[10px] sm:text-sm font-medium w-5 h-5 sm:w-7 sm:h-7 flex items-center justify-center rounded-full transition-colors",
                  isToday(day) ? "bg-blue-500 text-white shadow-sm" : "group-hover:bg-muted"
                )}>
                  {format(day, 'd')}
                </span>
                
                <div className="flex-1 flex flex-col gap-0.5 sm:gap-1 overflow-hidden">
                  {dayRecords.slice(0, 3).map(record => (
                    <div 
                      key={record.id} 
                      className={cn(
                        "text-[8px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded-md truncate font-medium shadow-sm",
                        record.type === 'memo' ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" :
                        record.type === 'event' ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300" :
                        "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                      )}
                    >
                      {record.content}
                    </div>
                  ))}
                  {dayRecords.length > 3 && (
                    <div className="text-[8px] sm:text-[10px] text-muted-foreground pl-1 font-medium hidden sm:block">
                      +{dayRecords.length - 3} more
                    </div>
                  )}
                  {dayRecords.length > 3 && (
                    <div className="w-1 h-1 bg-muted-foreground rounded-full mx-auto sm:hidden" />
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Selected Day Details */}
      <AnimatePresence>
        {selectedDate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="border-t border-border/50 pt-4"
          >
            <h3 className="font-semibold mb-3 text-lg">
              {format(selectedDate, 'EEEE, MMMM do, yyyy')}
            </h3>
            {selectedDayRecords.length === 0 ? (
              <p className="text-muted-foreground text-sm italic">No records for this day.</p>
            ) : (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {selectedDayRecords.map(record => (
                  <motion.div
                    key={record.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex-shrink-0 w-64 p-4 rounded-xl bg-card border border-border/50 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide",
                        record.type === 'memo' ? "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300" :
                        record.type === 'event' ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-300" :
                        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                      )}>
                        {record.type}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed">{record.content}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
