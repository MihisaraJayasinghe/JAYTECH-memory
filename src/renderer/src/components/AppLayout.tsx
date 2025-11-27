import { ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { BlueAmbientBackground } from './BlueAmbientBackground'
import { ChatInterface } from './ChatInterface'

interface AppLayoutProps {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden relative transition-colors duration-300">
      <BlueAmbientBackground />
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-6 relative z-10">
        {children}
      </main>
      <ChatInterface />
    </div>
  )
}
