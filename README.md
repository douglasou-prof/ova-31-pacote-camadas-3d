# Viagem do Pacote — Camadas da Rede em 3D

**OVA 31 — Redes de Computadores**  
Cursos de Informática — Instituto Federal do Paraná (IFPR)

[![Publicado na Vercel](https://img.shields.io/badge/Vercel-vers%C3%A3o%20publicada-000000?logo=vercel)](https://ova-31-pacote-camadas-3d.vercel.app)
[![Licença MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue)](LICENSE)
[![Conteúdo CC BY-NC-SA 4.0](https://img.shields.io/badge/conte%C3%BAdo-CC%20BY--NC--SA%204.0-green)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br)

## Resumo

Animação 3D em que o estudante acompanha uma mensagem sendo encapsulada nas camadas de aplicação, transporte, rede e enlace, atravessando um roteador e sendo desencapsulada no destino.

O objeto é uma micro-aplicação web 100% client-side: toda a lógica roda no navegador, sem
backend, banco de dados ou APIs pagas. Basta abrir a URL publicada para usar em laboratório
ou no celular.

- **Versão publicada:** https://ova-31-pacote-camadas-3d.vercel.app
- **Repositório:** https://github.com/douglasou-prof/ova-31-pacote-camadas-3d
- **Público-alvo:** Estudantes dos cursos de informática
- **Dificuldade sugerida:** Intermediária
- **Tempo estimado de atividade:** 20 a 30 minutos

## Objetivos de aprendizagem

- Explicar o que é encapsulamento e desencapsulamento.
- Identificar a unidade de dados de cada camada (mensagem, segmento, pacote, quadro).
- Relacionar cada camada aos seus protocolos e cabeçalhos (HTTP, TCP, IP, Ethernet).
- Descrever o papel do roteador no caminho entre origem e destino.

## Disciplina e conteúdos abordados

- **Disciplina principal:** Redes de Computadores
- **Disciplinas vinculadas:** Redes de Computadores · Programação
- **Conteúdos:** Modelo TCP/IP, camadas, encapsulamento, cabeçalhos, roteador, comutação.

## Como usar em sala de aula

### Para o professor

Pause a animação em cada camada e peça que os alunos prevejam o próximo passo antes de continuar. Compare com uma captura real no Wireshark e destaque os cabeçalhos estudados.

Sugestão de mediação: apresente o problema sem revelar a solução, registre no quadro as
estratégias propostas pela turma e use o feedback da ferramenta como evidência da
aprendizagem. A interface é responsiva e funciona em computadores do laboratório e em
smartphones, sem instalação.

### Para o aluno

Use o passo a passo para acompanhar a mensagem, leia a explicação de cada camada, gire a cena e responda ao quiz final.

O botão **Reiniciar desafio** permite recomeçar a qualquer momento, sem perder o acesso à
ferramenta. O link **Sobre o OVA**, no cabeçalho, apresenta os créditos, os objetivos e a
licença.

## Tecnologias utilizadas

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Lucide React (ícones)
- 100% client-side: nenhum dado é enviado a servidores

## Como rodar localmente

Pré-requisito: Node.js 20 ou superior.

```bash
npm install
npm run dev
```

O servidor de desenvolvimento abre em `http://localhost:5173`.

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Publicação

O projeto é publicado na Vercel e vinculado a este repositório: cada `push` na branch
`main` gera um novo deploy automático.

## Acessibilidade e responsividade

- Textos alternativos e rótulos ARIA nos controles interativos.
- Navegação por teclado nos elementos acionáveis.
- Contraste adequado e respeito à preferência `prefers-reduced-motion`.
- Layout adaptável de 320 px a monitores de laboratório.

## Créditos e autoria

- **Autor:** Douglas Barbosa Sousa — Docente EBTT, Instituto Federal do Paraná (IFPR) — Campus Assis Chateaubriand
- **Ano de publicação:** 2026
- **Categoria:** Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)
- **Contexto:** Produção didático-tecnológica individual

## Licença

- **Conteúdo didático:** Creative Commons CC BY-NC-SA 4.0
- **Código-fonte:** MIT (ver arquivo [LICENSE](LICENSE))

Uso educacional livre, com atribuição ao autor e à instituição. É vedado o uso comercial
do conteúdo sem autorização.

> Publicação automática verificada em 08/12/2026 (O deploy de produção é automático: todo `git push` na branch `main` publica em https://ova-31-pacote-camadas-3d.vercel.app.
