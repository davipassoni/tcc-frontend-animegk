"use client"

import { useRouter } from "next/navigation"
import { MessageCircle, Heart, Users, Zap } from "lucide-react"

export default function Home() {
  const router = useRouter()

  const features = [
    { icon: MessageCircle, name: "Converse" },
    { icon: Heart, name: "Compartilhe" },
    { icon: Users, name: "Comunidade" },
    { icon: Zap, name: "Rápido" },
  ]

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700&family=DM+Sans:wght@400;500&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #000; font-family: 'DM Sans', sans-serif; }

        .home-root {
          min-height: 100vh;
          display: flex;
          align-items: center;
          padding: 64px 48px;
        }

        .content {
          max-width: 480px;
        }

        .eyebrow {
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #536471;
          margin-bottom: 20px;
        }

        .title {
          font-family: 'Syne', sans-serif;
          font-size: 64px;
          font-weight: 700;
          line-height: 1.05;
          color: #fff;
          margin-bottom: 16px;
        }

        @media (max-width: 600px) {
          .title { font-size: 48px; }
          .home-root { padding: 48px 24px; }
        }

        .description {
          font-size: 16px;
          line-height: 1.65;
          color: #71767b;
          margin-bottom: 36px;
          max-width: 340px;
        }

        .actions {
          display: flex;
          gap: 10px;
          margin-bottom: 40px;
        }

        .btn-primary {
          padding: 11px 28px;
          border-radius: 999px;
          background: #fff;
          color: #000;
          font-size: 14px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          border: none;
          cursor: pointer;
          transition: opacity 0.15s;
        }

        .btn-primary:hover { opacity: 0.85; }

        .btn-ghost {
          padding: 11px 28px;
          border-radius: 999px;
          background: transparent;
          color: #fff;
          font-size: 14px;
          font-weight: 500;
          font-family: 'DM Sans', sans-serif;
          border: 1px solid #2f3336;
          cursor: pointer;
          transition: background 0.15s;
        }

        .btn-ghost:hover { background: rgba(255,255,255,0.05); }

        .divider {
          border: none;
          border-top: 1px solid rgba(255,255,255,0.08);
          margin-bottom: 28px;
        }

        .features {
          display: flex;
          gap: 24px;
          flex-wrap: wrap;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #536471;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .animate { animation: fadeUp 0.5s ease-out both; }
      `}</style>

      <div className="home-root">
        <div className="content animate">
          <p className="eyebrow">Bem-vindo ao AnimeGeek</p>

          <h1 className="title">
            Seu espaço<br />de anime.
          </h1>

          <p className="description">
            Converse, compartilhe e conecte-se com pessoas que amam anime tanto quanto você.
          </p>

          <div className="actions">
            <button className="btn-primary" onClick={() => router.push("/register")}>
              Criar conta
            </button>
            <button className="btn-ghost" onClick={() => router.push("/login")}>
              Entrar
            </button>
          </div>

          <hr className="divider" />

          <div className="features">
            {features.map((f, i) => (
              <div className="feature-item" key={i}>
                <f.icon size={15} color="#536471" />
                <span>{f.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}