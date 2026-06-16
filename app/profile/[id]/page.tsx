"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"
import { api } from "../../services/api"
import {
  ArrowLeft,
  Heart,
  MessageSquare,
  Calendar,
  Edit3,
  Check,
  X,
  Loader2,
  Users,
  UserPlus,
  UserCheck,
  AtSign,
  MessageCircle,
  AlertCircle,
  Star,
} from "lucide-react"


const RANKS = [
  { label: "Novato",   color: "#536471", minPosts: 0   },
  { label: "Genin",    color: "#6ee7b7", minPosts: 5   },
  { label: "Chunin",   color: "#93c5fd", minPosts: 20  },
  { label: "Jonin",    color: "#fcd34d", minPosts: 50  },
  { label: "Anbu",     color: "#f9a8d4", minPosts: 100 },
  { label: "Kage",     color: "#1d9bf0", minPosts: 200 },
  { label: "Lendário", color: "#c4b5fd", minPosts: 500 },
]

function getRank(postCount: number) {
  return [...RANKS].reverse().find((r) => postCount >= r.minPosts) ?? RANKS[0]
}


const GENRES = [
  "Shounen", "Shoujo", "Seinen", "Josei",
  "Isekai", "Mecha", "Slice of Life", "Terror",
  "Romance", "Fantasia", "Sci-Fi", "Esporte",
]

const GENRE_COLORS: Record<string, { bg: string; color: string }> = {
  "Shounen":      { bg: "#1d4ed8", color: "#bfdbfe" },
  "Shoujo":       { bg: "#9d174d", color: "#fbcfe8" },
  "Seinen":       { bg: "#374151", color: "#d1d5db" },
  "Josei":        { bg: "#7c3aed", color: "#ddd6fe" },
  "Isekai":       { bg: "#065f46", color: "#6ee7b7" },
  "Mecha":        { bg: "#92400e", color: "#fcd34d" },
  "Slice of Life":{ bg: "#1e3a5f", color: "#93c5fd" },
  "Terror":       { bg: "#450a0a", color: "#fca5a5" },
  "Romance":      { bg: "#831843", color: "#f9a8d4" },
  "Fantasia":     { bg: "#4a1d96", color: "#c4b5fd" },
  "Sci-Fi":       { bg: "#164e63", color: "#67e8f9" },
  "Esporte":      { bg: "#14532d", color: "#86efac" },
}


interface User {
  id: string
  username: string
  email: string
  bio?: string | null
  avatar?: string | null
  coverImage?: string | null
  favoriteAnime?: string | null
  favGenres?: string[]
  createdAt: string
  _count: {
    followers: number
    following: number
    posts: number
  }
}

interface Post {
  id: string
  content: string
  imageUrl?: string | null
  createdAt: string
  likes: { userId: string }[]
  comments: { id: string }[]
}


