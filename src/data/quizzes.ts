export interface Pergunta {
  p: string
  certa: string
  erradas: [string, string, string]
  e: string
}

export const QUIZZES: Record<number, Pergunta[]> = {
  // Gênesis
  0: [
    {
      p: 'Em qual dia da criação Deus criou o homem e a mulher?',
      certa: 'No sexto dia',
      erradas: ['No quarto dia', 'No terceiro dia', 'No sétimo dia'],
      e: 'Em Gênesis 1:26-31, Deus cria o ser humano à sua imagem no sexto dia. No sétimo, Ele descansou.',
    },
    {
      p: 'Qual foi o sinal da aliança que Deus fez com Noé depois do dilúvio?',
      certa: 'O arco-íris',
      erradas: ['A circuncisão', 'Uma estrela no céu', 'Um cordeiro sem defeito'],
      e: 'Em Gênesis 9:12-17, o arco-íris é o sinal da promessa de Deus de nunca mais destruir a terra com água. A circuncisão foi o sinal da aliança com Abraão.',
    },
    {
      p: 'No monte Moriá, o que Deus providenciou no lugar de Isaque?',
      certa: 'Um carneiro preso pelos chifres',
      erradas: ['Uma pomba', 'Um bezerro', 'Um cabrito'],
      e: 'Em Gênesis 22:13, Abraão viu um carneiro preso num mato e o ofereceu no lugar do filho. Ali ele chamou o lugar de "O Senhor proverá".',
    },
    {
      p: 'Que novo nome Jacó recebeu depois de lutar com o Anjo?',
      certa: 'Israel',
      erradas: ['Judá', 'Efraim', 'Esaú'],
      e: 'Em Gênesis 32:28, ele recebe o nome Israel, "aquele que luta com Deus". Dele vieram as doze tribos.',
    },
    {
      p: 'Por quanto os irmãos venderam José aos mercadores?',
      certa: 'Vinte peças de prata',
      erradas: ['Trinta peças de prata', 'Dez peças de prata', 'Cem peças de ouro'],
      e: 'Gênesis 37:28 fala em vinte peças de prata. As trinta peças são o valor da traição a Jesus, séculos depois.',
    },
    {
      p: 'O que José disse aos irmãos sobre o mal que eles lhe fizeram (Gn 50:20)?',
      certa: 'Que eles planejaram o mal, mas Deus o transformou em bem',
      erradas: [
        'Que o faraó havia mandado perdoá-los',
        'Que tudo foi só má sorte, sem propósito',
        'Que eles deveriam pagar com anos de trabalho',
      ],
      e: 'José enxergou a mão de Deus por trás da história inteira. Isso não diminui o mal feito, mas mostra que Deus conduz até o que parecia perdido.',
    },
  ],

  // Êxodo
  1: [
    {
      p: 'Em que o bebê Moisés foi colocado para ser salvo?',
      certa: 'Num cesto de juncos, à beira do rio Nilo',
      erradas: ['Numa jangada de madeira', 'Numa tenda no deserto', 'Num poço seco'],
      e: 'Êxodo 2:3 conta que a mãe dele o escondeu num cesto de juncos. Foi a filha do faraó quem o encontrou.',
    },
    {
      p: 'Qual foi a última das dez pragas do Egito?',
      certa: 'A morte dos primogênitos',
      erradas: ['As trevas', 'Os gafanhotos', 'A chuva de pedras'],
      e: 'Em Êxodo 11–12, a décima praga foi a morte dos primogênitos. As trevas foram a nona, os gafanhotos a oitava e o granizo a sétima.',
    },
    {
      p: 'O que os israelitas fizeram com o sangue do cordeiro na noite da Páscoa?',
      certa: 'Puseram nas ombreiras e na verga das portas',
      erradas: ['Derramaram no rio Nilo', 'Espalharam sobre o povo no monte', 'Guardaram em vasos para o sacerdote'],
      e: 'Êxodo 12:7 e 13 explicam que, ao ver o sangue, o juízo passaria por cima daquela casa. A Páscoa aponta para Cristo, o Cordeiro de Deus.',
    },
    {
      p: 'O que aconteceu no Mar Vermelho?',
      certa: 'As águas se abriram e Israel atravessou em terra seca',
      erradas: [
        'Israel atravessou de barco, feito pelos egípcios',
        'Israel contornou o mar durante 40 dias',
        'O mar secou por si só, sem a mão de Deus',
      ],
      e: 'Em Êxodo 14, Deus abriu o mar pelo seu poder. Os egípcios que os perseguiam foram cobertos pelas águas.',
    },
    {
      p: 'Em qual monte Deus entregou os Dez Mandamentos?',
      certa: 'Monte Sinai',
      erradas: ['Monte Moriá', 'Monte Carmelo', 'Monte Nebo'],
      e: 'Êxodo 19–20 conta que Deus falou do monte Sinai. Os mandamentos nasceram de uma aliança: Deus já havia libertado o povo, e depois deu a Lei.',
    },
    {
      p: 'O que o povo fez enquanto Moisés estava no monte com Deus?',
      certa: 'Fez um bezerro de ouro para adorar',
      erradas: ['Construiu o tabernáculo sozinho', 'Voltou para o Egito', 'Atacou o povo de Amaleque'],
      e: 'Em Êxodo 32, a impaciência levou o povo à idolatria. Moisés intercedeu por eles, e a história mostra a misericórdia de Deus.',
    },
  ],

  // Levítico
  2: [
    {
      p: 'Quem era responsável por apresentar as ofertas e servir no tabernáculo?',
      certa: 'Os sacerdotes, da família de Arão',
      erradas: ['Os reis de Israel', 'Os profetas', 'Os anciãos de cada tribo'],
      e: 'Em Levítico 8–9, Arão e seus filhos são consagrados como sacerdotes. Os levitas os auxiliavam no serviço.',
    },
    {
      p: 'O que acontecia no Dia da Expiação (Levítico 16)?',
      certa: 'O sumo sacerdote entrava no Santo dos Santos para fazer expiação pelo povo',
      erradas: [
        'O povo celebrava a colheita morando em cabanas',
        'Os sacerdotes eram escolhidos por sorteio',
        'A terra era dividida entre as tribos',
      ],
      e: 'Uma vez por ano, o sumo sacerdote entrava na presença de Deus com sangue. O livro de Hebreus mostra Jesus como o Sumo Sacerdote que fez isso de uma vez por todas.',
    },
    {
      p: 'Qual mandamento de Levítico 19:18 Jesus destacou como um dos maiores?',
      certa: 'Amarás o teu próximo como a ti mesmo',
      erradas: ['Honra teu pai e tua mãe', 'Não terás outros deuses', 'Santificarás o dia de descanso'],
      e: 'Jesus cita esse versículo em Mateus 22:39. O amor ao próximo está no coração da Lei desde Levítico.',
    },
    {
      p: 'Qual frase se repete em Levítico como chamado ao povo de Deus?',
      certa: 'Sede santos, porque eu, o Senhor, sou santo',
      erradas: [
        'Sede fortes e corajosos',
        'Multiplicai-vos e enchei a terra',
        'Tudo é permitido, nada me domina',
      ],
      e: 'Santidade em Levítico quer dizer pertencer a Deus e viver de forma diferente. Pedro retoma essa frase em 1 Pedro 1:16.',
    },
    {
      p: 'O que o ano do Jubileu (Levítico 25) proclamava?',
      certa: 'Liberdade e a devolução das terras às famílias, a cada 50 anos',
      erradas: [
        'Que os sacerdotes seriam substituídos por outros',
        'Que as dívidas passariam para os filhos',
        'Que o povo voltaria a morar no Egito',
      ],
      e: 'O Jubileu lembrava que a terra pertence a Deus e que ninguém deveria ficar preso para sempre à pobreza. É uma bela imagem da liberdade que Cristo traz.',
    },
    {
      p: 'O que aconteceu com Nadabe e Abiú, filhos de Arão (Levítico 10)?',
      certa: 'Ofereceram fogo estranho diante do Senhor e morreram',
      erradas: [
        'Foram escolhidos para carregar a arca',
        'Fugiram para o deserto',
        'Foram promovidos a sumos sacerdotes',
      ],
      e: 'Foi um momento solene: Deus é santo e merece ser adorado como Ele ensinou. A cena não é para nos assustar, e sim para nos lembrar de reverência.',
    },
  ],

  // Números
  3: [
    {
      p: 'Por que o livro se chama Números?',
      certa: 'Porque registra recenseamentos (contagens) do povo',
      erradas: [
        'Porque lista os anos de cada rei',
        'Porque conta os dias em cada acampamento',
        'Porque registra as ofertas de cada tribo',
      ],
      e: 'Os capítulos 1 e 26 trazem dois censos de Israel, de gerações diferentes. Deus conhece e cuida do seu povo, um por um.',
    },
    {
      p: 'Quantos espias foram enviados para observar Canaã?',
      certa: 'Doze',
      erradas: ['Dez', 'Setenta', 'Três'],
      e: 'Em Números 13, foi um líder de cada tribo. Dez voltaram com medo, mas dois confiaram na promessa de Deus.',
    },
    {
      p: 'Quais espias confiaram em Deus e disseram que poderiam conquistar a terra?',
      certa: 'Josué e Calebe',
      erradas: ['Arão e Hur', 'Eleazar e Finéias', 'Datã e Abirão'],
      e: 'Números 14:6-9 mostra os dois dizendo: "O Senhor está conosco, não os temais". Por causa dessa fé, entraram na terra prometida.',
    },
    {
      p: 'O que Moisés fez de errado em Meribá (Números 20)?',
      certa: 'Feriu a rocha em vez de apenas falar com ela, como Deus ordenou',
      erradas: ['Quebrou as tábuas da Lei', 'Recusou-se a guiar o povo', 'Construiu um altar para outros deuses'],
      e: 'Deus mandou falar à rocha, e Moisés bateu duas vezes, com ira. Mesmo grandes líderes precisam obedecer ao que Deus diz.',
    },
    {
      p: 'O que acontecia com quem olhava para a serpente de bronze?',
      certa: 'Vivia, sendo curado da picada',
      erradas: ['Era levado para fora do arraial', 'Era declarado impuro', 'Recebia uma herança de terra'],
      e: 'Em Números 21:8-9, olhar com fé trazia a cura. Em João 3:14-15, Jesus usa essa cena para falar da sua cruz.',
    },
    {
      p: 'Qual animal falou com o profeta Balaão?',
      certa: 'A jumenta',
      erradas: ['Um camelo', 'Uma serpente', 'Um corvo'],
      e: 'Números 22:28 mostra Deus abrindo a boca da jumenta. Mesmo Balaão não conseguiu amaldiçoar o povo que Deus abençoou.',
    },
  ],

  // Deuteronômio
  4: [
    {
      p: 'Para quem Moisés fez os discursos de Deuteronômio?',
      certa: 'Para a nova geração, prestes a entrar em Canaã',
      erradas: ['Para os egípcios', 'Só para os sacerdotes', 'Para os reis de Canaã'],
      e: 'Quase toda a geração que saiu do Egito já tinha morrido. Moisés lembra a história e renova a aliança antes de a terra ser conquistada.',
    },
    {
      p: 'O "Shemá" (Deuteronômio 6:4-5) manda amar o Senhor de que forma?',
      certa: 'De todo o coração, de toda a alma e com todas as forças',
      erradas: ['Apenas nos dias de festa', 'Somente com sacrifícios', 'Só quando tudo vai bem'],
      e: 'É a oração mais conhecida de Israel. Jesus o chamou de o maior mandamento, em Marcos 12:29-30.',
    },
    {
      p: 'Por que Deus escolheu Israel como seu povo (Deuteronômio 7)?',
      certa: 'Por amor e fidelidade à sua promessa, não por mérito deles',
      erradas: ['Porque eram o povo mais numeroso', 'Porque eram o povo mais forte', 'Porque eram o mais justo da terra'],
      e: 'Deuteronômio 7:7-8 diz que eram o menor dos povos. A escolha de Deus vem da graça, não da grandeza de quem é escolhido.',
    },
    {
      p: 'Jesus citou Deuteronômio 8:3 quando foi tentado no deserto. O que Ele disse?',
      certa: 'Nem só de pão viverá o homem, mas de toda palavra que sai da boca de Deus',
      erradas: ['Eu sou o pão da vida', 'Pedi e dar-se-vos-á', 'Bem-aventurados os pobres em espírito'],
      e: 'Moisés lembrou o maná do deserto: Deus alimenta o corpo, mas quer que dependamos de sua Palavra.',
    },
    {
      p: 'Quem foi escolhido para conduzir Israel à terra prometida depois de Moisés?',
      certa: 'Josué',
      erradas: ['Calebe', 'Arão', 'Eleazar'],
      e: 'Em Deuteronômio 31 e 34, Josué é comissionado e cheio do espírito de sabedoria. Moisés termina bem passando o bastão.',
    },
    {
      p: 'Onde Moisés morreu?',
      certa: 'No monte Nebo, vendo a terra prometida sem entrar nela',
      erradas: ['Dentro da cidade de Jericó', 'No Egito', 'No monte Sinai'],
      e: 'Deuteronômio 34 narra que Deus mostrou a terra a Moisés e o sepultou. É um final cheio de graça: Deus cuidou dele até o último momento.',
    },
  ],

  // Josué
  5: [
    {
      p: 'Qual foi a ordem que Deus repetiu a Josué no início do livro?',
      certa: 'Sê forte e corajoso',
      erradas: ['Foge para o deserto', 'Espera Moisés voltar', 'Reconstrói primeiro o altar'],
      e: 'Em Josué 1:9, a coragem vem da promessa: "O Senhor teu Deus é contigo por onde quer que andares".',
    },
    {
      p: 'Quem escondeu os dois espias em Jericó?',
      certa: 'Raabe',
      erradas: ['Débora', 'Rute', 'Jael'],
      e: 'Raabe acreditou no Deus de Israel e foi salva com a família. Ela aparece na genealogia de Jesus, em Mateus 1:5.',
    },
    {
      p: 'O que o povo fez ao redor de Jericó antes de os muros caírem?',
      certa: 'Marchou em volta da cidade por sete dias, e no sétimo deu sete voltas, gritando e tocando trombetas',
      erradas: [
        'Cercou a cidade por 40 dias com aríetes',
        'Cavou um túnel por baixo dos muros',
        'Esperou que os habitantes se rendessem',
      ],
      e: 'Em Josué 6, a vitória veio pela obediência e pela fé, não por estratégia militar. Hebreus 11:30 menciona isso.',
    },
    {
      p: 'Quem escondeu objetos proibidos de Jericó e trouxe derrota para Israel em Ai?',
      certa: 'Acã',
      erradas: ['Datã', 'Zinri', 'Jefoné'],
      e: 'Em Josué 7, o pecado escondido de um afetou a comunidade toda. Deus quer um povo sem segredos diante dEle.',
    },
    {
      p: 'O que Calebe, aos 85 anos, pediu a Josué?',
      certa: '"Dá-me este monte": a região montanhosa de Hebrom, ainda com inimigos',
      erradas: [
        'Uma terra tranquila, sem inimigos',
        'Ser poupado da guerra por causa da idade',
        'Ser o sucessor de Josué',
      ],
      e: 'Josué 14:12 mostra uma fé que não se aposenta: ele quis o lugar mais difícil, confiando que Deus estaria com ele.',
    },
    {
      p: 'O que Josué declarou em Siquém (Josué 24:15)?',
      certa: 'Eu e a minha casa serviremos ao Senhor',
      erradas: [
        'Escolham o rei mais forte da região',
        'Servirei aos deuses dos amorreus',
        'Deixemos a sorte escolher o deus a seguir',
      ],
      e: 'Josué colocou o povo diante de uma escolha e deu o exemplo primeiro. A fé de uma família começa com decisão.',
    },
  ],

  // Juízes
  6: [
    {
      p: 'Qual é o ciclo que se repete no livro de Juízes?',
      certa: 'Pecado, opressão, clamor e livramento',
      erradas: ['Paz, riqueza, orgulho e exílio', 'Guerra, vitória, rei e paz', 'Jejum, festa, descanso e guerra'],
      e: 'O povo se afastava de Deus, era oprimido, clamava, e Deus enviava um juiz para libertá-lo. O ciclo mostra a paciência de Deus e a fragilidade humana.',
    },
    {
      p: 'Quem foi a juíza e profetisa que liderou Israel junto com Baraque?',
      certa: 'Débora',
      erradas: ['Raabe', 'Rute', 'Miriã'],
      e: 'Em Juízes 4–5, Débora julgava Israel debaixo de uma palmeira e animou Baraque a confiar em Deus.',
    },
    {
      p: 'Com quantos homens Gideão atacou os midianitas?',
      certa: '300',
      erradas: ['3.000', '10.000', '32.000'],
      e: 'Em Juízes 7, Deus reduziu o exército de 32.000 para 300, para que ficasse claro que a vitória era dEle.',
    },
    {
      p: 'Qual era a fonte da força de Sansão?',
      certa: 'O Espírito do Senhor, ligado ao seu voto de nazireu',
      erradas: [
        'O cabelo em si, como um amuleto',
        'Uma dieta especial',
        'Uma armadura consagrada',
      ],
      e: 'O cabelo era o sinal do voto. A força vinha do Espírito de Deus, e quando Sansão desprezou o voto, perdeu a consciência da presença dEle. Mesmo assim, Deus o ouviu quando ele clamou.',
    },
    {
      p: 'Que sinal Gideão pediu a Deus usando um velo de lã?',
      certa: 'Orvalho só no velo e a terra seca; depois, o contrário',
      erradas: [
        'Que o velo pegasse fogo sem queimar',
        'Que chovesse sete dias seguidos',
        'Que um anjo comesse a lã',
      ],
      e: 'Juízes 6:36-40 mostra um homem inseguro que Deus trata com paciência. O sinal não é modelo de como tomar decisões, mas mostra a bondade de Deus.',
    },
    {
      p: 'Que frase resume o fim do livro de Juízes (21:25)?',
      certa: 'Cada um fazia o que parecia certo aos seus próprios olhos',
      erradas: [
        'Todos serviam ao Senhor de todo o coração',
        'O povo tinha um rei sábio e justo',
        'Israel viveu em paz por 100 anos',
      ],
      e: 'Sem rei e sem rumo, o povo seguia o próprio critério. É um aviso: sem a Palavra de Deus, cada um vira lei para si.',
    },
  ],

  // Rute
  7: [
    {
      p: 'Quem era a sogra de Rute?',
      certa: 'Noemi',
      erradas: ['Orfa', 'Raabe', 'Ana'],
      e: 'Noemi voltou de Moabe amargurada, mas Deus transformou sua história por meio da fidelidade de Rute.',
    },
    {
      p: 'De que povo Rute era?',
      certa: 'Moabe',
      erradas: ['Egito', 'Edom', 'Amom'],
      e: 'Rute era estrangeira, e mesmo assim Deus a incluiu na história da redenção. Ela aparece em Mateus 1:5.',
    },
    {
      p: 'Qual foi a decisão de Rute diante de Noemi (Rute 1:16-17)?',
      certa: 'Ficar com ela, adotando o seu povo e o seu Deus',
      erradas: [
        'Voltar para a casa dos pais',
        'Casar-se com um moabita rico',
        'Pedir que Noemi ficasse em Moabe',
      ],
      e: '"Aonde quer que fores, irei eu... o teu povo será o meu povo, e o teu Deus, o meu Deus." Foi uma escolha de lealdade e de fé.',
    },
    {
      p: 'Quem foi o resgatador que se casou com Rute?',
      certa: 'Boaz',
      erradas: ['Elimeleque', 'Obede', 'Jessé'],
      e: 'Boaz cumpriu o papel de parente-resgatador. Seu gesto lembra, em sombra, a obra de Cristo que nos resgata.',
    },
    {
      p: 'Quem foi o filho de Rute e Boaz, avô do rei Davi?',
      certa: 'Obede',
      erradas: ['Jessé', 'Mailom', 'Elimeleque'],
      e: 'Obede foi pai de Jessé, e Jessé foi pai de Davi (Rute 4:17). Dessa linhagem vem Jesus.',
    },
    {
      p: 'O que a história de Rute nos mostra sobre Deus?',
      certa: 'Que Ele cuida e age nos bastidores, no dia a dia, também por meio de estrangeiros',
      erradas: [
        'Que só atua em grandes milagres públicos',
        'Que o sucesso depende de sorte',
        'Que só israelitas de nascimento participam do plano dEle',
      ],
      e: 'O livro quase não tem milagres, e mesmo assim Deus conduz cada detalhe: a colheita, o encontro, o casamento. Nada é pequeno para Ele.',
    },
  ],
}

export const temQuiz = (livroIdx: number) => !!QUIZZES[livroIdx]