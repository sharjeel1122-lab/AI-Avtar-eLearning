
"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { ArrowLeft, Send, User, Bot, Loader2, Mic, MicOff, Volume2, VolumeX } from "lucide-react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"

interface Message {
  id: string
  type: "user" | "assistant"
  content: string
  timestamp: Date
}

interface AvatarData {
  id: string
  name: string
  description: string
  image: string
  expertise: string[]
  gradient: string
  welcomeMessage: string
}

interface AvatarChatInterfaceProps {
  avatar: AvatarData
}

const sampleQuestions = {
  "business-consultant": [
    "How do I build a compelling business case for new technology?",
    "What's the best approach to strategic planning for SMBs?",
    "How can I improve decision-making processes in my team?"
  ],
  "finance-expert": [
    "How should I optimize cash flow for a service business?", 
    "What are key KPIs for financial performance monitoring?",
    "How do I present financial reports to non-finance stakeholders?"
  ],
  "general-instructor": [
    "What's an effective training program structure?",
    "How do I design engaging learning experiences?",
    "What are best practices for skill assessment?"
  ]
}

export function AvatarChatInterface({ avatar }: AvatarChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isInitialized, setIsInitialized] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState("")
  
  // Voice-related state
  const [isListening, setIsListening] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const [speechEnabled, setSpeechEnabled] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [recognition, setRecognition] = useState<any>(null)
  const [speechSynthesis, setSpeechSynthesis] = useState<SpeechSynthesis | null>(null)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const currentAudioRef = useRef<HTMLAudioElement | null>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, streamingContent])

  useEffect(() => {
    if (!isInitialized) {
      const welcomeMsg = avatar.welcomeMessage || `Hello! I'm ${avatar.name}, your ${avatar.description.toLowerCase()}. How can I help you today?`
      setMessages([
        {
          id: "welcome",
          type: "assistant", 
          content: welcomeMsg,
          timestamp: new Date()
        }
      ])
      setIsInitialized(true)
    }
  }, [avatar.welcomeMessage, avatar.name, avatar.description, isInitialized])

  // Initialize speech recognition and synthesis
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Initialize Speech Recognition
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        const recognitionInstance = new SpeechRecognition()
        recognitionInstance.continuous = false
        recognitionInstance.interimResults = false
        recognitionInstance.lang = 'en-US'
        
        recognitionInstance.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript
          setInputValue(transcript)
          setIsListening(false)
        }
        
        recognitionInstance.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error)
          setIsListening(false)
        }
        
        recognitionInstance.onend = () => {
          setIsListening(false)
        }
        
        setRecognition(recognitionInstance)
        setVoiceEnabled(true)
      }
      
      // Initialize Speech Synthesis
      if (window.speechSynthesis) {
        setSpeechSynthesis(window.speechSynthesis)
      }
    }

    // Cleanup function
    return () => {
      if (currentAudioRef.current) {
        currentAudioRef.current.pause()
        currentAudioRef.current = null
      }
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  // Voice functions
  const startListening = useCallback(() => {
    if (recognition && !isListening) {
      setIsListening(true)
      recognition.start()
    }
  }, [recognition, isListening])

  const stopListening = useCallback(() => {
    if (recognition && isListening) {
      recognition.stop()
      setIsListening(false)
    }
  }, [recognition, isListening])

  const speakText = useCallback(async (text: string) => {
    if (speechEnabled && !isPlaying && text.trim()) {
      try {
        setIsPlaying(true)
        
        // Stop any current audio
        if (currentAudioRef.current) {
          currentAudioRef.current.pause()
          currentAudioRef.current = null
        }
        
        // Select voice based on avatar
        let voice = 'nova' // Default: natural female voice
        if (avatar.id === 'finance-expert') {
          voice = 'nova' // Professional, clear female voice
        } else if (avatar.id === 'business-consultant') {
          voice = 'alloy' // Professional, neutral voice
        } else {
          voice = 'nova' // Friendly, educational female voice
        }
        
        // Call our TTS API
        const response = await fetch('/api/text-to-speech', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: text,
            voice: voice
          }),
        })
        
        if (!response.ok) {
          throw new Error('TTS request failed')
        }
        
        const audioBlob = await response.blob()
        const audioUrl = URL.createObjectURL(audioBlob)
        const audio = new Audio(audioUrl)
        
        currentAudioRef.current = audio
        
        audio.onended = () => {
          setIsPlaying(false)
          URL.revokeObjectURL(audioUrl)
          currentAudioRef.current = null
        }
        
        audio.onerror = () => {
          setIsPlaying(false)
          URL.revokeObjectURL(audioUrl)
          currentAudioRef.current = null
          console.error('Audio playback failed')
        }
        
        await audio.play()
        
      } catch (error) {
        console.error('TTS Error:', error)
        setIsPlaying(false)
        // Fallback to browser speech synthesis if API fails
        if (speechSynthesis) {
          const utterance = new SpeechSynthesisUtterance(text)
          utterance.rate = 0.9
          utterance.onend = () => setIsPlaying(false)
          utterance.onerror = () => setIsPlaying(false)
          speechSynthesis.speak(utterance)
        }
      }
    }
  }, [speechEnabled, isPlaying, avatar.id])

  const stopSpeaking = useCallback(() => {
    // Stop high-quality audio if playing
    if (currentAudioRef.current) {
      currentAudioRef.current.pause()
      currentAudioRef.current = null
    }
    
    // Also stop browser speech synthesis as fallback
    if (speechSynthesis) {
      speechSynthesis.cancel()
    }
    
    setIsPlaying(false)
  }, [speechSynthesis])

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue.trim(),
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue("")
    setIsLoading(true)
    setStreamingContent("")

    try {
      const response = await fetch(`/api/avatar/${avatar.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage.content,
          chatHistory: messages
        })
      })

      if (!response.ok) {
        throw new Error("Failed to get response")
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let content = ""

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          
          const chunk = decoder.decode(value)
          const lines = chunk.split('\n')
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') {
                const assistantMessage: Message = {
                  id: Date.now().toString(),
                  type: "assistant",
                  content: content,
                  timestamp: new Date()
                }
                setMessages(prev => [...prev, assistantMessage])
                setStreamingContent("")
                setIsLoading(false)
                
                // Auto-speak AI response if speech is enabled
                if (speechEnabled && content) {
                  setTimeout(() => speakText(content), 500)
                }
                return
              }
              
              try {
                const parsed = JSON.parse(data)
                const deltaContent = parsed.choices?.[0]?.delta?.content || ""
                if (deltaContent) {
                  content += deltaContent
                  setStreamingContent(content)
                }
              } catch (e) {
                // Skip invalid JSON
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Error sending message:", error)
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        type: "assistant",
        content: "I apologize, but I'm having trouble responding right now. Please try again.",
        timestamp: new Date()
      }])
      setIsLoading(false)
      setStreamingContent("")
    }
  }

  const handleSampleQuestion = (question: string) => {
    setInputValue(question)
    inputRef.current?.focus()
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-80 bg-white/80 backdrop-blur-sm border-r p-6 flex flex-col">
        <Link href="/" className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Avatars
        </Link>

        <div className="text-center mb-6">
          <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r ${avatar.gradient} p-1`}>
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
              <Avatar className="h-16 w-16">
                <AvatarImage src={avatar.image} alt={avatar.name} className="object-cover" />
                <AvatarFallback>
                  <Bot className="h-8 w-8" />
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
          <h2 className="text-xl font-bold">{avatar.name}</h2>
          <p className="text-sm text-gray-600 mt-1">{avatar.description}</p>
        </div>

        <div className="mb-6">
          <h3 className="font-medium mb-3">Expertise Areas</h3>
          <div className="flex flex-wrap gap-2">
            {avatar.expertise.map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
          </div>
        </div>

        {/* Voice Controls */}
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border">
          <h3 className="font-medium mb-3 text-sm flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-blue-600" />
            Premium Voice Features
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium">High-Quality AI Voice</span>
              </div>
              <Switch 
                checked={speechEnabled} 
                onCheckedChange={setSpeechEnabled}
              />
            </div>
            
            <div className="text-xs text-gray-600 mb-2">
              🎯 Natural ChatGPT-like voice quality
            </div>
            
            {voiceEnabled && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mic className="h-4 w-4 text-gray-600" />
                  <span className="text-sm">Voice Input</span>
                </div>
                <Badge variant={voiceEnabled ? "default" : "secondary"} className="text-xs">
                  {voiceEnabled ? "Available" : "Not Available"}
                </Badge>
              </div>
            )}
            
            {isPlaying && (
              <div className="flex items-center gap-2 text-sm text-blue-600 bg-white/60 p-2 rounded">
                <Volume2 className="h-4 w-4 animate-pulse" />
                <span className="font-medium">Speaking with premium voice...</span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={stopSpeaking}
                  className="h-6 px-2 text-xs"
                >
                  <VolumeX className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1">
          <h3 className="font-medium mb-3">Try these questions:</h3>
          <div className="space-y-2">
            {sampleQuestions[avatar.id as keyof typeof sampleQuestions]?.map((question, index) => (
              <button
                key={index}
                onClick={() => handleSampleQuestion(question)}
                className="w-full text-left p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors text-sm"
              >
                "{question}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm border-b p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={avatar.image} alt={avatar.name} className="object-cover" />
              <AvatarFallback>
                <Bot className="h-5 w-5" />
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-semibold">{avatar.name}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className={`w-2 h-2 rounded-full ${
                  isPlaying ? 'bg-blue-500 animate-pulse' : 'bg-green-500'
                }`}></div>
                {isPlaying ? 'Speaking...' : 'Online • Fast responses'}
                {speechEnabled && (
                  <Volume2 className="h-3 w-3 text-blue-500" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          <div className="max-w-4xl mx-auto space-y-6">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`flex gap-3 ${message.type === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`p-2 rounded-full ${message.type === "user" ? "bg-blue-100" : "bg-gray-100"}`}>
                    {message.type === "user" ? 
                      <User className="h-5 w-5 text-blue-600" /> : 
                      <Bot className="h-5 w-5 text-gray-600" />
                    }
                  </div>
                  <Card className={`max-w-[80%] ${message.type === "user" ? "bg-blue-50" : "bg-white"}`}>
                    <CardContent className="p-4">
                      <p className="text-gray-900 whitespace-pre-wrap">{message.content}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Streaming message */}
            {isLoading && streamingContent && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="p-2 rounded-full bg-gray-100">
                  <Bot className="h-5 w-5 text-gray-600" />
                </div>
                <Card className="max-w-[80%] bg-white">
                  <CardContent className="p-4">
                    <p className="text-gray-900 whitespace-pre-wrap">{streamingContent}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Loader2 className="h-3 w-3 animate-spin text-gray-400" />
                      <p className="text-xs text-gray-500">Typing...</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {isLoading && !streamingContent && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="p-2 rounded-full bg-gray-100">
                  <Bot className="h-5 w-5 text-gray-600" />
                </div>
                <Card className="max-w-[80%] bg-white">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <p className="text-gray-600">Thinking...</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
          <div ref={messagesEndRef} />
        </ScrollArea>

        {/* Input */}
        <div className="bg-white/80 backdrop-blur-sm border-t p-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Input
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={isListening ? "Listening... speak now" : "Ask me anything or use voice input..."}
                  className={`pr-12 ${isListening ? 'border-red-300 bg-red-50' : ''}`}
                  disabled={isLoading}
                />
                {voiceEnabled && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={isListening ? stopListening : startListening}
                    disabled={isLoading}
                    className={`absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 ${
                      isListening ? 'text-red-500 hover:text-red-600' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="h-4 w-4 animate-pulse" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </Button>
                )}
              </div>
              <Button 
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isLoading}
                className={`bg-gradient-to-r ${avatar.gradient} hover:opacity-90 text-white`}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs text-gray-500">
                {voiceEnabled 
                  ? "Type your message, use voice input, or try the sample questions above" 
                  : "AI responses tailored to your specific role and industry context"
                }
              </p>
              {isListening && (
                <div className="flex items-center gap-1 text-xs text-red-500">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span>Recording...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
