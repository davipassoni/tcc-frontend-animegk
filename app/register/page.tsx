"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import axios from "axios"
import { api } from "../services/api"

export default function RegisterPage() {
  const router = useRouter()

  const [username, setUsername] =
    useState("")
  const [email, setEmail] =
    useState("")
  const [password, setPassword] =
    useState("")
  const [loading, setLoading] =
    useState(false)

  async function handleRegister() {
    if (!username || !email || !password) {
      alert("Preencha os campos")
      return
    }

    try {
      setLoading(true)

      await api.post("/auth/register", {
        username,
        email,
        password
      })

      alert("Conta criada")
      router.push("/login")
    } catch (err) {
      if (axios.isAxiosError(err)) {
        alert(
          err.response?.data?.error ||
          "Erro no cadastro"
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#000",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "white",
        padding: 24
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400
        }}
      >
        <h1
          style={{
            fontSize: 40,
            fontWeight: 800,
            marginBottom: 8,
            marginTop: 0
          }}
        >
          Criar conta
        </h1>

        <p
          style={{
            color: "#71767b",
            marginBottom: 28,
            lineHeight: 1.5
          }}
        >
          Entre no AnimeGeek e faça parte da conversa.
        </p>

        <input
          placeholder="Nome de usuário"
          value={username}
          onChange={(e) =>
            setUsername(e.target.value)
          }
          style={inputStyle}
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          style={inputStyle}
        />

        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          style={inputStyle}
        />

        <button
          onClick={handleRegister}
          disabled={loading}
          style={{
            width: "100%",
            border: "none",
            background: "#1d9bf0",
            color: "white",
            padding: 14,
            borderRadius: 999,
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 15,
            marginTop: 8,
            opacity: loading ? .7 : 1
          }}
        >
          {loading
            ? "Criando..."
            : "Criar conta"}
        </button>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            margin: "28px 0",
            gap: 12
          }}
        >
          <div
            style={{
              flex: 1,
              height: 1,
              background: "#2f3336"
            }}
          />
          <span
            style={{
              color: "#71767b",
              fontSize: 14
            }}
          >
            ou
          </span>
          <div
            style={{
              flex: 1,
              height: 1,
              background: "#2f3336"
            }}
          />
        </div>

        <button
          onClick={() =>
            router.push("/login")
          }
          style={{
            width: "100%",
            background: "transparent",
            border: "1px solid #536471",
            color: "#1d9bf0",
            padding: 14,
            borderRadius: 999,
            cursor: "pointer",
            fontWeight: 700
          }}
        >
          Já tenho conta
        </button>
      </div>
    </main>
  )
}

const inputStyle = {
  width: "100%",
  padding: 16,
  marginBottom: 14,
  borderRadius: 8,
  border: "1px solid #2f3336",
  background: "#000",
  color: "white",
  outline: "none",
  fontSize: 15
} as const