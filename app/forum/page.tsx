"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { api } from "../services/api"
import {
  ArrowLeft,
  Plus,
  X,
  MessageSquare,
  Clock,
  Sparkles,
  Send,

} from "lucide-react"

interface Topic {
  id: string
  title: string
  content: string
  createdAt: string
  author: { id: string; username: string; avatar?: string | null }
  _count: { replies: number }
}

export default function ForumPage() {
  const router = useRouter()
  const [topics, setTopics] = useState<Topic[]>([])
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await api.get("/topics")
        setTopics(res.data)
      } catch (err) {
        console.log(err)
      } finally {
        setLoading(false)
      }
    }
    void fetchTopics()
  }, [])

  async function handleCreate() {
    if (!title.trim() || !content.trim()) return
    try {
      const token = localStorage.getItem("token")
      await api.post("/topics", { title, content }, { 
        headers: { Authorization: `Bearer ${token}` } 
      })
      setTitle("")
      setContent("")
      setCreating(false)
      const res = await api.get("/topics")
      setTopics(res.data)
    } catch (err) {
      console.log(err)
    }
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
          display: flex; justify-content: space-between; align-items: center;
          border-bottom: 1px solid #2f3336;
        }
        .topbar-left { display: flex; align-items: center; gap: 14px; }
        .back-btn {
          width: 34px; height: 34px; border-radius: 50%; border: none;
          background: transparent; color: #e7e9ea; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.15s;
        }
        .back-btn:hover { background: rgba(255,255,255,0.08); color: #1d9bf0; }
        .page-title { font-size: 20px; font-weight: 800; background: linear-gradient(135deg, #1d9bf0, #3b82f6); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .new-btn {
          background: #1d9bf0; color: #fff; border: none; border-radius: 999px;
          padding: 7px 18px; font-weight: 700; font-size: 14px;
          cursor: pointer; transition: background 0.15s; display: flex; align-items: center; gap: 6px;
        }
        .new-btn:hover { background: #1a8cd8; }

        .create-box {
          padding: 12px 16px;
          border-bottom: 1px solid #2f3336;
          display: flex; gap: 12px;
          background: rgba(0,0,0,0.5);
        }
        .create-av {
          width: 40px; height: 40px; border-radius: 50%;
          background: linear-gradient(135deg, #1d9bf0, #3b82f6);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; color: #fff; flex-shrink: 0;
        }
        .create-right { flex: 1; }
        .create-right input, .create-right textarea {
          width: 100%; background: transparent; border: none;
          border-bottom: 1px solid #2f3336; outline: none;
          color: #e7e9ea; padding: 8px 4px; margin-bottom: 8px;
          font-family: Inter;
        }
        .create-right input:focus, .create-right textarea:focus { border-bottom-color: #1d9bf0; }
        .create-right input { font-size: 18px; font-weight: 700; }
        .create-right textarea { font-size: 15px; resize: none; }
        .create-btns { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
        .cancel-btn {
          background: transparent; color: #e7e9ea; border: 1px solid #536471;
          border-radius: 999px; padding: 6px 16px; cursor: pointer; display: flex; align-items: center; gap: 6px;
          transition: all 0.15s;
        }
        .cancel-btn:hover { border-color: #1d9bf0; color: #1d9bf0; }
        .submit-btn {
          background: #1d9bf0; color: #fff; border: none; border-radius: 999px;
          padding: 6px 16px; cursor: pointer; display: flex; align-items: center; gap: 6px;
          transition: background 0.15s;
        }
        .submit-btn:hover { background: #1a8cd8; }
        .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        .topic-card {
          display: flex; gap: 12px;
          padding: 12px 16px;
          border-bottom: 1px solid #2f3336;
          cursor: pointer; transition: background 0.15s;
        }
        .topic-card:hover { background: rgba(255,255,255,0.02); }
        .tav {
          position: relative;
          width: 40px; height: 40px; border-radius: 50%;
          background: linear-gradient(135deg, #1d9bf0, #3b82f6);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; color: #fff; overflow: hidden; flex-shrink: 0;
        }
        .avatar-img { object-fit: cover; }
        .tbody { flex: 1; min-width: 0; }
        .tmeta { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; flex-wrap: wrap; }
        .tauthor { font-weight: 700; font-size: 15px; color: #e7e9ea; }
        .tauthor:hover { text-decoration: underline; }
        .thandle { color: #536471; font-size: 14px; }
        .tdot { color: #536471; }
        .tdate { color: #536471; font-size: 14px; display: flex; align-items: center; gap: 4px; }
        .ttitle { font-size: 16px; font-weight: 700; margin-bottom: 4px; color: #e7e9ea; }
        .tpreview {
          font-size: 14px; color: #71767b; line-height: 1.4;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
        }
        .tfooter { margin-top: 8px; }
        .tstat {
          color: #536471; font-size: 13px; background: none; border: none;
          cursor: pointer; padding: 4px 8px; border-radius: 999px;
          display: inline-flex; align-items: center; gap: 6px;
          transition: all 0.15s;
        }
        .tstat:hover { color: #1d9bf0; background: rgba(29,155,240,0.1); }

        .empty { 
          padding: 80px 16px; text-align: center; color: #536471;
          display: flex; flex-direction: column; align-items: center; gap: 16px;
        }
        .spinner {
          width: 28px; height: 28px; border: 3px solid #2f3336;
          border-top-color: #1d9bf0; border-radius: 50%;
          animation: spin 0.7s linear infinite; margin: 60px auto;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="root">
        <div className="topbar">
          <div className="topbar-left">
            <button className="back-btn" onClick={() => router.push("/feed")}>
              <ArrowLeft size={18} />
            </button>
            <span className="page-title">Fórum</span>
          </div>
          <button className="new-btn" onClick={() => setCreating(!creating)}>
            {creating ? <X size={14} /> : <Plus size={14} />}
            {creating ? "Cancelar" : "Novo"}
          </button>
        </div>

        {creating && (
          <div className="create-box">
            <div className="create-av">
              <Sparkles size={20} />
            </div>
            <div className="create-right">
              <input
                placeholder="Título do tópico"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                rows={3}
                placeholder="Sobre o que é esse tópico?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <div className="create-btns">
                <button className="cancel-btn" onClick={() => setCreating(false)}>
                  <X size={14} />
                  Cancelar
                </button>
                <button className="submit-btn" onClick={handleCreate} disabled={!title.trim() || !content.trim()}>
                  <Send size={14} />
                  Publicar
                </button>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="spinner" />
        )}

        {!loading && topics.length === 0 && (
          <div className="empty">
            <MessageSquare size={48} />
            <div>Nenhum tópico ainda</div>
            <button className="new-btn" onClick={() => setCreating(true)} style={{ marginTop: 8 }}>
              <Plus size={14} />
              Criar primeiro tópico
            </button>
          </div>
        )}

        {topics.map(topic => (
          <div className="topic-card" key={topic.id} onClick={() => router.push(`/forum/${topic.id}`)}>
            <div className="tav">
              {topic.author.avatar ? (
                <Image
                  src={topic.author.avatar}
                  alt=""
                  fill
                  className="avatar-img"
                  sizes="40px"
                />
              ) : (
                topic.author.username?.[0]?.toUpperCase() ?? "?"
              )}
            </div>
            <div className="tbody">
              <div className="tmeta">
                <span className="tauthor">{topic.author.username}</span>
                <span className="thandle">@{topic.author.username.toLowerCase()}</span>
                <span className="tdot">·</span>
                <span className="tdate">
                  <Clock size={12} />
                  {new Date(topic.createdAt).toLocaleDateString("pt-BR", { month: "short", day: "numeric" })}
                </span>
              </div>
              <p className="ttitle">{topic.title}</p>
              <p className="tpreview">{topic.content}</p>
              <div className="tfooter">
                <button className="tstat">
                  <MessageSquare size={14} />
                  {topic._count.replies} {topic._count.replies === 1 ? "resposta" : "respostas"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}