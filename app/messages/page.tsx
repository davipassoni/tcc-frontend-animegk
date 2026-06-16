"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { api } from "../services/api"

interface Conversation {
  userId: string
  username: string
  avatar?: string | null
  lastMessage: string
  lastMessageAt: string
}

export default function MessagesIndexPage() {
  const router = useRouter()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const myId = typeof window !== "undefined" ? localStorage.getItem("userId") : null

  useEffect(() => {
    const loadConversations = async () => {
      try {
        const token = localStorage.getItem("token")
        const res = await api.get("/messages/conversations", {
          headers: { Authorization: `Bearer ${token}` }
        })
        setConversations(res.data)
      } catch (err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    loadConversations()
  }, [])

  if (loading) {
    return (
      <div style={{ background: "#0e0e11", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div style={{ width: 28, height: 28, border: "3px solid #1f1f24", borderTopColor: "#ff4d6d", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
      </div>
    )
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0e0e11; color: #ede8e3; font-family: 'DM Sans', sans-serif; }

        .root { max-width: 600px; margin: 0 auto; min-height: 100vh; border-left: 1px solid #1f1f24; border-right: 1px solid #1f1f24; }

        .header {
          position: sticky; top: 0; z-index: 30;
          background: rgba(14,14,17,0.92); backdrop-filter: blur(14px);
          padding: 14px 16px;
          border-bottom: 1px solid #1f1f24;
          display: flex; align-items: center; gap: 12px;
        }
        .back-btn {
          background: none; border: none; color: #aaa;
          font-size: 20px; cursor: pointer; padding: 4px;
          display: flex; align-items: center;
        }
        .back-btn:hover { color: #fff; }
        .title {
          font-family: 'Syne', sans-serif;
          font-size: 18px; font-weight: 700;
        }

        .conv-item {
          display: flex; gap: 12px;
          padding: 14px 16px;
          border-bottom: 1px solid #1f1f24;
          cursor: pointer;
          transition: background 0.15s;
        }
        .conv-item:hover { background: rgba(255,255,255,0.03); }

        .avatar {
          position: relative;
          width: 50px; height: 50px; border-radius: 50%;
          background: linear-gradient(135deg, #ff4d6d, #ffb347);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 18px; color: #fff;
          overflow: hidden; flex-shrink: 0;
        }

        .conv-info { flex: 1; min-width: 0; }
        .conv-name {
          font-weight: 600; font-size: 15px; margin-bottom: 4px;
        }
        .conv-last {
          font-size: 13px; color: #888;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .conv-time {
          font-size: 11px; color: #666;
        }

        .empty {
          text-align: center;
          padding: 60px 20px;
          color: #666;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="root">
        <div className="header">
          <button className="back-btn" onClick={() => router.push("/feed")}>←</button>
          <span className="title">Mensagens</span>
        </div>

        {conversations.length === 0 ? (
          <div className="empty">
            <p> Nenhuma conversa ainda</p>
            <p style={{ fontSize: 13, marginTop: 8 }}>Comece a seguir alguém e envie uma mensagem!</p>
          </div>
        ) : (
          conversations.map(conv => (
            <div 
              className="conv-item" 
              key={conv.userId}
              onClick={() => router.push(`/messages/${conv.userId}`)}
            >
              <div className="avatar">
                {conv.avatar ? (
                  <Image
                    src={conv.avatar}
                    alt=""
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="50px"
                  />
                ) : (
                  conv.username?.[0]?.toUpperCase() ?? "?"
                )}
              </div>
              <div className="conv-info">
                <div className="conv-name">{conv.username}</div>
                <div className="conv-last">{conv.lastMessage}</div>
              </div>
              <div className="conv-time">
                {new Date(conv.lastMessageAt).toLocaleDateString("pt-BR", { 
                  hour: "2-digit", 
                  minute: "2-digit" 
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}