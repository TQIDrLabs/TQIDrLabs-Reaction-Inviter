<p align="center"><img src="tqidrlabs-logo.png" width="96" alt="TQIDr Labs"></p>

# TQIDr Labs Reaction Inviter

[English](README.md) | [Français](README.fr.md) | [Español](README.es.md) | [Italiano](README.it.md) | [Deutsch](README.de.md) | **Português** | [Русский](README.ru.md) | [العربية](README.ar.md)

Extensão do Chrome que, a partir de uma Página do Facebook que geres, convida as pessoas que reagiram às tuas publicações a gostar da Página. Percorre as publicações, abre a janela das reações e clica em «Convidar» para cada pessoa ainda não convidada.

<p align="center">
  <img src="panneau-pt.png" width="420" alt="Janela da extensão" valign="top">
  <img src="popup-pt.png" width="300" alt="Painel de acompanhamento apresentado no canto inferior direito do Facebook" valign="top">
</p>

> **Projeto independente.** Esta extensão não é afiliada, aprovada nem patrocinada pela Meta ou pelo Facebook. «Facebook» é uma marca da Meta Platforms, Inc., citada aqui apenas para descrever a função.

## Novidades da versão 3: as duas interfaces do Facebook

No início de dezembro de 2026, o Facebook lançou uma nova interface para as Páginas. A barra que mostrava quem tinha reagido desapareceu do feed de publicações. As versões 2.x deixaram de encontrar a lista de reações e o percurso ficava bloqueado.

**A versão 3 resolve este bloqueio.** Para cada publicação, a extensão abre a página de estatísticas da publicação, onde a lista de reações continua disponível. Chega lá pelo contador de visualizações da publicação ou pelo botão de estatísticas e anúncios, conforme o que o Facebook mostrar. Depois processa a lista, volta ao feed e passa à publicação seguinte.

**As Páginas que ainda têm a interface anterior continuam a funcionar.** Seguem o mesmo caminho pelas estatísticas. Para uma publicação de que o Facebook não fornece estatísticas, como alguns Reels partilhados, a extensão abre as reações diretamente a partir do feed, como faziam as versões anteriores.

A extensão não precisa de saber que interface a tua Página mostra. Os dois casos foram testados em condições reais em várias Páginas.

**Uma apresentação mais completa.**

- **Painel de acompanhamento no Facebook:**
  - a versão em uso aparece no cabeçalho;
  - uma barra mostra os convites enviados face ao máximo escolhido;
  - o quadro «Publicações» indica em que ponto vai o percurso (por exemplo 26 / 27, em curso) e quantas publicações ignoraste;
  - o quadro «Reações» indica o avanço da publicação em curso (reações analisadas face ao total anunciado pelo Facebook) e o total da sessão;
  - o botão «Ignorar esta publicação» abandona a publicação em curso e passa à seguinte;
  - a secção recolhível «Detalhes» reúne as publicações sem reações, as anomalias (o seu número aparece também no título da secção), as sondagens ignoradas por segurança e a lista das publicações ignoradas, com a respetiva ligação;
  - o botão «Relatório» transfere um diagnóstico anónimo da sessão, conservado mesmo depois de recarregar a página.
- **Janela da extensão:**
  - 8 bandeiras de idioma, em duas linhas;
  - explicações reescritas para cada modo;
  - estatísticas detalhadas numa secção «Detalhes», recolhida por predefinição.

## Aviso importante

- O Facebook pode limitar ou suspender uma conta que envie muitos convites, e as suas condições de utilização regulam as automatizações. **Usas a extensão por tua conta e risco**, com moderação. O autor não é responsável pelas consequências.
- Objetivo razoável: **100 convites por dia** (limite predefinido). Nos dias de grande atividade, 100 já cobrem muitas pessoas; nos dias calmos, a extensão recua para publicações mais antigas.
- Para ao primeiro aviso de restrição do Facebook.
- A extensão não tenta imitar um comportamento humano nem escapar a deteções: age na página apresentada, de forma visível, com um intervalo ajustável.

## Funcionamento

- Dois modos: **Página inteira** (percurso automático do feed) ou **Uma publicação**.
- Interface em **8 idiomas** (inglês, francês, espanhol, italiano, alemão, português, russo, árabe): bandeiras no topo da janela da extensão (por predefinição, o idioma do Chrome).
- Deteção automática, sem calibração, qualquer que seja a interface da Página.
- Cada lançamento volta a verificar as publicações sem memorizar nada: podem ter chegado novas reações. As pessoas já convidadas são ignoradas.
- Segurança: nenhum clique é enviado enquanto a janela não for reconhecida como uma verdadeira janela de reações; só são clicados os botões «Convidar» dessa janela. As reações dos comentários nunca são abertas, e as sondagens são processadas sem nunca tocar no voto.

