# JAYTECH Memory System

A modern, minimalist Electron application for managing memos, events, and records with an integrated calendar. Built with React, TypeScript, and SQLite.

## 📋 Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [IPC API Documentation](#ipc-api-documentation)
- [CRUD Operations](#crud-operations)
- [UI Components](#ui-components)
- [Setup Instructions](#setup-instructions)
- [Project Structure](#project-structure)
- [Design System](#design-system)

## 🛠 Tech Stack

### Core Technologies
- **Electron**: Desktop app framework (main, renderer, preload processes)
- **React 18**: UI library with hooks
- **TypeScript**: Type-safe JavaScript
- **Vite**: Build tool and dev server
- **electron-vite**: Electron-specific Vite configuration

### Styling & UI
- **TailwindCSS**: Utility-first CSS framework
- **Framer Motion**: Animation library
- **Lucide React**: Icon library
- **CSS Variables**: For theme (dark/light mode)

### Database
- **better-sqlite3**: Synchronous SQLite3 bindings
- **drizzle-orm**: Type-safe ORM
- **drizzle-kit**: Database migration tool

### Utilities
- **date-fns**: Date manipulation and formatting
- **clsx & tailwind-merge**: Conditional className utilities

## 🏗 Architecture

### Process Architecture

```
┌─────────────────────────────────────────┐
│           Main Process (Node.js)        │
│  - Database operations                  │
│  - IPC handlers                         │
│  - Window management                    │
└──────────────┬──────────────────────────┘
               │ IPC Communication
               │ (contextBridge)
┌──────────────┴──────────────────────────┐
│         Renderer Process (Browser)      │
│  - React UI                             │
│  - Components                           │
│  - State management                     │
└─────────────────────────────────────────┘
```

### File Structure

```
Memory/
├── src/
│   ├── main/                    # Main process (Electron)
│   │   ├── index.ts            # Entry point, window creation
│   │   └── db.ts               # Database setup and queries
│   │
│   ├── preload/                # Preload script (IPC bridge)
│   │   └── index.ts            # Context bridge API
│   │
│   └── renderer/               # Renderer process (React)
│       ├── index.html          # HTML entry point
│       ├── src/
│       │   ├── App.tsx         # Main React component with routing
│       │   ├── main.tsx        # React entry point
│       │   ├── utils.ts        # Utility functions (cn)
│       │   │
│       │   ├── components/
│       │   │   ├── AddRecordModal.tsx      # Modal for adding records
│       │   │   ├── AppLayout.tsx           # Main layout wrapper
│       │   │   ├── BlueAmbientBackground.tsx # Animated background
│       │   │   ├── Sidebar.tsx             # Collapsible sidebar
│       │   │   └── ThemeToggle.tsx         # Dark/light mode toggle
│       │   │
│       │   └── pages/
│       │       ├── Dashboard.tsx   # Overview with stats and recent activity
│       │       ├── Calendar.tsx    # Monthly calendar view
│       │       └── Records.tsx     # Table view of all records
│       │
│       └── assets/
│           └── index.css        # Global styles and Tailwind imports
│
├── drizzle/                     # Database migrations
│   └── schema.ts               # Drizzle schema definition
│
├── electron.vite.config.ts     # Electron + Vite configuration
├── tailwind.config.js          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Dependencies and scripts
```

## 💾 Database Schema

### Table: `records`

The app uses a single table to store all records (memos, events, logs).

```sql
CREATE TABLE records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content TEXT NOT NULL,           -- Main content/description
  date TEXT NOT NULL,               -- ISO 8601 date string (YYYY-MM-DD)
  type TEXT NOT NULL,               -- 'memo', 'event', or 'log'
  tags TEXT,                        -- JSON array string (e.g., '["work","important"]')
  metadata TEXT,                    -- JSON object for additional data
  createdAt INTEGER NOT NULL,       -- Unix timestamp (milliseconds)
  updatedAt INTEGER NOT NULL        -- Unix timestamp (milliseconds)
);
```

### Drizzle Schema (`drizzle/schema.ts`)

```typescript
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const records = sqliteTable('records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  content: text('content').notNull(),
  date: text('date').notNull(),
  type: text('type').notNull(),
  tags: text('tags'),
  metadata: text('metadata'),
  createdAt: integer('createdAt').notNull(),
  updatedAt: integer('updatedAt').notNull()
})
```

## 📡 IPC API Documentation

### Context Bridge Setup (`src/preload/index.ts`)

The preload script exposes safe APIs to the renderer process:

```typescript
import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  getRecords: () => ipcRenderer.invoke('get-records'),
  createRecord: (record) => ipcRenderer.invoke('create-record', record),
  updateRecord: (id, record) => ipcRenderer.invoke('update-record', id, record),
  deleteRecord: (id) => ipcRenderer.invoke('delete-record', id)
})
```

### TypeScript Declaration

Add to `src/renderer/src/env.d.ts`:

```typescript
interface Window {
  api: {
    getRecords: () => Promise<Array<{
      id: number
      content: string
      date: string
      type: string
      tags: string | null
      metadata: string | null
      createdAt: number
      updatedAt: number
    }>>
    createRecord: (record: {
      content: string
      date: string
      type: string
      tags?: string[]
      metadata?: any
    }) => Promise<any>
    updateRecord: (id: number, record: Partial<{
      content: string
      date: string
      type: string
      tags?: string[]
      metadata?: any
    }>) => Promise<any>
    deleteRecord: (id: number) => Promise<void>
  }
}
```

## 🔄 CRUD Operations

### CREATE Record

**Frontend (Renderer)**:
```typescript
// In AddRecordModal.tsx or any component
const handleSave = async () => {
  const newRecord = {
    content: 'My new memo',
    date: '2025-11-27',
    type: 'memo',
    tags: ['work', 'important'],
    metadata: { priority: 'high' }
  }
  
  await window.api.createRecord(newRecord)
  // Refresh records list
}
```

**Backend (Main Process)**:
```typescript
// In src/main/db.ts
export function createRecord(record: {
  content: string
  date: string
  type: string
  tags?: string[]
  metadata?: any
}) {
  const now = Date.now()
  
  const stmt = db.prepare(`
    INSERT INTO records (content, date, type, tags, metadata, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  
  const result = stmt.run(
    record.content,
    record.date,
    record.type,
    record.tags ? JSON.stringify(record.tags) : null,
    record.metadata ? JSON.stringify(record.metadata) : null,
    now,
    now
  )
  
  return result.lastInsertRowid
}

// In src/main/index.ts
ipcMain.handle('create-record', async (_, record) => {
  return createRecord(record)
})
```

### READ Records

**Frontend**:
```typescript
// Get all records
const records = await window.api.getRecords()

// Filter records in frontend
const memos = records.filter(r => r.type === 'memo')
const eventsToday = records.filter(r => {
  const today = new Date().toISOString().split('T')[0]
  return r.type === 'event' && r.date.startsWith(today)
})
```

**Backend**:
```typescript
// In src/main/db.ts
export function getRecords() {
  const stmt = db.prepare('SELECT * FROM records ORDER BY date DESC, createdAt DESC')
  return stmt.all()
}

// In src/main/index.ts
ipcMain.handle('get-records', async () => {
  return getRecords()
})
```

### UPDATE Record

**Frontend**:
```typescript
const handleUpdate = async (recordId: number) => {
  await window.api.updateRecord(recordId, {
    content: 'Updated content',
    tags: ['updated', 'edited']
  })
  // Refresh records list
}
```

**Backend**:
```typescript
// In src/main/db.ts
export function updateRecord(id: number, updates: Partial<{
  content: string
  date: string
  type: string
  tags: string[]
  metadata: any
}>) {
  const fields: string[] = []
  const values: any[] = []
  
  if (updates.content !== undefined) {
    fields.push('content = ?')
    values.push(updates.content)
  }
  if (updates.date !== undefined) {
    fields.push('date = ?')
    values.push(updates.date)
  }
  if (updates.type !== undefined) {
    fields.push('type = ?')
    values.push(updates.type)
  }
  if (updates.tags !== undefined) {
    fields.push('tags = ?')
    values.push(JSON.stringify(updates.tags))
  }
  if (updates.metadata !== undefined) {
    fields.push('metadata = ?')
    values.push(JSON.stringify(updates.metadata))
  }
  
  fields.push('updatedAt = ?')
  values.push(Date.now())
  values.push(id)
  
  const stmt = db.prepare(`UPDATE records SET ${fields.join(', ')} WHERE id = ?`)
  return stmt.run(...values)
}

// In src/main/index.ts
ipcMain.handle('update-record', async (_, id, updates) => {
  return updateRecord(id, updates)
})
```

### DELETE Record

**Frontend**:
```typescript
const handleDelete = async (recordId: number) => {
  if (confirm('Are you sure?')) {
    await window.api.deleteRecord(recordId)
    // Refresh records list
  }
}
```

**Backend**:
```typescript
// In src/main/db.ts
export function deleteRecord(id: number) {
  const stmt = db.prepare('DELETE FROM records WHERE id = ?')
  return stmt.run(id)
}

// In src/main/index.ts
ipcMain.handle('delete-record', async (_, id) => {
  return deleteRecord(id)
})
```

## 🎨 UI Components

### 1. AppLayout Component

**Purpose**: Main layout wrapper with sidebar and content area.

**Props**: 
```typescript
interface AppLayoutProps {
  children: ReactNode
}
```

**Features**:
- Renders BlueAmbientBackground
- Renders collapsible Sidebar
- Renders main content area with `children`

### 2. Sidebar Component

**Purpose**: Navigation sidebar with collapsible functionality.

**Features**:
- Toggle collapse/expand (80px ↔ 256px width)
- Auto-collapse on mobile (< 768px)
- Navigation items: Dashboard, Calendar, Records
- ThemeToggle integration
- Settings button
- Animated transitions with Framer Motion
- Tooltips on hover when collapsed

**State**:
```typescript
const [isCollapsed, setIsCollapsed] = useState(false)
```

### 3. ThemeToggle Component

**Purpose**: Toggle between dark and light modes.

**Props**:
```typescript
interface ThemeToggleProps {
  className?: string
  showLabel?: boolean
}
```

**Implementation**:
```typescript
const [theme, setTheme] = useState<"light" | "dark">("dark")

useEffect(() => {
  const root = window.document.documentElement
  root.classList.remove("light", "dark")
  root.classList.add(theme)
}, [theme])
```

### 4. BlueAmbientBackground Component

**Purpose**: Animated background with subtle blue orbs.

**Features**:
- Two animated blue orbs using Framer Motion
- Radial gradient overlay
- Smooth infinite loop animations
- Low opacity for subtlety

### 5. AddRecordModal Component

**Purpose**: Modal dialog for creating new records.

**Props**:
```typescript
interface AddRecordModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (record: any) => void
}
```

**Form Fields**:
- Content (textarea)
- Type (select: memo, event, log)
- Date (date input)
- Tags (comma-separated input)

### 6. Dashboard Page

**Purpose**: Overview of records with stats and recent activity.

**Features**:
- 4 stat cards (Total Records, Events Today, Total Memos, Total Events)
- Recent activity list (5 most recent records)
- Quick stats widget with circular progress
- Responsive grid layout

**Data Flow**:
```typescript
const [stats, setStats] = useState({
  totalRecords: 0,
  eventsToday: 0,
  memos: 0,
  events: 0
})
const [recentActivity, setRecentActivity] = useState<any[]>([])

useEffect(() => {
  async function loadDashboardData() {
    const records = await window.api.getRecords()
    // Calculate stats
    // Set recent activity
  }
  loadDashboardData()
}, [])
```

### 7. Calendar Page

**Purpose**: Monthly calendar view with record previews.

**Features**:
- Monthly grid view (7 days × 6 weeks)
- Day cells show up to 3 record previews
- Click day to see all records for that day
- Navigation: Previous/Next month
- Highlights: Today, selected day
- Responsive (compact on mobile)

**State**:
```typescript
const [currentDate, setCurrentDate] = useState(new Date())
const [records, setRecords] = useState<Record[]>([])
const [selectedDate, setSelectedDate] = useState<Date | null>(null)
```

**Date Logic**:
```typescript
import { 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval 
} from 'date-fns'

const monthStart = startOfMonth(currentDate)
const monthEnd = endOfMonth(monthStart)
const startDate = startOfWeek(monthStart)
const endDate = endOfWeek(monthEnd)
const days = eachDayOfInterval({ start: startDate, end: endDate })
```

### 8. Records Page

**Purpose**: Table view of all records with search and filter.

**Features**:
- Table with columns: Date, Content, Type, Tags, Actions
- Search by content or tags
- Edit/Delete actions (hover to show)
- Responsive (horizontal scroll on narrow screens)
- "Add Record" button (opens AddRecordModal)

**State**:
```typescript
const [records, setRecords] = useState<Record[]>([])
const [isLoading, setIsLoading] = useState(true)
const [isModalOpen, setIsModalOpen] = useState(false)
const [searchTerm, setSearchTerm] = useState('')

const filteredRecords = records.filter(record => 
  record.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
  (record.tags && record.tags.toLowerCase().includes(searchTerm.toLowerCase()))
)
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation

1. **Clone or create project**:
```bash
npm create @quick-start/electron MY_APP
cd MY_APP
```

2. **Install dependencies**:
```bash
npm install
```

3. **Install additional packages**:
```bash
npm install better-sqlite3 drizzle-orm framer-motion lucide-react date-fns clsx tailwind-merge
npm install -D drizzle-kit @types/better-sqlite3 tailwindcss postcss autoprefixer
```

4. **Initialize Tailwind**:
```bash
npx tailwindcss init -p
```

5. **Setup Drizzle**:
Create `drizzle.config.ts`:
```typescript
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './drizzle/schema.ts',
  out: './drizzle/migrations',
  dialect: 'sqlite'
})
```

6. **Create database schema**:
Create `drizzle/schema.ts` with the schema definition (see Database Schema section).

7. **Create database initialization**:
Create `src/main/db.ts` with database setup and CRUD functions.

8. **Setup IPC**:
- Update `src/preload/index.ts` with context bridge
- Update `src/main/index.ts` with IPC handlers

9. **Create UI components**:
Copy all component code from the Component section.

10. **Configure Tailwind**:
Update `tailwind.config.js`:
```javascript
module.exports = {
  content: [
    "./src/renderer/index.html",
    "./src/renderer/src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Add custom color tokens
      }
    }
  },
  plugins: []
}
```

11. **Add global styles**:
Update `src/renderer/src/assets/index.css` with CSS variables for theming.

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Package

```bash
npm run build:mac     # macOS
npm run build:win     # Windows
npm run build:linux   # Linux
```

## 🎨 Design System

### Color Palette

**Blue Accent** (Primary):
- `blue-50` to `blue-900` (TailwindCSS)
- Used for: Active states, buttons, highlights

**Neutral Base**:
- `slate-50` to `slate-950`
- Used for: Text, backgrounds, borders

### Dark Mode

CSS Variables (in `:root` and `.dark`):
```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --card-foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  /* ... more variables */
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: 222.2 84% 4.9%;
  --card-foreground: 210 40% 98%;
  --primary: 217.2 91.2% 59.8%;
  --primary-foreground: 222.2 47.4% 11.2%;
  /* ... more variables */
}
```

### Responsive Breakpoints
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px

### Animations

**Framer Motion Variants**:
- Fade in: `initial={{ opacity: 0 }}` → `animate={{ opacity: 1 }}`
- Slide up: `initial={{ y: 20 }}` → `animate={{ y: 0 }}`
- Stagger children: Use `variants` with `staggerChildren`

**Transitions**:
- Duration: 0.2s - 0.5s
- Easing: `easeOut`, `easeInOut`

### Typography
- Font Family: System font stack (default) or Inter/Outfit
- Font Sizes: `text-xs` to `text-4xl`
- Font Weights: `font-medium`, `font-semibold`, `font-bold`

## 📝 Key Implementation Details

### Database Initialization

**Location**: `src/main/db.ts`

```typescript
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import * as schema from '../../drizzle/schema'
import path from 'path'
import { app } from 'electron'

const dbPath = path.join(app.getPath('userData'), 'memory.db')
const sqlite = new Database(dbPath)
export const db = drizzle(sqlite, { schema })

// Run migrations
migrate(db, { migrationsFolder: './drizzle/migrations' })

// Export CRUD functions
export function getRecords() { /* ... */ }
export function createRecord(record) { /* ... */ }
export function updateRecord(id, updates) { /* ... */ }
export function deleteRecord(id) { /* ... */ }
```

### Main Process Setup

**Location**: `src/main/index.ts`

```typescript
import { app, BrowserWindow, ipcMain } from 'electron'
import { getRecords, createRecord, updateRecord, deleteRecord } from './db'

// Register IPC handlers
ipcMain.handle('get-records', async () => {
  return getRecords()
})

ipcMain.handle('create-record', async (_, record) => {
  return createRecord(record)
})

ipcMain.handle('update-record', async (_, id, updates) => {
  return updateRecord(id, updates)
})

ipcMain.handle('delete-record', async (_, id) => {
  return deleteRecord(id)
})

// Window creation
app.whenReady().then(() => {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })
  // Load app...
})
```

### Routing Setup

**Location**: `src/renderer/src/App.tsx`

```typescript
import { HashRouter, Routes, Route } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { Dashboard } from './pages/Dashboard'
import { CalendarPage } from './pages/Calendar'
import { RecordsPage } from './pages/Records'

function App() {
  return (
    <HashRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/records" element={<RecordsPage />} />
        </Routes>
      </AppLayout>
    </HashRouter>
  )
}
```

## 🔧 Utility Functions

### cn (className utility)

**Location**: `src/renderer/src/utils.ts`

```typescript
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Usage**:
```typescript
<div className={cn(
  "base-class",
  condition && "conditional-class",
  "override-class"
)} />
```

## 📦 Package.json Scripts

```json
{
  "scripts": {
    "dev": "electron-vite dev",
    "build": "npm run typecheck && electron-vite build",
    "preview": "electron-vite preview",
    "start": "electron-vite preview",
    "typecheck": "npm run typecheck:node && npm run typecheck:web",
    "typecheck:node": "tsc --noEmit -p tsconfig.node.json --composite false",
    "typecheck:web": "tsc --noEmit -p tsconfig.web.json --composite false"
  }
}
```

## 🐛 Common Issues & Solutions

### Issue: Database not persisting
**Solution**: Check `app.getPath('userData')` path. Ensure write permissions.

### Issue: IPC not working
**Solution**: Verify `contextBridge` in preload, check `ipcMain.handle` names match `ipcRenderer.invoke`.

### Issue: Dark mode not applying
**Solution**: Check `.dark` class on `documentElement`, verify CSS variables are defined.

### Issue: Build fails
**Solution**: Run `npm run typecheck` to find TypeScript errors. Check native dependencies (better-sqlite3) are properly rebuilt for Electron.

---

**Created by JAYTECH** | Memory System v1.0.0
