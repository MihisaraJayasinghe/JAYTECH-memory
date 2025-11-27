import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Bell
} from 'lucide-react'
import { cn } from '../utils'
import { motion, AnimatePresence } from 'framer-motion'
import { ThemeToggle } from './ThemeToggle'
import { useState, useEffect } from 'react'

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  useEffect(() => {
    const checkMobile = () => {
      if (window.innerWidth < 768) {
        setIsCollapsed(true)
      }
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', to: '/' },
    { icon: Calendar, label: 'Calendar', to: '/calendar' },
    { icon: FileText, label: 'Records', to: '/records' },
    { icon: Bell, label: 'Reminders', to: '/reminders' },
  ]

  return (
    <motion.aside 
      initial={false}
      animate={{ 
        width: isCollapsed ? 80 : 256,
        transition: { duration: 0.3, ease: "easeInOut" }
      }}
      className="bg-background/80 backdrop-blur-md border-r border-border/50 flex flex-col z-20 relative"
    >
      <div className={cn("mb-6 pt-4 px-4 flex items-center", isCollapsed ? "justify-center" : "justify-between")}>
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <h1 className="text-xl font-bold tracking-tighter text-foreground">
                JAYTECH
              </h1>
              <p className="text-[10px] text-blue-500 font-bold tracking-widest uppercase mt-0.5">Memory System</p>
            </motion.div>
          )}
        </AnimatePresence>
        
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            "p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors",
            isCollapsed && "mx-auto"
          )}
        >
          {isCollapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative",
                isActive 
                  ? "text-blue-600 dark:text-blue-400 font-medium bg-blue-50 dark:bg-blue-900/20" 
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                isCollapsed && "justify-center px-2"
              )
            }
          >
            <item.icon className="w-5 h-5 shrink-0" />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="whitespace-nowrap overflow-hidden"
                >
                  {item.label}
                </motion.span>
              )}
            </AnimatePresence>
            {isCollapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-md border border-border/50">
                {item.label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <div className={cn("mt-auto pt-4 pb-4 px-2 border-t border-border/50 space-y-2", isCollapsed && "flex flex-col items-center")}>
        <ThemeToggle className={cn("w-full", isCollapsed ? "justify-center px-0" : "justify-start")} showLabel={!isCollapsed} />
        <button className={cn(
          "w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors",
          isCollapsed ? "justify-center px-0" : "justify-start"
        )}>
          <Settings className="w-5 h-5 shrink-0" />
          {!isCollapsed && <span>Settings</span>}
        </button>
      </div>
    </motion.aside>
  )
}
