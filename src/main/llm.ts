import path from 'path'
import { app, BrowserWindow } from 'electron'
import { createRecord, getRecords } from './db'
import fs from 'fs'

let session: any = null
const MODEL_URL = 'https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF/resolve/main/Llama-3.2-1B-Instruct-Q4_K_M.gguf'

export async function downloadModel(window: BrowserWindow) {
  try {
    const modelPath = path.join(process.resourcesPath, 'models', 'computer.gguf')
    const devModelPath = path.join(app.getAppPath(), 'resources', 'models', 'computer.gguf')
    const finalPath = app.isPackaged ? modelPath : devModelPath
    const modelDir = path.dirname(finalPath)

    if (!fs.existsSync(modelDir)) {
      fs.mkdirSync(modelDir, { recursive: true })
    }

    if (fs.existsSync(finalPath)) {
      return true
    }

    console.log('Downloading model from:', MODEL_URL)
    window.webContents.send('model-download-progress', { status: 'starting', progress: 0 })

    const response = await fetch(MODEL_URL)
    if (!response.ok) throw new Error(`Failed to fetch model: ${response.statusText}`)
    if (!response.body) throw new Error('No response body')

    const totalLength = Number(response.headers.get('content-length')) || 0
    let downloaded = 0

    const reader = response.body.getReader()
    const fileStream = fs.createWriteStream(finalPath)

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      downloaded += value.length
      fileStream.write(Buffer.from(value))

      const progress = totalLength ? Math.round((downloaded / totalLength) * 100) : 0
      window.webContents.send('model-download-progress', { status: 'downloading', progress })
    }

    fileStream.end()
    window.webContents.send('model-download-progress', { status: 'completed', progress: 100 })
    console.log('Model downloaded successfully')
    return true

  } catch (error) {
    console.error('Download failed:', error)
    window.webContents.send('model-download-progress', { status: 'error', error: String(error) })
    return false
  }
}

export async function initializeLLM(window?: BrowserWindow) {
  try {
    const { getLlama, LlamaChatSession } = await import('node-llama-cpp')
    
    const modelPath = path.join(process.resourcesPath, 'models', 'computer.gguf')
    const devModelPath = path.join(app.getAppPath(), 'resources', 'models', 'computer.gguf')
    const finalPath = app.isPackaged ? modelPath : devModelPath

    // Check if model exists, if not and window is provided, try to download
    if (!fs.existsSync(finalPath)) {
      if (window) {
        const success = await downloadModel(window)
        if (!success) return false
      } else {
        console.log('Model missing and no window provided for download')
        return false
      }
    }

    console.log('Loading model from:', finalPath)

    const llama = await getLlama()
    const model = await llama.loadModel({
      modelPath: finalPath
    })

    const context = await model.createContext()
    
    session = new LlamaChatSession({
      contextSequence: context.getSequence()
    })
    
    console.log('LLM initialized successfully')
    return true
  } catch (error) {
    console.error('Failed to initialize LLM:', error)
    return false
  }
}

export async function chatWithComputer(message: string, window?: BrowserWindow) {
  if (!session) {
    const success = await initializeLLM(window)
    if (!success) {
      return "Hold up, I'm downloading my brain... (Check the progress bar!)"
    }
  }

  try {
    const response = await session!.prompt(message)
    
    const jsonMatch = response.match(/\{[\s\S]*"tool"[\s\S]*\}/)
    
    if (jsonMatch) {
      try {
        const toolCall = JSON.parse(jsonMatch[0])
        
        if (toolCall.tool === 'create_record') {
          await createRecord(toolCall.args)
          return `Bet. I added that for you. anything else?`
        }
        
        if (toolCall.tool === 'get_records') {
          const records = getRecords()
          const recent = (records as any[]).slice(0, 3).map(r => r.content).join(', ')
          return `Here's what I found recently: ${recent}`
        }
      } catch (e) {
        console.error('Failed to parse tool call', e)
      }
    }

    return response
  } catch (error) {
    console.error('Chat error:', error)
    return "My brain just glitched. Try again?"
  }
}
