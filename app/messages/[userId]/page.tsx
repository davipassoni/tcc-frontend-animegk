"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useRouter, useParams } from "next/navigation"
import { api } from "../../services/api"
import {
  ArrowLeft,
  Send,
  MoreHorizontal,
  Phone,
  Video,
  Image as ImageIcon,
  Smile,
  CheckCheck,
  Clock,
  Paperclip as PaperclipIcon,
  MessageSquare
} from "lucide-react"

interface Message {
  id: string
  content: string
  createdAt: string
  senderId: string
  sender: { id: string; username: string; avatar?: string | null }
}

export default function ChatPage() {
  const router = useRouter()
  const params = useParams()
  const otherId = params.userId as string

  const myId = typeof window !== "undefined" ? localStorage.getItem("userId") : null
  const hasLoaded = useRef(false)

  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState("")
  const [otherName, setOtherName] = useState("")
  const [otherAvatar, setOtherAvatar] = useState<string | null>(null)
  const [isTyping, setIsTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  const loadMessages = useCallback(async () => {
    try {
      const token = localStorage.getItem("token")
      const res = await api.get(`/messages/${otherId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setMessages(res.data)
    } catch (err) {
      console.log(err)
    }
  }, [otherId])

  const loadOtherUser = useCallback(async () => {
    try {
      const res = await api.get(`/users/${otherId}`)
      setOtherName(res.data.username)
      setOtherAvatar(res.data.avatar || null)
    } catch (err) {
      console.log(err)
    }
  }, [otherId])

  useEffect(() => {
    if (hasLoaded.current) return
    hasLoaded.current = true

    const fetchData = async () => {
      await Promise.all([loadMessages(), loadOtherUser()])
    }
    fetchData()

    intervalRef.current = setInterval(() => {
      loadMessages()
    }, 3000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current) 
    }
  }, [loadMessages, loadOtherUser])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  async function handleSend() {
    if (!text.trim()) return
    try {
      const token = localStorage.getItem("token")
      await api.post("/messages", { receiverId: otherId, content: text }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setText("")
      await loadMessages()
    } catch (err) {
      console.log(err)
    }
  }

  function formatTime(date: string) {
    return new Date(date).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
  }

  function formatDate(date: string) {
    const msgDate = new Date(date)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (msgDate.toDateString() === today.toDateString()) {
      return "Hoje"
    } else if (msgDate.toDateString() === yesterday.toDateString()) {
      return "Ontem"
    } else {
      return msgDate.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
    }
  }

  
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatDate(message.createdAt)
    if (!groups[date]) groups[date] = []
    groups[date].push(message)
    return groups
  }, {} as Record<string, Message[]>)

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #000; color: #e7e9ea; font-family: 'Inter', sans-serif; }

        .chat-root {
          max-width: 600px; margin: 0 auto;
          display: flex; flex-direction: column; height: 100vh;
          border-left: 1px solid #2f3336;
          border-right: 1px solid #2f3336;
        }

        .chat-header {
          display: flex; align-items: center; gap: 12px;
          padding: 12px 16px;
          background: rgba(0,0,0,0.92); backdrop-filter: blur(14px);
          border-bottom: 1px solid #2f3336;
          position: sticky; top: 0; z-index: 10;
        }
        .back-btn {
          background: none; border: none; color: #e7e9ea;
          cursor: pointer; padding: 8px;
          display: flex; align-items: center; justify-content: center;
          border-radius: 50%; transition: all 0.15s;
        }
        .back-btn:hover { background: rgba(255,255,255,0.08); color: #1d9bf0; }
        
        .user-info {
          flex: 1; display: flex; align-items: center; gap: 10px;
          cursor: pointer;
        }
        .user-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background: linear-gradient(135deg, #1d9bf0, #3b82f6);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; color: #fff; overflow: hidden;
        }
        .user-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .user-details { flex: 1; }
        .user-name { font-weight: 700; font-size: 15px; color: #e7e9ea; }
        .user-status { font-size: 12px; color: #536471; display: flex; align-items: center; gap: 4px; }
        .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #00ba7c; display: inline-block; }
        
        .header-actions { display: flex; gap: 4px; }
        .header-btn {
          width: 34px; height: 34px; border-radius: 50%;
          background: transparent; border: none;
          color: #e7e9ea; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s;
        }
        .header-btn:hover { background: rgba(29,155,240,0.1); color: #1d9bf0; }

        .messages-area {
          flex: 1; overflow-y: auto; padding: 16px;
          display: flex; flex-direction: column; gap: 16px;
        }
        .messages-area::-webkit-scrollbar { width: 4px; }
        .messages-area::-webkit-scrollbar-track { background: transparent; }
        .messages-area::-webkit-scrollbar-thumb { background: #2f3336; border-radius: 4px; }

        .date-divider {
          text-align: center; margin: 8px 0;
          position: relative;
        }
        .date-divider span {
          background: #000; padding: 4px 12px;
          font-size: 12px; color: #536471;
          border-radius: 999px;
        }

        .msg-row { display: flex; margin-bottom: 8px; }
        .msg-row.mine { justify-content: flex-end; }
        .msg-row.theirs { justify-content: flex-start; }

        .bubble {
          max-width: 72%; padding: 10px 14px;
          border-radius: 18px; font-size: 14px; line-height: 1.5;
          word-break: break-word; position: relative;
        }
        .mine .bubble {
          background: #1d9bf0; color: #fff;
          border-bottom-right-radius: 4px;
        }
        .theirs .bubble {
          background: #16181c; color: #e7e9ea;
          border: 1px solid #2f3336;
          border-bottom-left-radius: 4px;
        }
        .bubble-time {
          font-size: 10px; margin-top: 4px; opacity: 0.7;
          text-align: right; display: flex; align-items: center; justify-content: flex-end; gap: 4px;
        }
        .theirs .bubble-time { text-align: left; justify-content: flex-start; }

        .input-bar {
          display: flex; gap: 10px; align-items: center;
          padding: 12px 16px;
          border-top: 1px solid #2f3336;
          background: #000;
        }
        .input-bar input {
          flex: 1; background: #202327; border: none;
          border-radius: 999px; padding: 12px 16px;
          color: #e7e9ea; font-family: 'Inter', sans-serif;
          font-size: 14px; outline: none;
          transition: all 0.15s;
        }
        .input-bar input:focus { outline: 1px solid #1d9bf0; background: #1a1c20; }
        .input-bar input::placeholder { color: #536471; }
        
        .input-actions { display: flex; gap: 6px; }
        .input-btn {
          width: 40px; height: 40px; border-radius: 50%;
          background: transparent; border: none;
          color: #536471; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s;
        }
        .input-btn:hover { background: rgba(29,155,240,0.1); color: #1d9bf0; }
        
        .send-btn {
          width: 40px; height: 40px; border-radius: 50%;
          background: #1d9bf0; border: none; color: #fff;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: all 0.15s;
        }
        .send-btn:hover { background: #1a8cd8; transform: scale(1.05); }
        .send-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

        .empty {
          text-align: center; color: #536471; 
          display: flex; flex-direction: column;
          align-items: center; gap: 12px;
          padding: 60px 20px;
        }
        
        .typing-indicator {
          display: flex; align-items: center; gap: 8px;
          padding: 8px 16px; color: #536471; font-size: 12px;
        }
        .typing-dots { display: flex; gap: 4px; }
        .typing-dots span {
          width: 6px; height: 6px; border-radius: 50%;
          background: #536471; animation: typing 1.4s infinite;
        }
        .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
        .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes typing {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>

      <div className="chat-root">
        <div className="chat-header">
          <button className="back-btn" onClick={() => router.back()}>
            <ArrowLeft size={20} />
          </button>
          
          <div className="user-info" onClick={() => router.push(`/profile/${otherId}`)}>
            <div className="user-avatar">
              {otherAvatar ? (
                <img src={otherAvatar} alt={otherName} />
              ) : (
                otherName?.[0]?.toUpperCase() ?? "?"
              )}
            </div>
            <div className="user-details">
              <div className="user-name">{otherName || "Carregando..."}</div>
              <div className="user-status">
                <span className="status-dot" />
                Online
              </div>
            </div>
          </div>
          
          <div className="header-actions">
            <button className="header-btn" title="Chamada de voz">
              <Phone size={18} />
            </button>
            <button className="header-btn" title="Chamada de vídeo">
              <Video size={18} />
            </button>
            <button className="header-btn" title="Mais opções">
              <MoreHorizontal size={18} />
            </button>
          </div>
        </div>

        <div className="messages-area">
          {messages.length === 0 ? (
            <div className="empty">
              <MessageSquare size={48} />
              <div>Nenhuma mensagem ainda</div>
              <div style={{ fontSize: 13, color: "#536471" }}>
                Envie uma mensagem para {otherName || "este usuário"}
              </div>
            </div>
          ) : (
            Object.entries(groupedMessages).map(([date, dateMessages]) => (
              <div key={date}>
                <div className="date-divider">
                  <span>{date}</span>
                </div>
                {dateMessages.map((m) => {
                  const isMine = m.senderId === myId
                  return (
                    <div className={`msg-row ${isMine ? "mine" : "theirs"}`} key={m.id}>
                      <div className="bubble">
                        {m.content}
                        <div className="bubble-time">
                          <Clock size={10} />
                          {formatTime(m.createdAt)}
                          {isMine && <CheckCheck size={12} />}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ))
          )}
          
          {isTyping && (
            <div className="typing-indicator">
              <div className="typing-dots">
                <span />
                <span />
                <span />
              </div>
              <span>digitando...</span>
            </div>
          )}
          
          <div ref={bottomRef} />
        </div>

        <div className="input-bar">
          <div className="input-actions">
            <button className="input-btn" title="Anexar">
              <PaperclipIcon size={18} />
            </button>
            <button className="input-btn" title="Emoji">
              <Smile size={18} />
            </button>
          </div>
          
          <input
            placeholder="Escreva uma mensagem..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          
          <button 
            className="send-btn" 
            onClick={handleSend} 
            disabled={!text.trim()}
            title="Enviar"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </>
  )
}