"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import Image from "next/image"
import { api } from "../services/api"

interface User {
  id: string
  username: string
  email: string
  bio?: string | null
  avatar?: string | null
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
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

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
    if (myId && myId !== profileId) {
      checkFollowStatus()
    }
  }, [profileId, myId])

  async function loadUser() {
    try {
      const res = await api.get(`/users/${profileId}`)
      setUser(res.data)
      setEditUsername(res.data.username)
      setEditBio(res.data.bio || "")
      setEditAvatar(res.data.avatar || "")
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
        headers: { Authorization: `Bearer ${token}` }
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
        headers: { Authorization: `Bearer ${token}` }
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

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      setAvatarPreview(result)
      setEditAvatar(result)
    }
    reader.readAsDataURL(file)
  }

  async function handleSaveProfile() {
    try {
      const token = localStorage.getItem("token")
      await api.put(`/users/${profileId}`, {
        username: editUsername,
        bio: editBio,
        avatar: editAvatar
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setIsEditing(false)
      setAvatarPreview(null)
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
    setAvatarPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const isOwnProfile = myId === profileId

  if (loading) {
    return (
      <div style={{ background: "#000", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <div style={{ width: 28, height: 28, border: "3px solid #2f3336", borderTopColor: "#1d9bf0", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
      </div>
    )
  }

  if (!user) {
    return (
      <div style={{ background: "#000", minHeight: "100vh", display: "grid", placeItems: "center" }}>
        <p>Usuário não encontrado</p>
      </div>
    )
  }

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
        .back-btn {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: none;
          background: transparent;
          color: #e7e9ea;
          font-size: 20px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .back-btn:hover { background: rgba(255,255,255,0.08); }
        .header-name { font-size: 20px; font-weight: 700; }
        .header-posts { font-size: 13px; color: #536471; }

        .cover { height: 120px; background: linear-gradient(135deg, #1d9bf0, #f91880); }

        .profile-info { padding: 0 16px; }
        .avatar-section {
          position: relative;
          margin-top: -50px;
          margin-bottom: 12px;
        }
        .avatar {
          width: 100px;
          height: 100px;
          border-radius: 50%;
          background: linear-gradient(135deg, #1d9bf0, #f91880);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 36px;
          color: #fff;
          overflow: hidden;
          border: 4px solid #000;
        }
        .avatar img { width: 100%; height: 100%; object-fit: cover; }

        .follow-btn-container {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: -40px;
          margin-bottom: 12px;
        }
        .edit-btn {
          background: transparent;
          border: 1px solid #536471;
          color: #e7e9ea;
          border-radius: 999px;
          padding: 8px 24px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
        }
        .edit-btn:hover {
          background: rgba(255,255,255,0.08);
          border-color: #e7e9ea;
        }
        .follow-btn-profile {
          background: #1d9bf0;
          color: #fff;
          border: none;
          border-radius: 999px;
          padding: 8px 24px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
        }
        .follow-btn-profile:hover { background: #1a8cd8; }
        .follow-btn-profile.following {
          background: transparent;
          border: 1px solid #536471;
          color: #e7e9ea;
        }
        .follow-btn-profile.following:hover {
          background: rgba(255,255,255,0.08);
          border-color: #e7e9ea;
        }

        .name { font-size: 20px; font-weight: 800; margin-bottom: 4px; }
        .handle { color: #536471; font-size: 15px; margin-bottom: 12px; }
        .bio { font-size: 15px; margin-bottom: 12px; line-height: 1.5; }
        .join-date { color: #536471; font-size: 14px; margin-bottom: 16px; }

        .stats { display: flex; gap: 24px; margin-bottom: 20px; }
        .stat { cursor: pointer; }
        .stat:hover { color: #1d9bf0; }
        .stat-value { font-weight: 700; font-size: 16px; }
        .stat-label { color: #536471; font-size: 14px; }

        .tabs { display: flex; border-bottom: 1px solid #2f3336; }
        .tab {
          flex: 1;
          padding: 16px;
          background: none;
          border: none;
          color: #536471;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
        }
        .tab:hover { background: rgba(29,155,240,0.1); color: #1d9bf0; }
        .tab.active { color: #1d9bf0; border-bottom: 2px solid #1d9bf0; }

        .post-card {
          padding: 12px 16px;
          border-bottom: 1px solid #2f3336;
          cursor: pointer;
        }
        .post-card:hover { background: rgba(255,255,255,0.02); }
        .post-text { font-size: 15px; line-height: 1.5; margin-bottom: 8px; }
        .post-img {
          width: 100%;
          border-radius: 16px;
          margin-top: 8px;
          max-height: 400px;
          object-fit: cover;
        }
        .post-stats {
          display: flex;
          gap: 16px;
          margin-top: 12px;
          color: #536471;
          font-size: 13px;
        }

        .follow-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-bottom: 1px solid #2f3336;
          cursor: pointer;
        }
        .follow-item:hover { background: rgba(255,255,255,0.02); }
        .follow-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: linear-gradient(135deg, #1d9bf0, #f91880);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          overflow: hidden;
          flex-shrink: 0;
        }
        .follow-info { flex: 1; }
        .follow-name { font-weight: 700; margin-bottom: 2px; }
        .follow-handle { color: #536471; font-size: 13px; }

        .edit-form {
          background: #16181c;
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 20px;
        }
        .edit-field {
          margin-bottom: 16px;
        }
        .edit-field label {
          display: block;
          font-size: 13px;
          color: #536471;
          margin-bottom: 6px;
        }
        .edit-field input, .edit-field textarea {
          width: 100%;
          background: #202327;
          border: 1px solid #2f3336;
          border-radius: 8px;
          padding: 10px 12px;
          color: #e7e9ea;
          font-family: Inter;
          font-size: 14px;
          outline: none;
        }
        .edit-field input:focus, .edit-field textarea:focus {
          border-color: #1d9bf0;
        }
        .edit-avatar-preview {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          overflow: hidden;
          margin-bottom: 12px;
        }
        .edit-avatar-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .edit-buttons {
          display: flex;
          gap: 12px;
          margin-top: 20px;
        }
        .save-btn {
          background: #1d9bf0;
          color: #fff;
          border: none;
          border-radius: 999px;
          padding: 8px 24px;
          font-weight: 700;
          cursor: pointer;
        }
        .cancel-btn {
          background: transparent;
          border: 1px solid #536471;
          color: #e7e9ea;
          border-radius: 999px;
          padding: 8px 24px;
          font-weight: 700;
          cursor: pointer;
        }

        .empty-state { text-align: center; padding: 60px 20px; color: #536471; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="profile-root">
        <div className="header">
          <button className="back-btn" onClick={() => router.back()}>←</button>
          <div>
            <div className="header-name">{user.username}</div>
            <div className="header-posts">{posts.length} posts</div>
          </div>
        </div>

        <div className="cover" />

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
                Editar perfil
              </button>
            ) : (
              <button
                className={`follow-btn-profile ${isFollowing ? "following" : ""}`}
                onClick={handleFollow}
              >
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
                  onChange={handleImageSelect}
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
              <div className="edit-buttons">
                <button className="save-btn" onClick={handleSaveProfile}>Salvar</button>
                <button className="cancel-btn" onClick={cancelEdit}>Cancelar</button>
              </div>
            </div>
          ) : (
            <>
              <div className="name">{user.username}</div>
              <div className="handle">@{user.username.toLowerCase()}</div>
              {user.bio && <div className="bio">{user.bio}</div>}
              <div className="join-date">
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
            </div>
          )}
        </div>

        {!isEditing && (
          <>
            <div className="tabs">
              <button className={`tab ${activeTab === "posts" ? "active" : ""}`} onClick={() => handleTabChange("posts")}>
                Posts
              </button>
              <button className={`tab ${activeTab === "followers" ? "active" : ""}`} onClick={() => handleTabChange("followers")}>
                Seguidores
              </button>
              <button className={`tab ${activeTab === "following" ? "active" : ""}`} onClick={() => handleTabChange("following")}>
                Seguindo
              </button>
            </div>

            {activeTab === "posts" && (
              <>
                {posts.length === 0 ? (
                  <div className="empty-state">Nenhum post ainda</div>
                ) : (
                  posts.map((post) => (
                    <div className="post-card" key={post.id} onClick={() => router.push("/feed")}>
                      <p className="post-text">{post.content}</p>
                      {post.imageUrl && <img src={post.imageUrl} alt="" className="post-img" />}
                      <div className="post-stats">
                        <span>❤️ {post.likes.length}</span>
                        <span>💬 {post.comments.length}</span>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {activeTab === "followers" && (
              <>
                {loadingFollowers ? (
                  <div className="empty-state">Carregando...</div>
                ) : followers.length === 0 ? (
                  <div className="empty-state">Nenhum seguidor ainda</div>
                ) : (
                  followers.map((f) => (
                    <div className="follow-item" key={f.id} onClick={() => router.push(`/profile/${f.id}`)}>
                      <div className="follow-avatar">
                        {f.avatar ? (
                          <Image src={f.avatar} alt="" width={40} height={40} style={{ objectFit: "cover" }} />
                        ) : (
                          f.username?.[0]?.toUpperCase()
                        )}
                      </div>
                      <div className="follow-info">
                        <div className="follow-name">{f.username}</div>
                        <div className="follow-handle">@{f.username.toLowerCase()}</div>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {activeTab === "following" && (
              <>
                {loadingFollowers ? (
                  <div className="empty-state">Carregando...</div>
                ) : following.length === 0 ? (
                  <div className="empty-state">Não segue ninguém ainda</div>
                ) : (
                  following.map((f) => (
                    <div className="follow-item" key={f.id} onClick={() => router.push(`/profile/${f.id}`)}>
                      <div className="follow-avatar">
                        {f.avatar ? (
                          <Image src={f.avatar} alt="" width={40} height={40} style={{ objectFit: "cover" }} />
                        ) : (
                          f.username?.[0]?.toUpperCase()
                        )}
                      </div>
                      <div className="follow-info">
                        <div className="follow-name">{f.username}</div>
                        <div className="follow-handle">@{f.username.toLowerCase()}</div>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </>
        )}
      </div>
    </>
  )
}