"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { api } from "../services/api"
import {
  Bookmark, Users, Mail, User, Sparkles, Flame,
  Image as ImageIcon, X, Loader2, Crown, Medal,
  Trophy, Heart, MessageSquare, Send, BookmarkCheck,
  BookmarkIcon, Compass, Share2, MoreHorizontal, Repeat2,
} from "lucide-react"


interface Author {
  id: string
  username: string
  avatar?: string | null
}

interface Comment {
  id: string
  content: string
  createdAt: string
  author: Author
}

interface Post {
  id: string
  content: string
  imageUrl?: string | null
  createdAt: string
  authorId: string
  author: Author
  likes: { userId: string }[]
  comments: Comment[]
}

interface Me {
  username: string
  avatar?: string | null
}

type Tab = "foryou" | "trending"


function timeAgo(dateStr: string) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (diff < 60) return `${diff}s`
  if (diff < 3600) return `${Math.floor(diff / 60)}m`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`
  return new Date(dateStr).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })
}

function Avatar({ src, name, size = 40 }: { src?: string | null; name?: string | null; size?: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "linear-gradient(135deg, #1d9bf0, #3b82f6)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontWeight: 700, fontSize: size * 0.38, color: "#fff",
      overflow: "hidden", flexShrink: 0,
    }}>
      {src
        ? <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : (name?.[0]?.toUpperCase() ?? "?")}
    </div>
  )
}


export default function FeedPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const loaded = useRef(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [posts, setPosts] = useState<Post[]>([])
  const [tab, setTab] = useState<Tab>("foryou")
  const [content, setContent] = useState("")
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageBase64, setImageBase64] = useState<string | null>(null)
  const [posting, setPosting] = useState(false)
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [myId, setMyId] = useState<string | null>(null)
  const [me, setMe] = useState<Me | null>(null)
  const [following, setFollowing] = useState<Set<string>>(new Set())
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set())
  const [openComments, setOpenComments] = useState<Set<string>>(new Set())
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({})
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [copied, setCopied] = useState<string | null>(null)
  const [charCount, setCharCount] = useState(0)
  const MAX_CHARS = 280

  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    const userId = localStorage.getItem("userId")
    const token = localStorage.getItem("token")
    setMyId(userId)
    if (userId && token) {
      api.get(`/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setMe(res.data)).catch(console.log)
      api.get("/bookmarks", { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setBookmarked(new Set<string>(res.data.map((p: Post) => p.id))))
        .catch(console.log)
    }
    loadPosts()
  }, [])

 
  useEffect(() => {
    if (!openMenu) return
    const handler = () => setOpenMenu(null)
    window.addEventListener("click", handler)
    return () => window.removeEventListener("click", handler)
  }, [openMenu])

  async function loadPosts() {
    setLoadingPosts(true)
    try {
      const res = await api.get("/posts")
      setPosts(res.data)
    } catch (err) { console.log(err) }
    finally { setLoadingPosts(false) }
  }

  const trendingPosts = [...posts].sort((a, b) => b.likes.length - a.likes.length)
  const displayPosts = tab === "trending" ? trendingPosts : posts

  
  function handleContentChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setContent(e.target.value)
    setCharCount(e.target.value.length)
    const el = textareaRef.current
    if (el) { el.style.height = "auto"; el.style.height = el.scrollHeight + "px" }
  }

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setImagePreview(reader.result as string)
      setImageBase64(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  function removeImage() {
    setImagePreview(null)
    setImageBase64(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  async function handleCreatePost() {
    if (!content.trim() && !imageBase64) return
    if (charCount > MAX_CHARS) return
    setPosting(true)
    try {
      const token = localStorage.getItem("token")
      await api.post("/posts", { content, imageUrl: imageBase64 ?? undefined }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setContent("")
      setCharCount(0)
      removeImage()
      if (textareaRef.current) textareaRef.current.style.height = "auto"
      await loadPosts()
    } catch (err) { console.log(err) }
    finally { setPosting(false) }
  }

  async function handleLike(postId: string) {
  
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p
      const already = p.likes.some(l => l.userId === myId!)
      return {
        ...p,
        likes: already
          ? p.likes.filter(l => l.userId !== myId!)
          : [...p.likes, { userId: myId! }]
      }
    }))
    try {
      const token = localStorage.getItem("token")
      await api.post(`/likes/${postId}`, {}, { headers: { Authorization: `Bearer ${token}` } })
    } catch { await loadPosts() }
  }

  async function handleFollow(targetId: string) {
    try {
      const token = localStorage.getItem("token")
      const res = await api.post(`/users/${targetId}/follow`, {}, { headers: { Authorization: `Bearer ${token}` } })
      setFollowing(prev => {
        const next = new Set(prev)
        if (res.data.following) next.add(targetId); else next.delete(targetId)
        return next
      })
    } catch (err) { console.log(err) }
  }

  async function handleBookmark(postId: string) {
    // Optimistic update
    setBookmarked(prev => {
      const next = new Set(prev)
      if (next.has(postId)) next.delete(postId); else next.add(postId)
      return next
    })
    try {
      const token = localStorage.getItem("token")
      const res = await api.post(`/bookmarks/${postId}`, {}, { headers: { Authorization: `Bearer ${token}` } })
      setBookmarked(prev => {
        const next = new Set(prev)
        if (res.data.bookmarked) next.add(postId); else next.delete(postId)
        return next
      })
    } catch {}
  }

  async function handleComment(postId: string) {
    const text = commentInputs[postId]?.trim()
    if (!text) return
    try {
      const token = localStorage.getItem("token")
      await api.post(`/posts/${postId}/comments`, { content: text }, { headers: { Authorization: `Bearer ${token}` } })
      setCommentInputs(prev => ({ ...prev, [postId]: "" }))
      await loadPosts()
    } catch (err) { console.log(err) }
  }

  function handleShare(postId: string) {
    const url = `${window.location.origin}/post/${postId}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(postId)
      setTimeout(() => setCopied(null), 2000)
    })
  }

  function toggleComments(postId: string) {
    setOpenComments(prev => {
      const next = new Set(prev)
      if (next.has(postId)) next.delete(postId); else next.add(postId)
      return next
    })
  }

  function isLiked(post: Post) {
    return post.likes.some(l => l.userId === myId)
  }

  const charOver = charCount > MAX_CHARS
  const charNearLimit = charCount > MAX_CHARS * 0.8

  if (!myId) {
    return (
      <div style={{ background: "#000", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <Loader2 size={28} style={{ color: "#1d9bf0", animation: "spin 0.7s linear infinite" }} />
      </div>
    )
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #000; color: #e7e9ea; font-family: Inter, sans-serif; }

        .feed-root { max-width: 600px; margin: 0 auto; min-height: 100vh; border-left: 1px solid #2f3336; border-right: 1px solid #2f3336; }

        /* Topbar */
        .topbar { position: sticky; top: 0; z-index: 20; background: rgba(0,0,0,0.88); backdrop-filter: blur(16px); border-bottom: 1px solid #2f3336; }
        .topbar-top { padding: 0 16px; height: 56px; display: flex; justify-content: space-between; align-items: center; }
        .logo { display: flex; align-items: center; gap: 8px; font-size: 21px; font-weight: 800; }
        .logo-text { background: linear-gradient(135deg, #1d9bf0, #60a5fa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .topbar-right { display: flex; gap: 2px; }
        .icon-btn { width: 38px; height: 38px; border-radius: 50%; border: none; background: transparent; color: #71767b; cursor: pointer; transition: .2s; display: flex; align-items: center; justify-content: center; }
        .icon-btn:hover { background: rgba(255,255,255,0.06); color: #e7e9ea; }

        /* Tabs */
        .tabs { display: flex; }
        .tab-btn { flex: 1; background: none; border: none; color: #71767b; padding: 15px 0; font-size: 15px; font-weight: 600; cursor: pointer; font-family: Inter; border-bottom: 3px solid transparent; transition: .15s; display: flex; align-items: center; justify-content: center; gap: 7px; }
        .tab-btn:hover { background: rgba(255,255,255,0.03); color: #e7e9ea; }
        .tab-btn.active { color: #e7e9ea; border-bottom-color: #1d9bf0; }

        /* Compose */
        .compose { padding: 14px 16px 12px; border-bottom: 1px solid #2f3336; display: flex; gap: 12px; }
        .compose-right { flex: 1; min-width: 0; }
        .compose-right textarea { width: 100%; background: none; border: none; outline: none; resize: none; color: #e7e9ea; font-size: 19px; font-family: Inter; padding-top: 8px; line-height: 1.5; overflow: hidden; min-height: 52px; }
        .compose-right textarea::placeholder { color: #536471; }
        .compose-img-wrap { position: relative; margin-top: 12px; border-radius: 16px; overflow: hidden; border: 1px solid #2f3336; }
        .compose-img-wrap img { width: 100%; max-height: 300px; object-fit: cover; display: block; }
        .rm-img { position: absolute; top: 8px; right: 8px; background: rgba(0,0,0,0.75); border: none; color: #fff; width: 30px; height: 30px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: .2s; }
        .rm-img:hover { background: rgba(0,0,0,0.9); }
        .compose-bar { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; padding-top: 12px; border-top: 1px solid #2f3336; }
        .compose-actions { display: flex; align-items: center; gap: 2px; }
        .attach-btn { background: none; border: none; color: #1d9bf0; cursor: pointer; padding: 8px; border-radius: 50%; display: flex; align-items: center; transition: .2s; }
        .attach-btn:hover { background: rgba(29,155,240,0.1); }
        .compose-right-bar { display: flex; align-items: center; gap: 12px; }
        .char-counter { font-size: 13px; font-weight: 500; }
        .pub-btn { background: #1d9bf0; color: #fff; border: none; padding: 8px 22px; border-radius: 999px; font-weight: 700; font-size: 15px; cursor: pointer; font-family: Inter; transition: .2s; display: flex; align-items: center; gap: 6px; }
        .pub-btn:hover:not(:disabled) { background: #1a8cd8; }
        .pub-btn:disabled { opacity: .45; cursor: not-allowed; }
        input[type="file"] { display: none; }

        /* Post card */
        .card { padding: 12px 16px; border-bottom: 1px solid #2f3336; display: flex; gap: 12px; transition: background .12s; }
        .card:hover { background: rgba(255,255,255,0.018); }
        .card-av { cursor: pointer; flex-shrink: 0; margin-top: 2px; }
        .card-body { flex: 1; min-width: 0; }
        .card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1px; }
        .card-meta { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; flex: 1; min-width: 0; }
        .card-name { font-weight: 700; font-size: 15px; color: #e7e9ea; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .card-name:hover { text-decoration: underline; }
        .card-handle, .card-dot, .card-date { color: #71767b; font-size: 14px; white-space: nowrap; }
        .card-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .follow-btn { border: 1px solid #536471; background: transparent; color: #e7e9ea; border-radius: 999px; padding: 4px 14px; font-size: 13px; font-weight: 700; cursor: pointer; white-space: nowrap; font-family: Inter; transition: .15s; }
        .follow-btn:hover { background: rgba(255,255,255,0.06); border-color: #e7e9ea; }
        .follow-btn.on { background: #e7e9ea; color: #000; border-color: #e7e9ea; }
        .follow-btn.on:hover { background: #cfd9de; }
        .more-btn { background: none; border: none; color: #71767b; cursor: pointer; padding: 4px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: .15s; position: relative; }
        .more-btn:hover { background: rgba(29,155,240,0.1); color: #1d9bf0; }
        .post-text { font-size: 15px; line-height: 1.55; margin: 6px 0 0; white-space: pre-wrap; color: #e7e9ea; word-break: break-word; }
        .post-img { width: 100%; border-radius: 16px; margin-top: 12px; border: 1px solid #2f3336; max-height: 500px; object-fit: cover; display: block; cursor: pointer; transition: opacity .15s; }
        .post-img:hover { opacity: .92; }

        /* Trending badge */
        .trending-badge { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 700; margin-bottom: 4px; }
        .trending-badge.gold { color: #fbbf24; }
        .trending-badge.silver { color: #94a3b8; }
        .trending-badge.bronze { color: #b45309; }

        /* Actions */
        .actions { display: flex; gap: 0; margin-top: 10px; margin-left: -8px; }
        .act { border: none; background: none; color: #71767b; cursor: pointer; padding: 7px 10px; border-radius: 999px; font-size: 13px; font-weight: 500; display: flex; align-items: center; gap: 5px; font-family: Inter; transition: .15s; }
        .act:hover { color: #1d9bf0; background: rgba(29,155,240,0.1); }
        .act.liked { color: #f91880; }
        .act.liked:hover { color: #f91880; background: rgba(249,24,128,0.1); }
        .act.saved { color: #1d9bf0; }
        .act.saved:hover { color: #1d9bf0; background: rgba(29,155,240,0.1); }
        .act.shared { color: #00ba7c; }
        .act.shared:hover { color: #00ba7c; background: rgba(0,186,124,0.1); }

        /* Dropdown menu */
        .dropdown { position: absolute; top: 28px; right: 0; background: #16181c; border: 1px solid #2f3336; border-radius: 12px; min-width: 160px; z-index: 50; overflow: hidden; box-shadow: 0 8px 24px rgba(0,0,0,0.6); }
        .dropdown-item { padding: 12px 16px; font-size: 14px; font-weight: 500; cursor: pointer; transition: background .12s; color: #e7e9ea; display: flex; align-items: center; gap: 10px; }
        .dropdown-item:hover { background: rgba(255,255,255,0.06); }
        .dropdown-item.danger { color: #f4212e; }

        /* Comments */
        .comments-section { margin-top: 12px; padding-top: 12px; border-top: 1px solid #2f3336; }
        .comment-item { display: flex; gap: 10px; margin-bottom: 14px; }
        .cbubble { flex: 1; min-width: 0; }
        .cmeta { display: flex; align-items: center; gap: 6px; margin-bottom: 3px; flex-wrap: wrap; }
        .cuser { font-size: 14px; font-weight: 700; color: #e7e9ea; cursor: pointer; }
        .cuser:hover { text-decoration: underline; }
        .chandle { color: #71767b; font-size: 13px; }
        .cdate { color: #71767b; font-size: 12px; }
        .ctext { font-size: 14px; color: #e7e9ea; line-height: 1.5; }
        .cinput-row { display: flex; gap: 10px; margin-top: 10px; align-items: center; }
        .cinput-wrap { flex: 1; background: #202327; border-radius: 999px; display: flex; align-items: center; padding: 0 4px 0 16px; border: 1px solid transparent; transition: border-color .15s; }
        .cinput-wrap:focus-within { border-color: #1d9bf0; }
        .cinput-wrap input { flex: 1; background: none; border: none; outline: none; color: #e7e9ea; font-family: Inter; font-size: 14px; padding: 10px 0; }
        .cinput-wrap input::placeholder { color: #536471; }
        .csend-btn { background: #1d9bf0; color: #fff; border: none; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: .15s; flex-shrink: 0; }
        .csend-btn:hover { background: #1a8cd8; }
        .csend-btn:disabled { opacity: .4; cursor: not-allowed; }

        /* Empty & loading */
        .empty-state { text-align: center; padding: 64px 20px; color: #536471; display: flex; flex-direction: column; align-items: center; gap: 14px; }
        .empty-state p { font-size: 20px; font-weight: 700; color: #e7e9ea; }
        .empty-state span { font-size: 15px; }
        .loading-state { display: flex; flex-direction: column; gap: 0; }
        .skeleton-card { padding: 16px; border-bottom: 1px solid #2f3336; display: flex; gap: 12px; }
        .sk { background: #16181c; border-radius: 8px; animation: shimmer 1.4s ease infinite; }
        .sk-circle { border-radius: 50% !important; }
        @keyframes shimmer { 0%,100% { opacity: .5; } 50% { opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Toast */
        .toast { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); background: #1d9bf0; color: #fff; padding: 10px 20px; border-radius: 999px; font-size: 14px; font-weight: 600; z-index: 100; animation: fadeup .2s ease; pointer-events: none; }
        @keyframes fadeup { from { opacity: 0; transform: translateX(-50%) translateY(8px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
      `}</style>

      {copied && <div className="toast">Link copiado!</div>}

      <div className="feed-root">
      
        <div className="topbar">
          <div className="topbar-top">
            <div className="logo">
              <Compass size={22} color="#1d9bf0" />
              <span className="logo-text">AnimeGeek</span>
            </div>
            <div className="topbar-right">
              <button className="icon-btn" onClick={() => router.push("/forum")} title="Forum"><Users size={18} /></button>
              <button className="icon-btn" onClick={() => router.push("/messages")} title="Mensagens"><Mail size={18} /></button>
              <button className="icon-btn" onClick={() => router.push(`/profile/${myId}`)} title="Perfil"><User size={18} /></button>
            </div>
          </div>
          <div className="tabs">
            <button className={`tab-btn ${tab === "foryou" ? "active" : ""}`} onClick={() => setTab("foryou")}>
              <Sparkles size={15} /> Para você
            </button>
            <button className={`tab-btn ${tab === "trending" ? "active" : ""}`} onClick={() => setTab("trending")}>
              <Flame size={15} /> Trending
            </button>
          </div>
        </div>

        {tab === "foryou" && (
          <div className="compose">
            <div className="card-av" onClick={() => router.push(`/profile/${myId}`)}>
              <Avatar src={me?.avatar} name={me?.username} size={42} />
            </div>
            <div className="compose-right">
              <textarea
                ref={textareaRef}
                placeholder="O que está acontecendo no mundo anime?"
                value={content}
                onChange={handleContentChange}
                onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleCreatePost() }}
                maxLength={MAX_CHARS + 50}
              />
              {imagePreview && (
                <div className="compose-img-wrap">
                  <img src={imagePreview} alt="preview" />
                  <button className="rm-img" onClick={removeImage}><X size={15} /></button>
                </div>
              )}
              <div className="compose-bar">
                <div className="compose-actions">
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageSelect} />
                  <button className="attach-btn" onClick={() => fileInputRef.current?.click()} title="Adicionar imagem">
                    <ImageIcon size={18} />
                  </button>
                </div>
                <div className="compose-right-bar">
                  {charCount > 0 && (
                    <span className="char-counter" style={{ color: charOver ? "#f4212e" : charNearLimit ? "#fbbf24" : "#536471" }}>
                      {MAX_CHARS - charCount}
                    </span>
                  )}
                  <button
                    className="pub-btn"
                    onClick={handleCreatePost}
                    disabled={posting || (!content.trim() && !imageBase64) || charOver}
                  >
                    {posting ? <Loader2 size={15} style={{ animation: "spin 0.7s linear infinite" }} /> : "Publicar"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

     
        {loadingPosts ? (
          <div className="loading-state">
            {[1, 2, 3, 4].map(i => (
              <div className="skeleton-card" key={i}>
                <div className="sk sk-circle" style={{ width: 42, height: 42, flexShrink: 0 }} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div className="sk" style={{ width: "40%", height: 14 }} />
                  <div className="sk" style={{ width: "100%", height: 14 }} />
                  <div className="sk" style={{ width: "70%", height: 14 }} />
                </div>
              </div>
            ))}
          </div>
        ) : displayPosts.length === 0 ? (
          <div className="empty-state">
            <Sparkles size={44} color="#1d9bf0" />
            <p>Nenhum post ainda</p>
            <span>Seja o primeiro a postar algo!</span>
          </div>
        ) : (
          displayPosts.map((post, index) => {
            const liked = isLiked(post)
            const isSaved = bookmarked.has(post.id)
            const commentsOpen = openComments.has(post.id)
            const isOwn = post.authorId === myId
            const isFollowingAuthor = following.has(post.authorId)
            const isCopied = copied === post.id

            return (
              <div className="card" key={post.id}>
                <div className="card-av" onClick={() => router.push(`/profile/${post.authorId}`)}>
                  <Avatar src={post.author?.avatar} name={post.author?.username} size={42} />
                </div>

                <div className="card-body">
            
                  {tab === "trending" && index < 3 && (
                    <div className={`trending-badge ${index === 0 ? "gold" : index === 1 ? "silver" : "bronze"}`}>
                      {index === 0 ? <Crown size={13} /> : index === 1 ? <Medal size={13} /> : <Trophy size={13} />}
                      #{index + 1} Trending
                    </div>
                  )}

             
                  <div className="card-top">
                    <div className="card-meta">
                      <span className="card-name" onClick={() => router.push(`/profile/${post.authorId}`)}>
                        {post.author?.username ?? "Usuário"}
                      </span>
                      <span className="card-handle">@{post.author?.username?.toLowerCase() ?? "usuario"}</span>
                      <span className="card-dot">·</span>
                      <span className="card-date">{timeAgo(post.createdAt)}</span>
                    </div>
                    <div className="card-right">
                      {!isOwn && (
                        <button className={`follow-btn ${isFollowingAuthor ? "on" : ""}`} onClick={() => handleFollow(post.authorId)}>
                          {isFollowingAuthor ? "Seguindo" : "Seguir"}
                        </button>
                      )}
                      <div style={{ position: "relative" }}>
                        <button
                          className="more-btn"
                          onClick={(e) => { e.stopPropagation(); setOpenMenu(openMenu === post.id ? null : post.id) }}
                        >
                          <MoreHorizontal size={16} />
                        </button>
                        {openMenu === post.id && (
                          <div className="dropdown" onClick={e => e.stopPropagation()}>
                            <div className="dropdown-item" onClick={() => { handleShare(post.id); setOpenMenu(null) }}>
                              <Share2 size={15} /> Copiar link
                            </div>
                            <div className="dropdown-item" onClick={() => router.push(`/profile/${post.authorId}`)}>
                              <User size={15} /> Ver perfil
                            </div>
                            {isOwn && (
                              <div className="dropdown-item danger">
                                <X size={15} /> Deletar post
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {post.content && <p className="post-text">{post.content}</p>}
                  {post.imageUrl && <img src={post.imageUrl} alt="post" className="post-img" />}

               
                  <div className="actions">
                    <button className={`act ${liked ? "liked" : ""}`} onClick={() => handleLike(post.id)}>
                      <Heart size={17} fill={liked ? "#f91880" : "none"} strokeWidth={liked ? 0 : 2} />
                      {post.likes.length > 0 && post.likes.length}
                    </button>
                    <button className="act" onClick={() => toggleComments(post.id)}>
                      <MessageSquare size={17} />
                      {post.comments.length > 0 && post.comments.length}
                    </button>
                    {!isOwn && (
                      <button className="act" onClick={() => router.push(`/messages/${post.authorId}`)}>
                        <Send size={17} />
                      </button>
                    )}
                    <button className={`act ${isCopied ? "shared" : ""}`} onClick={() => handleShare(post.id)}>
                      <Share2 size={17} />
                    </button>
                    <button className={`act ${isSaved ? "saved" : ""}`} onClick={() => handleBookmark(post.id)}>
                      {isSaved ? <BookmarkCheck size={17} /> : <BookmarkIcon size={17} />}
                    </button>
                  </div>

               
                  {commentsOpen && (
                    <div className="comments-section">
                      {post.comments.length === 0 && (
                        <p style={{ fontSize: 14, color: "#536471", marginBottom: 12 }}>Nenhum comentário ainda</p>
                      )}
                      {post.comments.map(c => (
                        <div className="comment-item" key={c.id}>
                          <div onClick={() => router.push(`/profile/${c.author.id}`)}>
                            <Avatar src={null} name={c.author?.username} size={32} />
                          </div>
                          <div className="cbubble">
                            <div className="cmeta">
                              <span className="cuser" onClick={() => router.push(`/profile/${c.author.id}`)}>
                                {c.author.username}
                              </span>
                              <span className="chandle">@{c.author.username.toLowerCase()}</span>
                              <span className="cdate">· {timeAgo(c.createdAt)}</span>
                            </div>
                            <p className="ctext">{c.content}</p>
                          </div>
                        </div>
                      ))}
                      <div className="cinput-row">
                        <Avatar src={me?.avatar} name={me?.username} size={32} />
                        <div className="cinput-wrap">
                          <input
                            placeholder="Comente algo..."
                            value={commentInputs[post.id] ?? ""}
                            onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                            onKeyDown={(e) => e.key === "Enter" && handleComment(post.id)}
                          />
                          <button
                            className="csend-btn"
                            onClick={() => handleComment(post.id)}
                            disabled={!commentInputs[post.id]?.trim()}
                          >
                            <Send size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </>
  )
}