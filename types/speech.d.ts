
// Web Speech API TypeScript declarations
interface Window {
  SpeechRecognition: any
  webkitSpeechRecognition: any
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onerror: (event: any) => void
  onresult: (event: any) => void
  onstart: () => void
  onend: () => void
}

interface SpeechSynthesisUtterance {
  text: string
  voice: SpeechSynthesisVoice | null
  volume: number
  rate: number
  pitch: number
  onstart: (() => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
}

interface SpeechSynthesisVoice {
  name: string
  lang: string
  gender?: string
}

declare var SpeechRecognition: {
  new (): SpeechRecognition
}

declare var webkitSpeechRecognition: {
  new (): SpeechRecognition
}