export default function ProfilePage() {
  const router = useRouter()
  const params = useParams()
  const profileId = params.id as string

  const hasLoaded = useRef(false)
  const [myId, setMyId] = useState<string | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [isFollowing, setIsFollowing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<"posts" | "followers" | "following">("posts")
  const [followers, setFollowers] = useState<User[]>([])
  const [following, setFollowing] = useState<User[]>([])
  const [loadingFollowers, setLoadingFollowers] = useState(false)

 
  const [isEditing, setIsEditing] = useState(false)
  const [editUsername, setEditUsername] = useState("")
  const [editBio, setEditBio] = useState("")
  const [editAvatar, setEditAvatar] = useState("")
  const [editCover, setEditCover] = useState("")
  const [editFavoriteAnime, setEditFavoriteAnime] = useState("")
  const [editGenres, setEditGenres] = useState<string[]>([])
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (hasLoaded.current) return
    hasLoaded.current = true
    const id = localStorage.getItem("userId")
    setMyId(id)
  }, [])

  useEffect(() => {
    if (!profileId) return
    loadUser()
    loadPosts()
    if (myId && myId !== profileId) checkFollowStatus()
  }, [profileId, myId])

  async function loadUser() {
    try {
      const res = await api.get(`/users/${profileId}`)
      const u: User = res.data
      setUser(u)
      setEditUsername(u.username)
      setEditBio(u.bio || "")
      setEditAvatar(u.avatar || "")
      setEditCover(u.coverImage || "")
      setEditFavoriteAnime(u.favoriteAnime || "")
      setEditGenres(u.favGenres ?? [])
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  async function loadPosts() {
    try {
      const res = await api.get(`/users/${profileId}/posts`)
      setPosts(res.data)
    } catch (err) {
      console.log(err)
    }
  }

  async function checkFollowStatus() {
    try {
      const token = localStorage.getItem("token")
      const res = await api.get(`/users/${profileId}/is-following`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setIsFollowing(res.data.following)
    } catch (err) {
      console.log(err)
    }
  }

  async function handleFollow() {
    try {
      const token = localStorage.getItem("token")
      const res = await api.post(`/users/${profileId}/follow`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setIsFollowing(res.data.following)
      loadUser()
    } catch (err) {
      console.log(err)
    }
  }

  async function loadFollowers() {
    if (followers.length > 0) return
    setLoadingFollowers(true)
    try {
      const res = await api.get(`/users/${profileId}/followers`)
      setFollowers(res.data)
    } catch (err) {
      console.log(err)
    } finally {
      setLoadingFollowers(false)
    }
  }

  async function loadFollowing() {
    if (following.length > 0) return
    setLoadingFollowers(true)
    try {
      const res = await api.get(`/users/${profileId}/following`)
      setFollowing(res.data)
    } catch (err) {
      console.log(err)
    } finally {
      setLoadingFollowers(false)
    }
  }

  function handleTabChange(tab: "posts" | "followers" | "following") {
    setActiveTab(tab)
    if (tab === "followers") loadFollowers()
    if (tab === "following") loadFollowing()
  }

  function handleImageSelect(
    e: React.ChangeEvent<HTMLInputElement>,
    type: "avatar" | "cover"
  ) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      if (type === "avatar") { setAvatarPreview(result); setEditAvatar(result) }
      else                   { setCoverPreview(result);  setEditCover(result)  }
    }
    reader.readAsDataURL(file)
  }

  function toggleGenre(genre: string) {
    setEditGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    )
  }

  async function handleSaveProfile() {
    try {
      const token = localStorage.getItem("token")
      await api.put(`/users/${profileId}`, {
        username: editUsername,
        bio: editBio,
        avatar: editAvatar,
        coverImage: editCover,
        favoriteAnime: editFavoriteAnime,
        favGenres: editGenres,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setIsEditing(false)
      setAvatarPreview(null)
      setCoverPreview(null)
      loadUser()
    } catch (err) {
      console.log(err)
      alert("Erro ao salvar perfil")
    }
  }

  function cancelEdit() {
    setIsEditing(false)
    setEditUsername(user?.username || "")
    setEditBio(user?.bio || "")
    setEditAvatar(user?.avatar || "")
    setEditCover(user?.coverImage || "")
    setEditFavoriteAnime(user?.favoriteAnime || "")
    setEditGenres(user?.favGenres ?? [])
    setAvatarPreview(null)
    setCoverPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (coverInputRef.current) coverInputRef.current.value = ""
  }

  const isOwnProfile = myId === profileId

  
  if (loading) {
    return (
      <div style={{ background: "#000", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <Loader2 size={32} style={{ color: "#1d9bf0", animation: "spin 0.7s linear infinite" }} />
      </div>
    )
  }

  if (!user) {
    return (
      <div style={{ background: "#000", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div style={{ textAlign: "center", color: "#536471" }}>
          <AlertCircle size={48} style={{ marginBottom: 16 }} />
          <p>Usuário não encontrado</p>
        </div>
      </div>
    )
  }

  const rank = getRank(user._count.posts)

  
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #000; color: #e7e9ea; font-family: Inter, sans-serif; }

        .profile-root { max-width: 600px; margin: 0 auto; min-height: 100vh; border-left: 1px solid #2f3336; border-right: 1px solid #2f3336; }

        .header {
          position: sticky; top: 0; z-index: 20;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(12px);
          padding: 0 16px;
          height: 53px;
          display: flex;
          align-items: center;
          gap: 20px;
          border-bottom: 1px solid #2f3336;
        }
        .back-btn { width: 34px; height: 34px; border-radius: 50%; border: none; background: transparent; color: #e7e9ea; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
        .back-btn:hover { background: rgba(255,255,255,0.08); color: #1d9bf0; }
        .header-name { font-size: 20px; font-weight: 700; }
        .header-posts { font-size: 13px; color: #536471; }

        /* ── Cover ── */
        .cover-wrap { position: relative; height: 140px; overflow: hidden; }
        .cover-img { width: 100%; height: 100%; object-fit: cover; }
        .cover-fallback { width: 100%; height: 100%; background: linear-gradient(135deg, #1d9bf0, #3b82f6); }
        .cover-edit-btn {
          position: absolute; bottom: 8px; right: 8px;
          background: rgba(0,0,0,0.6); border: 1px solid #536471;
          color: #e7e9ea; border-radius: 999px;
          padding: 4px 12px; font-size: 12px; font-weight: 600;
          cursor: pointer; display: flex; align-items: center; gap: 6px;
          transition: all 0.15s;
        }
        .cover-edit-btn:hover { border-color: #1d9bf0; color: #1d9bf0; }

        .profile-info { padding: 0 16px; }
        .avatar-section { position: relative; margin-top: -50px; margin-bottom: 12px; }
        .avatar { width: 100px; height: 100px; border-radius: 50%; background: linear-gradient(135deg, #1d9bf0, #3b82f6); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 36px; color: #fff; overflow: hidden; border: 4px solid #000; }
        .avatar img { width: 100%; height: 100%; object-fit: cover; }

        /* ── Rank badge ── */
        .rank-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: #1a1a2e;
          border: 1px solid #2f3336;
          border-radius: 999px;
          padding: 4px 12px;
          font-size: 13px; font-weight: 600;
          color: #1d9bf0;
          margin-bottom: 10px;
        }
        .rank-progress-wrap { margin-bottom: 14px; }
        .rank-progress-label { display: flex; justify-content: space-between; font-size: 11px; color: #536471; margin-bottom: 4px; }
        .rank-progress-bar { height: 4px; background: #2f3336; border-radius: 999px; overflow: hidden; }
        .rank-progress-fill { height: 100%; background: linear-gradient(90deg, #1d9bf0, #3b82f6); border-radius: 999px; transition: width 0.6s ease; }

        /* ── Favorite anime ── */
        .fav-anime {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 13px; color: #fbbf24; margin-bottom: 10px;
        }

        /* ── Genre badges ── */
        .genre-list { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
        .genre-pill {
          font-size: 12px; font-weight: 600;
          padding: 3px 10px; border-radius: 999px;
          border: none; cursor: default;
        }

        /* ── Genre selector (edit mode) ── */
        .genre-selector { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
        .genre-toggle {
          font-size: 12px; font-weight: 600;
          padding: 5px 12px; border-radius: 999px;
          border: 1px solid #2f3336;
          background: #202327; color: #536471;
          cursor: pointer; transition: all 0.15s;
        }
        .genre-toggle.selected { border-color: #1d9bf0; color: #1d9bf0; background: rgba(29,155,240,0.1); }
        .genre-toggle:hover { border-color: #536471; color: #e7e9ea; }

        .follow-btn-container { display: flex; justify-content: flex-end; gap: 12px; margin-top: -40px; margin-bottom: 12px; }
        .edit-btn { background: transparent; border: 1px solid #536471; color: #e7e9ea; border-radius: 999px; padding: 8px 24px; font-weight: 700; font-size: 14px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.15s; }
        .edit-btn:hover { background: rgba(255,255,255,0.08); border-color: #1d9bf0; color: #1d9bf0; }
        .follow-btn-profile { background: #1d9bf0; color: #fff; border: none; border-radius: 999px; padding: 8px 24px; font-weight: 700; font-size: 14px; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.15s; }
        .follow-btn-profile:hover { background: #1a8cd8; transform: scale(1.02); }
        .follow-btn-profile.following { background: transparent; border: 1px solid #536471; color: #e7e9ea; }
        .follow-btn-profile.following:hover { border-color: #f91880; color: #f91880; background: rgba(249,24,128,0.1); }

        .name { font-size: 20px; font-weight: 800; margin-bottom: 4px; }
        .handle { color: #536471; font-size: 15px; margin-bottom: 12px; display: flex; align-items: center; gap: 6px; }
        .bio { font-size: 15px; margin-bottom: 12px; line-height: 1.5; }
        .join-date { color: #536471; font-size: 14px; margin-bottom: 16px; display: flex; align-items: center; gap: 6px; }

        .stats { display: flex; gap: 24px; margin-bottom: 20px; }
        .stat { cursor: pointer; transition: color 0.15s; }
        .stat:hover { color: #1d9bf0; }
        .stat-value { font-weight: 700; font-size: 16px; }
        .stat-label { color: #536471; font-size: 14px; }

        .tabs { display: flex; border-bottom: 1px solid #2f3336; }
        .tab { flex: 1; padding: 16px; background: none; border: none; color: #536471; font-size: 15px; font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.15s; }
        .tab:hover { background: rgba(29,155,240,0.1); color: #1d9bf0; }
        .tab.active { color: #1d9bf0; border-bottom: 2px solid #1d9bf0; }

        .post-card { padding: 12px 16px; border-bottom: 1px solid #2f3336; cursor: pointer; transition: background 0.15s; }
        .post-card:hover { background: rgba(255,255,255,0.02); }
        .post-text { font-size: 15px; line-height: 1.5; margin-bottom: 8px; color: #e7e9ea; }
        .post-img { width: 100%; border-radius: 16px; margin-top: 8px; max-height: 400px; object-fit: cover; border: 1px solid #2f3336; }
        .post-stats { display: flex; gap: 16px; margin-top: 12px; color: #536471; font-size: 13px; }
        .post-stat { display: flex; align-items: center; gap: 6px; transition: color 0.15s; }
        .post-stat:hover { color: #1d9bf0; }

        .follow-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 1px solid #2f3336; cursor: pointer; transition: background 0.15s; }
        .follow-item:hover { background: rgba(255,255,255,0.02); }
        .follow-avatar { width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #1d9bf0, #3b82f6); display: flex; align-items: center; justify-content: center; font-weight: 700; overflow: hidden; flex-shrink: 0; color: #fff; }
        .follow-info { flex: 1; }
        .follow-name { font-weight: 700; margin-bottom: 2px; color: #e7e9ea; }
        .follow-handle { color: #536471; font-size: 13px; }

        .edit-form { background: #16181c; border-radius: 16px; padding: 20px; margin-bottom: 20px; border: 1px solid #2f3336; }
        .edit-field { margin-bottom: 16px; }
        .edit-field label { display: block; font-size: 13px; color: #536471; margin-bottom: 6px; font-weight: 500; }
        .edit-field input, .edit-field textarea { width: 100%; background: #202327; border: 1px solid #2f3336; border-radius: 8px; padding: 10px 12px; color: #e7e9ea; font-family: Inter; font-size: 14px; outline: none; transition: all 0.15s; }
        .edit-field input:focus, .edit-field textarea:focus { border-color: #1d9bf0; }
        .edit-buttons { display: flex; gap: 12px; margin-top: 20px; }
        .save-btn { background: #1d9bf0; color: #fff; border: none; border-radius: 999px; padding: 8px 24px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.15s; }
        .save-btn:hover { background: #1a8cd8; transform: scale(1.02); }
        .cancel-btn { background: transparent; border: 1px solid #536471; color: #e7e9ea; border-radius: 999px; padding: 8px 24px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.15s; }
        .cancel-btn:hover { border-color: #1d9bf0; color: #1d9bf0; }

        .empty-state { text-align: center; padding: 60px 20px; color: #536471; display: flex; flex-direction: column; align-items: center; gap: 12px; }
        .divider { height: 1px; background: #2f3336; margin: 4px 0 12px; }

        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="profile-root">

   
        <div className="header">
          <button className="back-btn" onClick={() => router.back()}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="header-name">{user.username}</div>
            <div className="header-posts">{posts.length} posts</div>
          </div>
        </div>

      
        <div className="cover-wrap">
          {coverPreview || user.coverImage ? (
            <img
              src={coverPreview ?? user.coverImage!}
              alt="capa"
              className="cover-img"
            />
          ) : (
            <div className="cover-fallback" />
          )}
          {isEditing && (
            <>
              <button
                className="cover-edit-btn"
                onClick={() => coverInputRef.current?.click()}
              >
                Trocar capa
              </button>
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                ref={coverInputRef}
                onChange={(e) => handleImageSelect(e, "cover")}
              />
            </>
          )}
        </div>

        <div className="profile-info">

  
          <div className="avatar-section">
            <div className="avatar">
              {avatarPreview ? (
                <img src={avatarPreview} alt="preview" />
              ) : user.avatar ? (
                <Image src={user.avatar} alt="" width={100} height={100} style={{ objectFit: "cover" }} />
              ) : (
                user.username?.[0]?.toUpperCase() ?? "?"
              )}
            </div>
          </div>

          <div className="follow-btn-container">
            {isOwnProfile ? (
              <button className="edit-btn" onClick={() => setIsEditing(true)}>
                <Edit3 size={16} />
                Editar perfil
              </button>
            ) : (
              <button
                className={`follow-btn-profile ${isFollowing ? "following" : ""}`}
                onClick={handleFollow}
              >
                {isFollowing ? <UserCheck size={16} /> : <UserPlus size={16} />}
                {isFollowing ? "Seguindo" : "Seguir"}
              </button>
            )}
          </div>

      
          {isEditing ? (
            <div className="edit-form">
              <div className="edit-field">
                <label>Foto de perfil</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageSelect(e, "avatar")}
                  ref={fileInputRef}
                />
              </div>
              <div className="edit-field">
                <label>Nome de usuário</label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                />
              </div>
              <div className="edit-field">
                <label>Bio</label>
                <textarea
                  rows={3}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Fale sobre você..."
                />
              </div>
              <div className="edit-field">
                <label>URL da foto (ou selecione arquivo acima)</label>
                <input
                  type="text"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  placeholder="https://..."
                />
              </div>

         
              <div className="edit-field">
                <label>Anime favorito</label>
                <input
                  type="text"
                  value={editFavoriteAnime}
                  onChange={(e) => setEditFavoriteAnime(e.target.value)}
                  placeholder="ex: Fullmetal Alchemist: Brotherhood"
                />
              </div>

         
              <div className="edit-field">
                <label>Gêneros favoritos</label>
                <div className="genre-selector">
                  {GENRES.map((g) => (
                    <button
                      key={g}
                      className={`genre-toggle ${editGenres.includes(g) ? "selected" : ""}`}
                      onClick={() => toggleGenre(g)}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="edit-buttons">
                <button className="save-btn" onClick={handleSaveProfile}>
                  <Check size={16} /> Salvar
                </button>
                <button className="cancel-btn" onClick={cancelEdit}>
                  <X size={16} /> Cancelar
                </button>
              </div>
            </div>

          ) : (
           
            <>
              <div className="name">{user.username}</div>
              <div className="handle">
                <AtSign size={14} />
                {user.username.toLowerCase()}
              </div>

          
              <div className="rank-badge" style={{ borderColor: rank.color, color: rank.color }}>
                <span>{rank.label}</span>
              </div>

          
              {(() => {
                const currentIdx = RANKS.findIndex((r) => r.label === rank.label)
                const next = RANKS[currentIdx + 1]
                if (!next) return (
                  <div style={{ fontSize: 12, color: "#536471", marginBottom: 12 }}>
                    Rank maximo atingido
                  </div>
                )
                const progress = Math.min(
                  ((user._count.posts - rank.minPosts) / (next.minPosts - rank.minPosts)) * 100,
                  100
                )
                return (
                  <div className="rank-progress-wrap">
                    <div className="rank-progress-label">
                      <span style={{ color: rank.color }}>{rank.label}</span>
                      <span>{user._count.posts}/{next.minPosts} posts para {next.label}</span>
                    </div>
                    <div className="rank-progress-bar">
                      <div className="rank-progress-fill" style={{ width: `${progress}%`, background: rank.color }} />
                    </div>
                  </div>
                )
              })()}

            
              {user.favoriteAnime && (
                <div className="fav-anime">
                  <Star size={14} fill="#fbbf24" />
                  <span>Anime favorito: <strong>{user.favoriteAnime}</strong></span>
                </div>
              )}

              {/* Genre badges */}
              {user.favGenres && user.favGenres.length > 0 && (
                <div className="genre-list">
                  {user.favGenres.map((g) => {
                    const colors = GENRE_COLORS[g] ?? { bg: "#1a1a2e", color: "#1d9bf0" }
                    return (
                      <span
                        key={g}
                        className="genre-pill"
                        style={{ background: colors.bg, color: colors.color }}
                      >
                        {g}
                      </span>
                    )
                  })}
                </div>
              )}

              {user.bio && <div className="bio">{user.bio}</div>}
              <div className="join-date">
                <Calendar size={14} />
                Entrou em {new Date(user.createdAt).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
              </div>
            </>
          )}

          {!isEditing && (
            <div className="stats">
              <div className="stat" onClick={() => handleTabChange("followers")}>
                <span className="stat-value">{user._count.followers}</span>
                <span className="stat-label"> seguidores</span>
              </div>
              <div className="stat" onClick={() => handleTabChange("following")}>
                <span className="stat-value">{user._count.following}</span>
                <span className="stat-label"> seguindo</span>
              </div>
              <div className="stat">
                <span className="stat-value">{user._count.posts}</span>
                <span className="stat-label"> posts</span>
              </div>
            </div>
          )}
        </div>

    
        {!isEditing && (
          <>
            <div className="tabs">
              <button className={`tab ${activeTab === "posts" ? "active" : ""}`} onClick={() => handleTabChange("posts")}>
                <MessageSquare size={16} /> Posts
              </button>
              <button className={`tab ${activeTab === "followers" ? "active" : ""}`} onClick={() => handleTabChange("followers")}>
                <Users size={16} /> Seguidores
              </button>
              <button className={`tab ${activeTab === "following" ? "active" : ""}`} onClick={() => handleTabChange("following")}>
                <UserCheck size={16} /> Seguindo
              </button>
            </div>

            {activeTab === "posts" && (
              posts.length === 0 ? (
                <div className="empty-state">
                  <MessageSquare size={48} />
                  <div>Nenhum post ainda</div>
                </div>
              ) : (
                posts.map((post) => (
                  <div className="post-card" key={post.id} onClick={() => router.push("/feed")}>
                    <p className="post-text">{post.content}</p>
                    {post.imageUrl && <img src={post.imageUrl} alt="" className="post-img" />}
                    <div className="post-stats">
                      <span className="post-stat"><Heart size={14} /> {post.likes.length}</span>
                      <span className="post-stat"><MessageCircle size={14} /> {post.comments.length}</span>
                    </div>
                  </div>
                ))
              )
            )}

            {activeTab === "followers" && (
              loadingFollowers ? (
                <div className="empty-state"><Loader2 size={32} style={{ animation: "spin 0.7s linear infinite" }} /></div>
              ) : followers.length === 0 ? (
                <div className="empty-state"><Users size={48} /><div>Nenhum seguidor ainda</div></div>
              ) : (
                followers.map((f) => (
                  <div className="follow-item" key={f.id} onClick={() => router.push(`/profile/${f.id}`)}>
                    <div className="follow-avatar">
                      {f.avatar ? <Image src={f.avatar} alt="" width={40} height={40} style={{ objectFit: "cover" }} /> : f.username?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <div className="follow-info">
                      <div className="follow-name">{f.username}</div>
                      <div className="follow-handle">@{f.username.toLowerCase()}</div>
                    </div>
                  </div>
                ))
              )
            )}

            {activeTab === "following" && (
              loadingFollowers ? (
                <div className="empty-state"><Loader2 size={32} style={{ animation: "spin 0.7s linear infinite" }} /></div>
              ) : following.length === 0 ? (
                <div className="empty-state"><UserCheck size={48} /><div>Não segue ninguém ainda</div></div>
              ) : (
                following.map((f) => (
                  <div className="follow-item" key={f.id} onClick={() => router.push(`/profile/${f.id}`)}>
                    <div className="follow-avatar">
                      {f.avatar ? <Image src={f.avatar} alt="" width={40} height={40} style={{ objectFit: "cover" }} /> : f.username?.[0]?.toUpperCase() ?? "?"}
                    </div>
                    <div className="follow-info">
                      <div className="follow-name">{f.username}</div>
                      <div className="follow-handle">@{f.username.toLowerCase()}</div>
                    </div>
                  </div>
                ))
              )
            )}
          </>
        )}
      </div>
    </>
  )
}