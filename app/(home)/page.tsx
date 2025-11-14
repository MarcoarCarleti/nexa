"use client";

import Link from "next/link";
import { useState } from "react";

export default function Home() {
  const [code, setCode] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSkills([]);
    setError("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      });

      if (!res.ok) {
        throw new Error("Falha ao analisar o código");
      }

      const data = await res.json();
      setSkills(data.skills || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ocorreu um erro desconhecido"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const exampleCode = `
import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres'; // Exemplo de SQL

// TODO: Refatorar isso para um serviço
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, email }: { name: string; email: string } = body;

  if (!name || !email) {
    return NextResponse.json({ error: 'Nome e email são obrigatórios' }, { status: 400 });
  }

  try {
    await sql\`INSERT INTO Users (name, email) VALUES (\${name}, \${email})\`;
    return NextResponse.json({ message: 'Usuário criado' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}
  `;

  return (
    <main className="flex min-h-screen flex-col items-center p-12 md:p-24 bg-gray-900 text-white">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex mb-8">
        <h1 className="text-3xl md:text-5xl font-bold text-center w-full bg-linear-to-r from-purple-400 via-pink-500 to-red-500 bg-clip-text text-transparent">
          Nexa: Analisador de Potencial
        </h1>
      </div>

      <p className="mb-6 text-gray-300 text-lg text-center max-w-2xl">
        Cole um trecho de código, documento ou log abaixo para descobrir as
        <strong> habilidades implícitas</strong> escondidas no trabalho.
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-4xl">
        <div className="relative">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Cole seu código aqui..."
            className="w-full h-64 md:h-80 p-4 rounded-lg bg-gray-800 border-2 border-gray-700 text-gray-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={() => setCode(exampleCode)}
            className="absolute top-3 right-3 bg-gray-700 hover:bg-gray-600 text-white text-xs py-1 px-2 rounded disabled:opacity-50"
            disabled={isLoading}
          >
            Usar Exemplo
          </button>
        </div>

        <button
          type="submit"
          className="w-full mt-4 py-3 px-6 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isLoading || !code}
        >
          {isLoading ? "Analisando..." : "Analisar Habilidades"}
        </button>
      </form>

      {error && <p className="mt-4 text-red-400">{error}</p>}

      {skills.length > 0 && (
        <div className="w-full max-w-4xl mt-10">
          <h2 className="text-2xl font-semibold mb-4 text-center">
            Habilidades Implícitas Detectadas:
          </h2>
          <div className="flex flex-wrap gap-3 justify-center">
            {skills.map((skill) => (
              <span
                key={skill}
                className="bg-green-500 text-gray-900 text-lg font-bold py-2 px-4 rounded-full shadow-md animate-pulse"
                style={{
                  animationDelay: `${skills.indexOf(skill) * 100}ms`,
                  animationDuration: "1s",
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      <Link
        href="/nexus"
        className="mt-12 py-2 px-6 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors"
      >
        Ir para o Opportunity Nexus
      </Link>
    </main>
  );
}
