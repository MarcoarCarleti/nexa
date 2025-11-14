'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';

const MOCK_CANDIDATES = [
  {
    id: 'alfa',
    match: '95%',
    skills: ['React', 'TypeScript', 'Node.js', 'API Design'],
    evidence: 'Autor de 3 especificações de API no Confluence (Nota de Clareza: 9/10). Contribuidor principal em 2 repositórios de microserviços (foco em performance).'
  },
  {
    id: 'beta',
    match: '90%',
    skills: ['React', 'JavaScript', 'Slack', 'Mentoria'],
    evidence: 'Alta atividade em canais de Slack de #react-ajuda. Fez 5 revisões de código em projetos de API na última semana. Marcado como "mentor" por 2 juniores.'
  },
  {
    id: 'gamma',
    match: '88%',
    skills: ['Python', 'Django', 'SQL', 'Jira'],
    evidence: 'Responsável pela otimização de queries no "Projeto Fênix" (reduziu 30% o tempo de loading). Fechou 12 tickets de bug de performance no Jira.'
  },
  {
    id: 'delta',
    match: '85%',
    skills: ['Angular', 'TypeScript', 'Jira', 'Metodologia Ágil'],
    evidence: 'Contribuidor em 3 módulos do projeto de "dashboard". Alta taxa de entrega de "story points" no Jira. Participou de 4 cerimônias de "sprint review".'
  },
];

export default function NexusPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCandidates = useMemo(() => {
    if (!searchTerm) {
      return MOCK_CANDIDATES;
    }
    
    const lowerSearch = searchTerm.toLowerCase();

    return MOCK_CANDIDATES.filter(candidate => {
      const skillsMatch = candidate.skills.some(skill => 
        skill.toLowerCase().includes(lowerSearch)
      );
      const evidenceMatch = candidate.evidence.toLowerCase().includes(lowerSearch);
      
      return skillsMatch || evidenceMatch;
    });
  }, [searchTerm]);

  return (
    <main className="flex min-h-screen flex-col items-center p-12 md:p-24 bg-gray-900 text-white">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex mb-8">
        <h1 className="text-3xl md:text-5xl font-bold text-center w-full bg-gradient-to-r from-blue-400 via-teal-500 to-green-500 bg-clip-text text-transparent">
          Nexa: Opportunity Nexus
        </h1>
      </div>

      <p className="mb-6 text-gray-300 text-lg text-center max-w-2xl">
        Encontre talentos internos para seus projetos. A busca é anônima, focada 100% em habilidades e evidências de trabalho.
      </p>

      <div className="w-full max-w-4xl">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Busque por uma habilidade ou projeto (ex: 'React', 'Python', 'API')..."
          className="w-full p-4 rounded-lg bg-gray-800 border-2 border-gray-700 text-gray-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        />
      </div>
      
      <div className="w-full max-w-4xl mt-10">
        {filteredCandidates.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCandidates.map((candidate) => (
              <div 
                key={candidate.id} 
                className="bg-gray-800 p-6 rounded-lg border border-gray-700 shadow-lg hover:border-blue-500 transition-all"
              >
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-2xl font-bold text-blue-400">
                    Candidato {candidate.id.toUpperCase()}
                  </h2>
                  <span className="text-xl font-bold text-green-400">
                    {candidate.match} Match
                  </span>
                </div>
                
                <p className="text-gray-300 mb-4">{candidate.evidence}</p>
                
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.map((skill) => (
                    <span
                      key={skill}
                      className="bg-gray-700 text-gray-200 text-xs font-semibold py-1 px-3 rounded-full"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
                
                <button 
                  className="w-full mt-6 py-2 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors"
                >
                  Solicitar Contato
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-400 text-lg">
            Nenhum candidato encontrado com o termo "{searchTerm}".
          </p>
        )}
      </div>

      <Link href="/"
          className="mt-12 py-2 px-6 rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-semibold transition-colors">
          Voltar para Análise
      </Link>
    </main>
  );
}