## Utilização

### Página inteira

1. Abre a tua Página em facebook.com, a agir como Página. Fecha qualquer janela do Facebook aberta (mensagens, notificações, reações).
2. Clica no ícone da extensão, escolhe o limite de convites (100 por predefinição) e depois **Iniciar os convites na Página**.
3. A janela da extensão fecha-se. O percurso começa pela primeira publicação da Página e segue a ordem do feed. Para cada publicação, a extensão abre as suas estatísticas e depois a lista de reações. Seleciona «Todas», convida cada pessoa que possa ser convidada e volta ao feed.
4. Acompanha o avanço no painel no canto inferior direito do Facebook. Podes movê-lo e reduzi-lo. **Pausa**, **Parar** e **Ignorar esta publicação** estão sempre disponíveis.
5. Quando o limite é atingido, **Retomar (+N)** acrescenta a mesma quantidade e continua no mesmo ponto, sem recomeçar.

Mantém o separador do Facebook visível durante o percurso. Num separador em segundo plano, o Chrome abranda a página e o percurso avança muito mais devagar.

### Uma publicação

1. Abre a lista de reações da publicação, não a de um comentário. Clica nos emojis de reação por baixo da publicação ou, se a tua Página não os mostrar, abre as estatísticas da publicação e clica nos emojis.
2. Deixa essa janela aberta, clica no ícone da extensão e depois em **Iniciar os convites**.
3. A extensão seleciona «Todas» se necessário, percorre a lista até ao fim e convida cada pessoa que possa ser convidada. O máximo deste modo define-se nas **Definições avançadas** (0 = sem limite próprio da extensão).

### Definições avançadas

- **Intervalo entre dois cliques:** 2500 ms por predefinição, de 1000 a 30 000 ms.
- **Máximo do modo «Uma publicação».**
- **Controlo automatizado pelo Claude:** reservado a testes de desenvolvimento. Deixa esta caixa desmarcada.

### Se a extensão entrar em pausa

O painel explica sempre a causa e o que fazer. Os casos mais frequentes:

- **Está aberta outra janela do Facebook** (por exemplo o aviso de que a tua Página foi atualizada): fecha-a e clica em **Retomar**.
- **A janela das reações desapareceu ou mudou**: verifica se continua aberta e clica em **Retomar**.
- **Saíste da Página de partida**: volta à Página e clica em **Retomar**.
- **O Facebook parece estar a limitar os convites**: para e aguarda. Insistir pode prolongar a restrição.

## Instalação (modo de programador)

1. Transfere o zip da versão mais recente no separador **Releases** (coluna da direita) e descompacta-o.
2. Abre `chrome://extensions` e ativa o **Modo de programador**.
3. Clica em **Carregar expandida** e escolhe a pasta que contém `manifest.json`.
4. Abre a tua Página do Facebook (com o Facebook num destes 8 idiomas), clica no ícone da extensão e inicia.

Se tinhas uma versão anterior instalada, desativa-a primeiro para evitar duas instâncias.

## Privacidade

Nenhum dado é enviado pela Internet, e nenhuma publicação nem nome é memorizado. No Chrome ficam apenas definições locais (intervalo, limite, idioma escolhido) e o último relatório de diagnóstico, anónimo.

## Suporte e diagnóstico

Em caso de problema, abre a janela da extensão, clica em **«Copiar o diagnóstico da sessão»** (disponível mesmo sem erro) e cola o resultado numa *issue*. O relatório contém contadores, informações técnicas (versão do Chrome, idioma, tamanho da janela) e estruturas de página anonimizadas, sem nomes, perfis nem textos de publicações. Relê-o antes de o publicar.

## Limitações conhecidas

- Testada em condições reais no Facebook em **inglês**, **francês**, **espanhol**, **italiano**, **alemão**, **português**, **russo** e **árabe**, com um convite enviado e confirmado em cada idioma. Os outros idiomas do Facebook não são suportados (a deteção baseia-se em rótulos precisos). O Facebook altera frequentemente as suas páginas: uma atualização pode afetar a deteção (o diagnóstico ajuda a corrigir).
- Uma publicação de que o Facebook não fornece estatísticas e cujas reações não aparecem no feed não pode ser processada: é posta de parte e contada nas anomalias da secção «Detalhes».

## Histórico

[CHANGELOG.md](CHANGELOG.md) (em francês)

## Licença

[MIT](LICENSE) — © 2026 TQIDr Labs. O logótipo e o nome TQIDr Labs continuam a ser propriedade do seu autor.
