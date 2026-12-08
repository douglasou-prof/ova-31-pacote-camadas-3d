export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 31,
  slug: "ova-31-pacote-camadas-3d",
  titulo: "Viagem do Pacote — Camadas da Rede em 3D",
  tituloCurto: "Viagem do Pacote",
  subtitulo: "Acompanhe a mensagem descendo e subindo as camadas da rede, com animação 3D.",
  disciplina: "Redes de Computadores",
  disciplinasVinculadas: ["Redes de Computadores", "Programação"],
  descricao:
    "Animação 3D em que o estudante acompanha uma mensagem sendo encapsulada nas camadas de aplicação, transporte, rede e enlace, atravessando um roteador e sendo desencapsulada no destino.",
  objetivos: [
    "Explicar o que é encapsulamento e desencapsulamento.",
    "Identificar a unidade de dados de cada camada (mensagem, segmento, pacote, quadro).",
    "Relacionar cada camada aos seus protocolos e cabeçalhos (HTTP, TCP, IP, Ethernet).",
    "Descrever o papel do roteador no caminho entre origem e destino.",
  ],
  publico: 'Estudantes dos cursos de informática',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-31-pacote-camadas-3d",
}
