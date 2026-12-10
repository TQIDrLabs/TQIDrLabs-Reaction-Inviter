<p align="center"><img src="tqidrlabs-logo.png" width="96" alt="TQIDr Labs"></p>

# TQIDr Labs Reaction Inviter

[English](README.md) | [Français](README.fr.md) | [Español](README.es.md) | **Italiano** | [Deutsch](README.de.md) | [Português](README.pt.md) | [Русский](README.ru.md) | [العربية](README.ar.md)

Estensione di Chrome che, da una Pagina Facebook che gestisci, invita le persone che hanno reagito ai tuoi post a mettere «Mi piace» alla Pagina. Scorre i post, apre la finestra delle reazioni e fa clic su «Invita» per ogni persona non ancora invitata.

<p align="center">
  <img src="panneau-it.png" width="420" alt="Finestra dell'estensione" valign="top">
  <img src="popup-it.png" width="300" alt="Pannello di avanzamento mostrato in basso a destra su Facebook" valign="top">
</p>

> **Progetto indipendente.** Questa estensione non è affiliata, approvata né sponsorizzata da Meta o Facebook. «Facebook» è un marchio di Meta Platforms, Inc., citato qui solo per descrivere la funzione.

## Novità della versione 3: le due interfacce di Facebook

All'inizio di dicembre 2026 Facebook ha introdotto una nuova interfaccia per le Pagine. La barra che mostrava chi aveva reagito è scomparsa dal feed dei post. Le versioni 2.x non trovavano più l'elenco delle reazioni e il percorso restava bloccato.

**La versione 3 risolve questo blocco.** Per ogni post, l'estensione apre la pagina degli insight del post, dove l'elenco delle reazioni è ancora disponibile. Ci arriva dal contatore delle visualizzazioni del post o dal pulsante «Vedi insight e inserzioni», a seconda di ciò che mostra Facebook. Poi elabora l'elenco, torna al feed e passa al post successivo.

**Le Pagine che hanno ancora l'interfaccia precedente continuano a funzionare.** Seguono lo stesso percorso tramite gli insight. Per un post di cui Facebook non fornisce insight, come alcuni Reel condivisi, l'estensione apre le reazioni direttamente dal feed, come facevano le versioni precedenti.

L'estensione non ha bisogno di sapere quale interfaccia mostra la tua Pagina. Entrambi i casi sono stati provati in condizioni reali su più Pagine.

**Una visualizzazione più completa.**

- **Pannello di avanzamento su Facebook:**
  - la versione in uso è indicata nell'intestazione;
  - una barra mostra gli inviti inviati rispetto al massimo scelto;
  - il riquadro «Post» indica a che punto è il percorso (ad esempio 26 / 27, in corso) e quanti post hai saltato;
  - il riquadro «Reazioni» indica l'avanzamento del post in corso (reazioni analizzate sul totale annunciato da Facebook) e il totale della sessione;
  - il pulsante «Salta questo post» abbandona il post in corso e passa al successivo;
  - la sezione pieghevole «Dettagli» raccoglie i post senza reazioni, le anomalie (il loro numero compare anche sul titolo della sezione), i sondaggi saltati per sicurezza e l'elenco dei post saltati, con il loro link;
  - il pulsante «Rapporto» scarica una diagnostica anonima della sessione, conservata anche dopo aver ricaricato la pagina.
- **Finestra dell'estensione:**
  - 8 bandiere di lingua, su due righe;
  - spiegazioni riscritte per ogni modalità;
  - statistiche dettagliate in una sezione «Dettagli», chiusa per impostazione predefinita.

## Avvertenza importante

- Facebook può limitare o sospendere un account che invia molti inviti, e le sue condizioni d'uso regolano le automazioni. **Usi l'estensione a tuo rischio**, con moderazione. L'autore non è responsabile delle conseguenze.
- Obiettivo ragionevole: **100 inviti al giorno** (limite predefinito). Nei giorni di grande attività 100 coprono già molte persone; nei giorni tranquilli l'estensione risale verso i post più vecchi.
- Fermati al primo messaggio di restrizione di Facebook.
- L'estensione non cerca di imitare un comportamento umano né di sfuggire ai controlli: agisce sulla pagina visualizzata, in modo visibile, con un ritardo regolabile.

## Funzionamento

- Due modalità: **Tutta la Pagina** (percorso automatico del feed) o **Un post**.
- Interfaccia in **8 lingue** (inglese, francese, spagnolo, italiano, tedesco, portoghese, russo, arabo): bandiere in alto nella finestra dell'estensione (per impostazione predefinita, la lingua di Chrome).
- Rilevamento automatico, nessuna calibrazione, qualunque sia l'interfaccia della Pagina.
- Ogni avvio ricontrolla i post senza memorizzare nulla: potrebbero essere arrivate nuove reazioni. Le persone già invitate vengono ignorate.
- Sicurezza: nessun clic viene inviato finché la finestra non è riconosciuta come una vera finestra di reazioni; vengono premuti solo i pulsanti «Invita» di quella finestra. Le reazioni dei commenti non vengono mai aperte, e i sondaggi vengono elaborati senza mai toccare il voto.

