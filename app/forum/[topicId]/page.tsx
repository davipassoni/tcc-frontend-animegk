"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"
import { api } from "../../services/api"

interface Reply {
  id: string
  content: string
  createdAt: string
  author: { id: string; username: string; avatar?: string | null }
}

interface Topic {
  id: string
  title: string
  content: string
  createdAt: string
  authorId: string
  author: { id: string; username: string; avatar?: string | null }
  replies: Reply[]
}

export default function ThreadPage() {
  const router = useRouter()
  const params = useParams()
  const topicId = params.topicId as string

  const myId = typeof window !== "undefined" ? localStorage.getItem("userId") : null

  const [topic, setTopic] = useState<Topic | null>(null)
  const [replyText, setReplyText] = useState("")
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const fetchTopic = async () => {
      try {
        const res = await api.get(`/topics/${topicId}`)
        setTopic(res.data)
      } catch (err) {
        console.log(err)
      }
    }
    void fetchTopic()
  }, [topicId])

  async function handleReply() {
    if (!replyText.trim()) return
    setSending(true)
    try {
      const token = localStorage.getItem("token")
      await api.post(`/topics/${topicId}/replies`, { content: replyText }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setReplyText("")
      const res = await api.get(`/topics/${topicId}`)
      setTopic(res.data)
    } catch (err) {
      console.log(err)
    } finally {
      setSending(false)
    }
  }

  async function handleDelete() {
    if (!confirm("Deletar este tópico?")) return
    try {
      const token = localStorage.getItem("token")
      await api.delete(`/topics/${topicId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      router.push("/forum")
    } catch (err) {
      console.log(err)
    }
  }

  if (!topic) {
    return (
      <div style={{ background: "#000", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div style={{ width: 28, height: 28, border: "3px solid #2f3336", borderTopColor: "#1d9bf0", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
      </div>
    )
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #000; color: #e7e9ea; font-family: Inter, sans-serif; }

        .root { max-width: 600px; margin: 0 auto; min-height: 100vh; border-left: 1px solid #2f3336; border-right: 1px solid #2f3336; }

        .topbar {
          position: sticky; top: 0; z-index: 30;
          background: rgba(0,0,0,0.85); backdrop-filter: blur(12px);
          height: 53px; padding: 0 16px;
          display: flex; align-items: center; gap: 20px;
          border-bottom: 1px solid #2f3336;
        }
        .back-btn {
          width: 34px; height: 34px; border-radius: 50%; border: none;
          background: transparent; color: #e7e9ea; font-size: 20px; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        }
        .back-btn:hover { background: rgba(255,255,255,0.08); }
        .topbar-title { font-size: 20px; font-weight: 700; flex: 1; }
        .del-btn {
          background: none; border: 1px solid #3a1a1a; color: #ff4d6d;
          border-radius: 999px; padding: 6px 14px; font-size: 13px;
          cursor: pointer;
        }
        .del-btn:hover { background: rgba(255,77,109,0.1); }

        .op { padding: 12px 16px; border-bottom: 1px solid #2f3336; }
        .op-header { display: flex; gap: 12px; margin-bottom: 12px; }
        .avatar {
          position: relative;
          width: 40px; height: 40px; border-radius: 50%;
          background: linear-gradient(135deg,#1d9bf0,#1a8cd8);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; color: #fff; overflow: hidden;
          flex-shrink: 0;
        }
        .avatar-img { object-fit: cover; }
        .op-info { flex: 1; }
        .op-name { font-weight: 700; font-size: 15px; }
        .op-handle { color: #536471; font-size: 14px; }
        .op-title { font-size: 20px; font-weight: 800; margin: 12px 0 8px; }
        .op-content { font-size: 15px; line-height: 1.5; }

        .replies-header { padding: 12px 16px; color: #536471; font-size: 13px; border-bottom: 1px solid #2f3336; }

        .reply-item { padding: 12px 16px; border-bottom: 1px solid #2f3336; display: flex; gap: 12px; }
        .reply-avatar {
          position: relative;
          width: 36px; height: 36px; border-radius: 50%;
          background: linear-gradient(135deg,#5b8cff,#a78bfa);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 13px; color: #fff; overflow: hidden;
          flex-shrink: 0;
        }
        .reply-body { flex: 1; }
        .reply-header { display: flex; gap: 6px; margin-bottom: 4px; flex-wrap: wrap; }
        .reply-name { font-weight: 700; font-size: 14px; }
        .reply-handle { color: #536471; font-size: 13px; }
        .reply-date { color: #536471; font-size: 12px; }
        .reply-text { font-size: 14px; line-height: 1.5; }

        .input-bar {
          position: fixed; bottom: 0; left: 0; right: 0;
          background: rgba(0,0,0,0.95); backdrop-filter: blur(12px);
          border-top: 1px solid #2f3336;
          padding: 12px 16px;
          max-width: 600px; margin: 0 auto;
          right: auto; left: auto;
        }
        .input-inner { display: flex; gap: 12px; align-items: center; }
        .reply-input {
          flex: 1; background: #000; border: 1px solid #2f3336;
          border-radius: 999px; padding: 12px 16px;
          color: #e7e9ea; font-size: 15px; outline: none;
        }
        .reply-input:focus { border-color: #1d9bf0; }
        .send-btn {
          width: 40px; height: 40px; border-radius: 50%;
          background: #1d9bf0; border: none; color: #fff;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
        }
        .send-btn:hover { background: #1a8cd8; }
        .send-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .empty-replies { text-align: center; padding: 40px 16px; color: #536471; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="root">
        <div className="topbar">
          <button className="back-btn" onClick={() => router.push("/forum")}>←</button>
          <span className="topbar-title">Thread</span>
          {topic.authorId === myId && (
            <button className="del-btn" onClick={handleDelete}>Deletar</button>
          )}
        </div>

        <div className="op">
          <div className="op-header">
            <div className="avatar">
              {topic.author.avatar ? (
                <Image src={topic.author.avatar} alt="" fill className="avatar-img" sizes="40px" />
              ) : (
                topic.author.username?.[0]?.toUpperCase()
              )}
            </div>
            <div className="op-info">
              <div className="op-name">{topic.author.username}</div>
              <div className="op-handle">@{topic.author.username.toLowerCase()}</div>
            </div>
          </div>
          <div className="op-title">{topic.title}</div>
          <div className="op-content">{topic.content}</div>
        </div>

        <div className="replies-header">{topic.replies.length} respostas</div>

        {topic.replies.length === 0 && (
          <div className="empty-replies">Seja o primeiro a responder! 👇</div>
        )}

        {topic.replies.map(reply => (
          <div className="reply-item" key={reply.id}>
            <div className="reply-avatar">
              {reply.author.avatar ? (
                <Image src={reply.author.avatar} alt="" fill className="avatar-img" sizes="36px" />
              ) : (
                reply.author.username?.[0]?.toUpperCase()
              )}
            </div>
            <div className="reply-body">
              <div className="reply-header">
                <span className="reply-name">{reply.author.username}</span>
                <span className="reply-handle">@{reply.author.username.toLowerCase()}</span>
                <span className="reply-date">·</span>
                <span className="reply-date">
                  {new Date(reply.createdAt).toLocaleDateString("pt-BR", { month: "short", day: "numeric" })}
                </span>
              </div>
              <div className="reply-text">{reply.content}</div>
            </div>
          </div>
        ))}

        <div className="input-bar">
          <div className="input-inner">
            <input
              className="reply-input"
              placeholder="Escreva sua resposta..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void handleReply()}
            />
            <button className="send-btn" onClick={() => void handleReply()} disabled={sending || !replyText.trim()}>
              ➤
            </button>
          </div>
        </div>
      </div>
    </>
  )
}