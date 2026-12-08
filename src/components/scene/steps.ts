export type LayerId = 'app' | 'tcp' | 'ip' | 'eth'

export type Step = {
  titulo: string
  camada: string
  layer: LayerId | 'router' | 'cabo'
  unidade: string
  descricao: string
  dica: string
  headers: LayerId[]
  pos: [number, number, number]
  foco: 'emissor' | 'meio' | 'destino'
}

const EMISSOR_X = -9
const DESTINO_X = 9
const Z = 1.6
const Y = { app: 8, tcp: 6.2, ip: 4.4, eth: 2.6 }

export const LAYERS: Record<LayerId, { nome: string; protocolo: string; cor: string; unidade: string; resumo: string }> = {
  app: {
    nome: 'Aplicação',
    protocolo: 'HTTP',
    cor: '#f59e0b',
    unidade: 'Mensagem',
    resumo:
      'É onde o usuário e o navegador vivem. A aplicação cria a mensagem (o pedido da página) e entrega para a camada de transporte.',
  },
  tcp: {
    nome: 'Transporte',
    protocolo: 'TCP',
    cor: '#3b82f6',
    unidade: 'Segmento',
    resumo:
      'O TCP divide a mensagem em segmentos, numera cada um e cuida de confirmações e retransmissões. O cabeçalho TCP traz portas de origem e destino.',
  },
  ip: {
    nome: 'Rede',
    protocolo: 'IP',
    cor: '#10b981',
    unidade: 'Pacote',
    resumo:
      'O IP coloca no pacote os endereços lógicos de origem e destino. É essa informação que permite aos roteadores escolher o caminho até o destino.',
  },
  eth: {
    nome: 'Enlace',
    protocolo: 'Ethernet',
    cor: '#facc15',
    unidade: 'Quadro',
    resumo:
      'O enlace monta o quadro com endereços físicos (MAC) e entrega os bits ao meio físico. O quadro vale apenas para um trecho: cada salto tem o seu.',
  },
}