## Utilizzo

### Tutta la Pagina

1. Apri la tua Pagina su facebook.com, agendo come Pagina. Chiudi qualsiasi finestra di Facebook aperta (messaggi, notifiche, reazioni).
2. Fai clic sull'icona dell'estensione, scegli il limite di inviti (100 per impostazione predefinita), poi **Avvia gli inviti sulla Pagina**.
3. La finestra dell'estensione si chiude. Il percorso inizia dal primo post della Pagina e segue l'ordine del feed. Per ogni post, l'estensione apre i suoi insight, poi l'elenco delle reazioni. Seleziona «Tutte», invita ogni persona invitabile, poi torna al feed.
4. Segui l'avanzamento nel pannello in basso a destra su Facebook. Puoi spostarlo e ridurlo. **Pausa**, **Interrompi** e **Salta questo post** sono sempre disponibili.
5. Quando il limite è raggiunto, **Riprendi (+N)** aggiunge la stessa quantità e continua dallo stesso punto, senza ricominciare.

Tieni visibile la scheda di Facebook durante il percorso. In una scheda in background, Chrome rallenta la pagina e il percorso avanza molto più lentamente.

### Un post

1. Apri l'elenco delle reazioni del post, non quello di un commento. Fai clic sulle emoji di reazione sotto il post oppure, se la tua Pagina non le mostra, apri gli insight del post e fai clic sulle sue emoji.
2. Lascia aperta quella finestra, fai clic sull'icona dell'estensione, poi su **Avvia gli inviti**.
3. L'estensione seleziona «Tutte» se necessario, scorre l'elenco fino in fondo e invita ogni persona invitabile. Il massimo di questa modalità si imposta in **Impostazioni avanzate** (0 = nessun limite proprio dell'estensione).

### Impostazioni avanzate

- **Ritardo tra due clic:** 2.500 ms per impostazione predefinita, da 1.000 a 30.000 ms.
- **Massimo della modalità «Un post».**
- **Controllo automatizzato da parte di Claude:** riservato ai test di sviluppo. Lascia questa casella non selezionata.

### Se l'estensione si mette in pausa

Il pannello spiega sempre la causa e cosa fare. I casi più frequenti:

- **È aperta un'altra finestra di Facebook** (ad esempio l'avviso che la tua Pagina è stata aggiornata): chiudila, poi fai clic su **Riprendi**.
- **La finestra delle reazioni è scomparsa o è cambiata**: verifica che sia ancora aperta, poi fai clic su **Riprendi**.
- **Hai lasciato la Pagina di partenza**: torna sulla Pagina, poi fai clic su **Riprendi**.
- **Facebook sembra limitare gli inviti**: fermati e attendi. Insistere può prolungare la restrizione.

## Installazione (modalità sviluppatore)

1. Scarica lo zip dell'ultima versione dalla scheda **Releases** (colonna di destra) e decomprimilo.
2. Apri `chrome://extensions` e attiva la **Modalità sviluppatore**.
3. Fai clic su **Carica estensione non pacchettizzata**, poi scegli la cartella che contiene `manifest.json`.
4. Apri la tua Pagina Facebook (con Facebook in una di queste 8 lingue), fai clic sull'icona dell'estensione e avvia.

Se avevi installato una versione precedente, disattivala prima per evitare due istanze.

## Privacy

Nessun dato viene inviato su Internet, e nessun post né nome viene memorizzato. In Chrome vengono conservate solo impostazioni locali (ritardo, limite, lingua scelta) e l'ultimo rapporto di diagnostica, anonimo.

## Supporto e diagnostica

In caso di problemi, apri la finestra dell'estensione, fai clic su **«Copia la diagnostica della sessione»** (disponibile anche senza errori) e incolla il risultato in una *issue*. Il rapporto contiene contatori, informazioni tecniche (versione di Chrome, lingua, dimensioni della finestra) e strutture di pagina anonimizzate, senza nomi, profili né testi dei post. Rileggilo prima di pubblicarlo.

## Limiti noti

- Provata in condizioni reali su Facebook in **inglese**, **francese**, **spagnolo**, **italiano**, **tedesco**, **portoghese**, **russo** e **arabo**, con un invito inviato e confermato in ogni lingua. Le altre lingue di Facebook non sono supportate (il rilevamento si basa su etichette precise). Facebook modifica spesso le sue pagine: un aggiornamento può compromettere il rilevamento (la diagnostica aiuta a correggerlo).
- Un post di cui Facebook non fornisce insight e le cui reazioni non compaiono nel feed non può essere elaborato: viene messo da parte e conteggiato tra le anomalie della sezione «Dettagli».

## Cronologia

[CHANGELOG.md](CHANGELOG.md) (in francese)

## Licenza

[MIT](LICENSE) — © 2026 TQIDr Labs. Il logo e il nome TQIDr Labs restano di proprietà del loro autore.
