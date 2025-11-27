import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { Dashboard } from './pages/Dashboard'
import { CalendarPage } from './pages/Calendar'
import { RecordsPage } from './pages/Records'
import { RemindersPage } from './pages/Reminders'
import { Overlay } from './pages/Overlay'
import { AnimatePresence, motion } from 'framer-motion'

function AnimatedRoutes() {
  const location = useLocation()
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route 
          path="/" 
          element={
            <PageWrapper>
              <Dashboard />
            </PageWrapper>
          } 
        />
        <Route 
          path="/calendar" 
          element={
            <PageWrapper>
              <CalendarPage />
            </PageWrapper>
          } 
        />
        <Route 
          path="/records" 
          element={
            <PageWrapper>
              <RecordsPage />
            </PageWrapper>
          } 
        />
        <Route 
          path="/reminders" 
          element={
            <PageWrapper>
              <RemindersPage />
            </PageWrapper>
          } 
        />
        <Route 
          path="/overlay" 
          element={
            <Overlay />
          } 
        />
      </Routes>
    </AnimatePresence>
  )
}

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="h-full"
    >
      {children}
    </motion.div>
  )
}

function App() {
  return (
    <HashRouter>
      <AppLayout>
        <AnimatedRoutes />
      </AppLayout>
    </HashRouter>
  )
}

export default App