export const STEPS: Step[] = [
  {
    titulo: 'Ana digita o endereço no navegador',
    camada: 'Aplicação',
    layer: 'app',
    unidade: 'Mensagem (HTTP)',
    descricao:
      'A navegadora Ana pede a página do servidor do IFPR. O navegador monta uma requisição HTTP: "GET /index.html". Tudo começa na camada de aplicação.',
    dica: 'A mensagem ainda não tem endereço de rede; é só o pedido do usuário.',
    headers: [],
    pos: [EMISSOR_X, Y.app, Z],
    foco: 'emissor',
  },
  {
    titulo: 'O TCP divide e numera',
    camada: 'Transporte',
    layer: 'tcp',
    unidade: 'Segmento (TCP)',
    descricao:
      'A mensagem desce para o transporte. O TCP acrescenta um cabeçalho com portas de origem e destino, número de sequência e controle de erros. Agora ela é um segmento.',
    dica: 'Encapsular é colocar a mensagem dentro de um "envelope" novo, com as informações daquela camada.',
    headers: ['tcp'],
    pos: [EMISSOR_X, Y.tcp, Z],
    foco: 'emissor',
  },
  {
    titulo: 'O IP endereça o pacote',
    camada: 'Rede',
    layer: 'ip',
    unidade: 'Pacote (IP)',
    descricao:
      'O segmento desce para a camada de rede. O IP acrescenta os endereços de origem e destino (por exemplo, 10.0.0.5 e 200.18.0.10) e assim nasce o pacote.',
    dica: 'O roteador só consegue encaminhar a mensagem porque o cabeçalho IP traz o destino.',
    headers: ['tcp', 'ip'],
    pos: [EMISSOR_X, Y.ip, Z],
    foco: 'emissor',
  },
  {
    titulo: 'A Ethernet emoldura o quadro',
    camada: 'Enlace',
    layer: 'eth',
    unidade: 'Quadro (Ethernet)',
    descricao:
      'O pacote chega ao enlace. A placa de rede monta o quadro, com MAC de origem e destino, e o entrega ao cabo como uma sequência de bits.',
    dica: 'O quadro Ethernet só vale neste trecho: quando chegar ao roteador, ele será trocado por outro.',
    headers: ['tcp', 'ip', 'eth'],
    pos: [EMISSOR_X, Y.eth, Z],
    foco: 'emissor',
  },
  {
    titulo: 'Os bits percorrem o cabo',
    camada: 'Meio físico',
    layer: 'cabo',
    unidade: 'Bits',
    descricao:
      'O quadro vira sinais elétricos e percorre o cabo até o roteador. O que viaja é o quadro completo, ainda com os três cabeçalhos dentro.',
    dica: 'Repare que o pacote IP continua intacto dentro do quadro: é o encapsulamento.',
    headers: ['tcp', 'ip', 'eth'],
    pos: [-4.5, 1.9, Z],
    foco: 'meio',
  },
  {
    titulo: 'O roteador lê o IP e escolhe a rota',
    camada: 'Roteador',
    layer: 'router',
    unidade: 'Pacote (IP)',
    descricao:
      'O roteador recebe o quadro, confere se é para ele e o descarta. Olha o pacote IP, consulta a tabela de rotas e decide por qual interface o pacote deve sair.',
    dica: 'O cabeçalho Ethernet é trocado; o cabeçalho IP continua o mesmo do começo ao fim.',
    headers: ['tcp', 'ip', 'eth'],
    pos: [0, 2.5, 2.9],
    foco: 'meio',
  },
  {
    titulo: 'Novo quadro para o próximo trecho',
    camada: 'Meio físico',
    layer: 'cabo',
    unidade: 'Quadro (Ethernet)',
    descricao:
      'O roteador monta um novo quadro, agora com o MAC da sua saída e o MAC do servidor de destino, e o envia pelo próximo cabo.',
    dica: 'Cada salto tem um quadro diferente; o pacote IP é o mesmo o tempo todo.',
    headers: ['tcp', 'ip', 'eth'],
    pos: [4.5, 1.9, Z],
    foco: 'meio',
  },
  {
    titulo: 'O servidor confere e remove o quadro',
    camada: 'Enlace',
    layer: 'eth',
    unidade: 'Quadro (Ethernet)',
    descricao:
      'No destino, a placa de rede recebe o quadro, confere o MAC e os bits de verificação. O cabeçalho Ethernet já cumpriu sua função e é retirado.',
    dica: 'Agora começa o desencapsulamento: cada camada retira o seu próprio envelope.',
    headers: ['tcp', 'ip'],
    pos: [DESTINO_X, Y.eth, Z],
    foco: 'destino',
  },
  {
    titulo: 'O IP confere o destino',
    camada: 'Rede',
    layer: 'ip',
    unidade: 'Pacote (IP)',
    descricao:
      'O pacote sobe para a camada de rede. O sistema confere o endereço de destino, confirma que é para este servidor e retira o cabeçalho IP.',
    dica: 'Se o endereço não fosse deste servidor, o pacote não seria entregue à aplicação.',
    headers: ['tcp'],
    pos: [DESTINO_X, Y.ip, Z],
    foco: 'destino',
  },
  {
    titulo: 'O TCP remonta a mensagem',
    camada: 'Transporte',
    layer: 'tcp',
    unidade: 'Segmento (TCP)',
    descricao:
      'O TCP confere número de sequência, reordena os segmentos se for preciso, remove o cabeçalho e entrega a mensagem original à camada de aplicação.',
    dica: 'O TCP garante que a mensagem chegue completa e na ordem certa.',
    headers: [],
    pos: [DESTINO_X, Y.tcp, Z],
    foco: 'destino',
  },
  {
    titulo: 'O servidor responde 200 OK',
    camada: 'Aplicação',
    layer: 'app',
    unidade: 'Mensagem (HTTP)',
    descricao:
      'A aplicação do servidor recebe o pedido e devolve a página com o código 200 OK. A resposta faz o caminho inverso, sendo encapsulada de novo.',
    dica: 'Todo esse caminho leva milissegundos — e se repete a cada arquivo da página.',
    headers: [],
    pos: [DESTINO_X, Y.app, Z],
    foco: 'destino',
  },
  {
    titulo: 'Fim da viagem: você acompanhou o encapsulamento',
    camada: 'Resumo',
    layer: 'app',
    unidade: 'Mensagem entregue',
    descricao:
      'A mensagem saiu da aplicação, desceu as camadas ganhando cabeçalhos, atravessou o roteador com um quadro novo e subiu as camadas perdendo cada envelope até chegar à aplicação do servidor.',
    dica: 'Agora responda ao quiz para fechar a missão.',
    headers: [],
    pos: [DESTINO_X, Y.app, Z],
    foco: 'destino',
  },
]

export const QUIZ = [
  {
    pergunta: 'Em qual camada o cabeçalho IP é acrescentado?',
    opcoes: ['Aplicação', 'Transporte', 'Rede', 'Enlace'],
    correta: 2,
    explicacao: 'É na camada de rede que entram os endereços lógicos de origem e destino, formando o pacote.',
  },
  {
    pergunta: 'O que o roteador faz com o quadro Ethernet que recebe?',
    opcoes: [
      'Encaminha o mesmo quadro até o destino final',
      'Descarta o quadro, examina o IP e monta um novo quadro',
      'Remove o cabeçalho TCP antes de encaminhar',
      'Converte o pacote em uma mensagem HTTP',
    ],
    correta: 1,
    explicacao:
      'O quadro vale só para um trecho. O roteador retira o quadro, decide a rota pelo IP e cria outro quadro para a próxima rede.',
  },
  {
    pergunta: 'Qual é a unidade de dados da camada de transporte?',
    opcoes: ['Quadro', 'Pacote', 'Segmento', 'Bit'],
    correta: 2,
    explicacao: 'No transporte (TCP), a mensagem vira segmento, com portas e número de sequência no cabeçalho.',
  },
]
