/*
 * Invitations des réactions Facebook — V2.27.0 (interface FR/EN/ES, détection espagnole).
 * Actions strictement locales dans l'onglet explicitement activé.
 * Aucune requête réseau, aucun profil ouvert, aucun contournement des limites Meta.
 * Le mode "Page entière" dépend de la structure HTML visible de Facebook.
 */
(() => {
  'use strict';
  const GLOBAL_KEY = '__fbReactionInviterExtensionV2';
  if (window[GLOBAL_KEY]) return;
  window[GLOBAL_KEY] = true;
  // 3.0.9 — Preuve en direct : une publication « Booster » (sponsorisée) n'a
  // AUCUN lien correspondant à /posts/, story_fbid=, story.php ou
  // permalink.php n'importe où dans sa carte — seul un lien vers une PHOTO
  // (…/photo/?fbid=… ou photo.php?fbid=…) l'identifie, exactement le même
  // lien qu'extractPostKey() accepte déjà pour fabriquer sa clé stable. Sans
  // ce motif, postIndicators() n'atteignait jamais le score minimal (4) et la
  // publication n'était ni détectée comme « probable », ni découverte par les
  // ancres de collectPosts() — elle restait donc invisible au parcours.
  const POST_LINK_SELECTOR='a[href*="/posts/"],a[href*="story_fbid="],a[href*="story.php"],a[href*="permalink.php"],a[href*="fbid="],a[href*="/photo"]';

  const state = {
    phase: 'idle', mode: 'manual', attempts: 0, confirmed: 0, verifying: false, scrolls: 0,
    posts: 0, skipped: 0, pollsSkipped: 0, securitySkipped: 0, inaccessible: 0, visibleUnrecognized: 0, noReactionEvidence: 0, zeroReactions: 0, reactionsSeen: 0, reactionsAnnounced: 0, hiddenMs: 0, failures: 0, historyCount: 0, opens: 0, feedScrolls: 0, current: '',
    detail: 'Choisis un mode dans l’extension.', delay: 2500, limit: 0,
    cancel: false, paused: false, pauseReason: '', runId: 0,
    workerActive: false, pageKey: '', pageInitialized: false, bootstrapScrolls: 0,
    batchLimit: 0, limitReached: false,
    onPageDetour: false,   // 3.0.1 : parenthèse contrôlée (navigation /photo ou Statistiques)
    detourReturnHref: null,
    detourScrollY: null,   // 3.0.6 : position du fil à restaurer après le retour
    skipRequested: false, manualSkips: 0   // 3.0.8 : bouton « Suivant »
  };
  let clickedElements = new WeakSet();
  let seenPosts = new Set();
  let historyPosts = new Set();
  // Repère temporaire de la publication choisie pendant le calibrage.
  // Il n'est ni sauvegardé ni réutilisé au lancement suivant.
  let initialPageAnchor = null;
  let temporaryHandles = new WeakMap();
  let nextTemporaryHandle = 0;
  let pendingRunId = 0;
  let overlay, line, stats, pauseButton, stopButton, skipButton;
  // Langue de l'interface (FR/EN) : réglée depuis la popup, appliquée à l'affichage seulement.
  try { window.TQ_I18N?.load().then(() => { try { renderOverlay(); } catch { /* panneau pas encore créé */ } }); window.TQ_I18N?.onChange(() => { try { renderOverlay(); } catch { /* idem */ } }); } catch { /* sans effet */ }
  // Fenêtre ouverte par le clic de réaction, parfois sans l'onglet « Toutes ».
  let lastReactionDialog = null;
  // Une fenêtre confirmée reste reconnue durant le défilement, même si React
  // virtualise momentanément les lignes de personnes.
  const trustedReactionDialogs = new WeakSet();
  // 3.0 : la publication est désormais ouverte dans sa vue détaillée (Facebook
  // a retiré le bouton « Voir qui a réagi » du fil). Cette fenêtre, ouverte par
  // nous-mêmes et refermée par nous-mêmes, n'est jamais une fenêtre « étrangère ».
  const trustedPostDialogs = new WeakSet();
  // La publication n'est validée qu'après traitement ET fermeture de sa fenêtre.
  // En cas de pause/erreur, on conserve l'étape en cours pour « Reprendre ».
  let pendingPost = null;
  let failedPosts = new Set();
  let lastFailedReason = '';
  // Ces publications ne sont JAMAIS ajoutées à l'historique des publications terminées.
  // Un seul calibrage manuel par Page ; aucune image ni nom de personne stockés.
  let scanCalibration = null;
  let calibrationArmed = false;
  let calibrationListener = null;
  let pendingCalibrationStart = null;
  // Diagnostic de session seulement : aucune identité, photo, nom ni URL
  // de personne. Le repère de publication est haché localement.
  let diagnosisLog = [];
  const MAX_DIAGNOSES = 300;
  function anonymizePostKey(key) {
    let hash=2166136261;
    for (const c of String(key||'')) {
      hash^=c.charCodeAt(0);
      hash=Math.imul(hash,16777619);
    }
    return (hash>>>0).toString(16).padStart(8,'0');
  }
  function logDiagnosis(category, key, reason, evidence='', extra=null) {
    diagnosisLog.push({time:new Date().toISOString(),category,post_ref:anonymizePostKey(key),reason,evidence,...(extra?{detail:extra}:{})});
    if (diagnosisLog.length>MAX_DIAGNOSES) diagnosisLog.shift();
  }

  // 2.24.9.6 : instantané ANONYMISÉ d'une publication problématique, joint au diagnostic de session.
  // Aucun nom ni texte libre : seuls des mots d'interface connus et des nombres sont conservés, le reste devient « X ».
  const SNAP_WORDS = new Set(('mostrar personas que han reaccionado con todo me divierte gusta asombra encanta importa entristece enfada consulta quién ha reaccionado esto cerrar siguiendo invitar invitado(a) comentar compartir comentarios ver más veces compartido responder voir qui a ont réagi réagit à cette ce publication publications personne personnes autre autres et aime j’aime j\'aime adore j’adore solidaire haha wouah wow triste grr réaction réactions commentaire commentaires partage partages partager commenter envoyer fois vues vue toutes tous afficher masquer plus moins avec sur en pour par dans suivre inviter fermer menu actions options like love care angry sad laugh comment share comments shares people person other others and see who reacted this post all show more').split(/\s+/));
  const snapShape = v => {
    if (v==null) return null;
    const t=String(v).replace(/[\u200b-\u200f\u2060]/g,'').replace(/\s+/g,' ').trim();
    if (!t) return '';
    if (t.length>90) return `[texte ${t.length} car.]`;
    return t.split(' ').map(w=>{const c=w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
      return (!c || /^\d[\d\s.,]*[kKmM]?$/.test(c) || SNAP_WORDS.has(c.toLowerCase())) ? w : 'X';}).join(' ');
  };
  let snapshotsTaken = 0, lastClickInfo = null;
  function snapshotPost(post) {
    try {
      if (!post || !post.isConnected || snapshotsTaken>=4) return null;
      const pr=post.getBoundingClientRect(), lines=[];
      const attrsOf=el=>{
        const p=[];
        for (const a of ['role','aria-hidden','aria-expanded','tabindex']) if (el.hasAttribute(a)) p.push(`${a}="${el.getAttribute(a)}"`);
        for (const a of ['aria-label','alt','title']) if (el.hasAttribute(a)) p.push(`${a}="${snapShape(el.getAttribute(a))}"`);
        if (el.tagName==='A') p.push('lien');
        const r=el.getBoundingClientRect(); p.push(`@${Math.round(r.right-pr.right)},${Math.round(r.top-pr.top)},${Math.round(r.width)},${Math.round(r.height)}`);
        return p.join(' ');
      };
      const walk=(el,d)=>{
        if (lines.length>420) return;
        const r=el.getBoundingClientRect();
        if (r.bottom < pr.bottom-340 && d>0) return;           // seulement le bas de la publication
        const pad='  '.repeat(d), tag=el.tagName.toLowerCase();
        lines.push(`${pad}<${tag} ${attrsOf(el)}>`);
        if (['svg','video','canvas','img','input','path'].includes(tag)) return;
        let run=0,last='',skipped=0;
        for (const n of el.childNodes) {
          if (n.nodeType===3) { const t=snapShape(n.textContent); if (t) lines.push(`${pad}  "${t}"`); }
          else if (n.nodeType===1) {
            if (n.getAttribute('role')==='article') { lines.push(`${pad}  [commentaire omis]`); continue; }
            const sig=n.tagName+'|'+(n.getAttribute('role')||'')+'|'+n.childElementCount; run=sig===last?run+1:1; last=sig;
            if (run>3) { skipped++; continue; }
            if (skipped) { lines.push(`${pad}  [… ${skipped} similaire(s)]`); skipped=0; }
            walk(n,d+1);
          }
        }
        if (skipped) lines.push(`${pad}  [… ${skipped} similaire(s)]`);
      };
      walk(post,0); snapshotsTaken++;
      const cands=(()=>{try{return iconCandidates(post,false).slice(0,4).map(c=>({gap:Math.round(c.gap),y:Math.round(c.y-pr.top),score:Math.round(c.score),tag:c.icon.tagName.toLowerCase(),label:snapShape(reactionLabel(c.icon))}));}catch{return null;}})();
      return {post:{w:Math.round(pr.width),h:Math.round(pr.height),top:Math.round(pr.top),bottom_vs_viewport:Math.round(pr.bottom-innerHeight)},
        viewport:[innerWidth,innerHeight], scrollY:Math.round(scrollY), candidates:cands, last_click:lastClickInfo, structure:lines.join('\n')};
    } catch(e) { return {error:String(e&&e.message||e)}; }
  }

  // 2.24.9.6b : relevé du fil. Pour chaque publication visible à l'écran : retenue ou non par le parcours, et pourquoi.
  let feedScansLogged = 0;
  // 3.0.16 — Rapport d'un parcours qui défilait sans jamais reconnaître de
  // publication (aucun événement pour comprendre). Relevé anonyme du fil à
  // chaque défilement d'amorçage : cartes [aria-posinset] (marqueur des vraies
  // publications sur une Page), état de chargement, position — sans texte.
  function logBootstrapScan(attempt) {
    try {
      if (feedScansLogged>=14) return;
      feedScansLogged++;
      const cards=Array.from(document.querySelectorAll('[aria-posinset]'));
      const visible=cards.filter(c=>{const r=c.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.height>0;});
      logDiagnosis('bootstrap_scan','','aucune_publication_reconnue',`defilement_${attempt}`,{
        cartes_posinset:cards.length, cartes_visibles:visible.length,
        cartes_probables:cards.filter(c=>{try{return likelyPost(c);}catch{return false;}}).length,
        cartes_avec_lien:cards.filter(c=>{try{return !!extractPostKey(c);}catch{return false;}}).length,
        main_present:!!document.querySelector('[role="main"]'), document_pret:document.readyState,
        scrollY:Math.round(scrollY), hauteur_page:document.documentElement.scrollHeight,
        chemin_segments:location.pathname.split('/').filter(Boolean).length, onglet_publications:/\/posts\/?$/i.test(location.pathname)});
    } catch {}
  }
  function logFeedScan(posts) {
    try {
      if (feedScansLogged>=14) return;
      const top=Array.from(document.querySelectorAll('main [role="article"],[role="main"] [role="article"]')).filter(el=>!el.parentElement?.closest('[role="article"]'));
      const items=top.map(el=>{
        const r=el.getBoundingClientRect();
        if (r.bottom<=0 || r.top>=innerHeight || r.height<60) return null;
        const collected=posts.some(p=>p===el||p.contains(el)||el.contains(p));
        let seen=null,opener=null,likely=null;
        try { likely=likelyPost(el); opener=!!findReactionOpener(el); seen=seenPosts.has(postHandle(el)); } catch {}
        return {top:Math.round(r.top),h:Math.round(r.height),w:Math.round(r.width),articles_imbriques:el.querySelectorAll('[role="article"]').length,
          collecte:collected,exact:posts.includes(el),probable:likely,indicateurs:postIndicators(el),bouton_trouve:opener,deja_vu:seen};
      }).filter(Boolean);
      feedScansLogged++;
      logDiagnosis('feed_scan','', 'etat_du_fil','',{collectes:posts.length,articles_visibles:items});
    } catch {}
  }
  function safeDiagnosisReport() {
    try { return diagnosisReport(); }
    catch (error) {
      let version=null; try { version=chrome.runtime.getManifest().version; } catch {}
      return {schema:'reaction-inviter-diagnostics-v1',version,
        erreur_generation_rapport:String(error&&error.message||error).slice(0,200),
        summary:{phase:state?.phase,mode:state?.mode,detail:String(state?.detail||'').slice(0,200),publications_finies:state?.posts,fenetres_ouvertes:state?.opens,clics_envoyes:state?.attempts,invitations_confirmees:state?.confirmed},
        events:(()=>{try{return diagnosisLog.slice(-40);}catch{return [];}})()};
    }
  }
  function diagnosisReport() {
    return {schema:'reaction-inviter-diagnostics-v1',version:chrome.runtime.getManifest().version,
      summary:{phase:state.phase,mode:state.mode,detail:String(state.detail||'').slice(0,200),
        publications_finies:state.posts,sans_reaction:state.zeroReactions,anomalies:anomalyCount(),fenetres_ouvertes:state.opens,clics_envoyes:state.attempts,invitations_confirmees:state.confirmed,
        recontroles:state.skipped,defilements_liste:state.scrolls,defilements_fil:state.feedScrolls,non_ouvertes:state.failures,
        reactions_vues:state.reactionsSeen,passees_manuellement:state.manualSkips,listes_plus_courtes_que_le_total_facebook:shortfallPosts,arriere_plan_s:Math.round(state.hiddenMs/1000),
        delai_ms:state.delay,plafond:state.limit,
        navigateur:(navigator.userAgent.match(/(?:Chrome|Edg|OPR)\/[\d.]+/)||[''])[0],langue_navigateur:navigator.language,langue_page:document.documentElement.lang||null,
        fenetre:[innerWidth,innerHeight],zoom:devicePixelRatio},
      counters:{visible_unrecognized:state.visibleUnrecognized,no_reaction_evidence:state.noReactionEvidence,
        security_skipped:state.securitySkipped,polls_skipped:state.pollsSkipped,unopened:state.failures,inaccessible:state.inaccessible,zero_reactions:state.zeroReactions},
      events:diagnosisLog.slice(),
      ...(state.phase === 'idle' && previousReport ? {parcours_precedent: previousReport} : {})};
  }



  // 3.0.18 — Onglet en arrière-plan : Chrome bride les minuteries d'une page
  // masquée (une seule par seconde, puis une par MINUTE après 5 min), ce qui
  // figeait le parcours dès qu'on changeait d'onglet. Pendant que la page est
  // masquée, chaque attente est AUSSI confiée au service worker de
  // l'extension (non bridé) ; la première des deux réponses gagne.
  let tickPort = null, tickSeq = 0;
  const tickWaiters = new Map();
  function tickChannel() {
    if (tickPort) return tickPort;
    try {
      tickPort = chrome.runtime.connect({name:'tq-tick'});
      tickPort.onMessage.addListener(m => { const f = tickWaiters.get(m?.id); if (f) f(); });
      tickPort.onDisconnect.addListener(() => { tickPort = null; for (const f of [...tickWaiters.values()]) f(); });
    } catch { tickPort = null; }
    return tickPort;
  }
  const sleep = ms => new Promise(resolve => {
    let done = false, tid = 0;
    const finish = () => { if (done) return; done = true; if (tid) tickWaiters.delete(tid); resolve(); };
    setTimeout(finish, ms);
    if (document.hidden) {
      const port = tickChannel();
      if (port) {
        tid = ++tickSeq; tickWaiters.set(tid, finish);
        try { port.postMessage({id: tid, ms}); } catch { tickWaiters.delete(tid); }
      }
    }
  });
  // Journal anonyme des passages en arrière-plan pendant un parcours.
  let hiddenSince = 0, hiddenEvents = 0, lastHiddenChange = 0;
  document.addEventListener('visibilitychange', () => {
    lastHiddenChange = Date.now();
    const active = state.phase === 'running' || state.phase === 'paused';
    if (document.hidden) { hiddenSince = Date.now(); return; }
    if (!hiddenSince) return;
    const ms = Date.now() - hiddenSince; hiddenSince = 0;
    if (!active) return;
    state.hiddenMs += ms;
    if (hiddenEvents++ < 20) logDiagnosis('tab_hidden','', 'onglet_en_arriere_plan', 'parcours_poursuivi', {duree_s: Math.round(ms/1000), phase: state.phase});
  });
  // 3.0.29 — Facebook en arabe écrit « ٠Reactions », « ٤ أشخاص » : chiffres arabes orientaux ramenés à 0-9, marques bidi retirées.
  const clean = s => String(s || '').replace(/[\u200b-\u200f\u2060\u202a-\u202e\u2066-\u2069]/g, '').replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, d => String(d.charCodeAt(0) - 0x6f0)).replace(/\u066c/g, ',').replace(/\u066b/g, '.').replace(/\s+/g, ' ').trim();
  const btnText = el => clean(el?.innerText || el?.getAttribute?.('aria-label') || el?.textContent);
  const rect = el => el?.getBoundingClientRect?.();
  // 3.0.14 — « Anomalies » : ce qui mérite réellement un rapport (clics sans
  // confirmation visuelle, publications impossibles à ouvrir ou dont les
  // réactions sont restées inaccessibles). Une publication à 0 réaction n'en
  // fait PAS partie : elle est comptée à part (« Sans réaction »).
  // 3.0.15 — Publications passées manuellement (« Suivant ») : lien et début
  // du texte, affichés dans le volet Détails du panneau pour les retrouver.
  // Session seulement, jamais stocké ni inclus dans le rapport anonymisé.
  const skippedPosts = [];
  function postLink(post) {
    for (const a of Array.from(post.querySelectorAll('a[href]')).slice(0,90)) {
      try {
        const u = new URL(a.getAttribute('href') || '', location.origin);
        if (!/(?:^|\.)facebook\.com$/i.test(u.hostname)) continue;
        if (/\/(?:posts|permalink|videos|photos|reel)\/[a-z\d_-]{5,}/i.test(u.pathname) ||
            u.searchParams.get('story_fbid') || (/photo/i.test(u.pathname) && u.searchParams.get('fbid'))) {
          // Retirer les paramètres de suivi (__cft__, __tn__…) : lien plus court, même cible.
          for (const k of [...u.searchParams.keys()]) if (k.startsWith('__')) u.searchParams.delete(k);
          return u.href;
        }
      } catch { /* lien invalide */ }
    }
    return null;
  }
  let extVersion = ''; try { extVersion = chrome.runtime.getManifest().version; } catch { /* hors extension */ }
  function anomalyCount() {
    const unconfirmed = state.verifying ? 0 : Math.max(0, state.attempts - state.confirmed);
    return unconfirmed + (state.mode === 'page' ? state.failures + state.inaccessible : 0);
  }
  const own = () => ({ phase: state.phase, mode: state.mode, attempts: state.attempts,
    confirmed: state.confirmed, verifying: state.verifying, scrolls: state.scrolls, posts: state.posts,
    skipped: state.skipped, pollsSkipped: state.pollsSkipped, securitySkipped: state.securitySkipped, inaccessible: state.inaccessible, visibleUnrecognized: state.visibleUnrecognized, noReactionEvidence: state.noReactionEvidence, zeroReactions: state.zeroReactions, anomalies: anomalyCount(), diagnosticCount: diagnosisLog.length, failures: state.failures, historyCount: state.historyCount, opens: state.opens, feedScrolls: state.feedScrolls,
    reactionsSeen: state.reactionsSeen + (pendingPost ? listSeen : 0), manualSkips: state.manualSkips, hiddenSeconds: Math.round(state.hiddenMs/1000), shortfallPosts,
    current: state.current, detail: state.detail, limit: state.limit, batchLimit: state.batchLimit,
    canContinue: state.phase === 'done' && state.mode === 'page' && state.limitReached && state.batchLimit > 0,
    pageKey: state.pageKey, calibrated: Boolean(scanCalibration), calibrationArmed });

  function inViewport(el) {
    if (!el?.isConnected) return false;
    const r = rect(el);
    if (!r || r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false;
    const st = getComputedStyle(el);
    if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return false;
    let p = el.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      const style = getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(style.overflowY + ' ' + style.overflowX)) {
        const box = rect(p);
        if (r.top >= box.bottom - 2 || r.bottom <= box.top + 2 || r.left >= box.right - 2 || r.right <= box.left + 2) return false;
      }
      p = p.parentElement;
    }
    return true;
  }
  function isActionable(el) {
    return !!el && el.getAttribute('aria-disabled') !== 'true' && !el.disabled && !el.closest('[data-fb-reactions-tool]');
  }
  const invite = el => /^(inviter|invite|invitar|invita|einladen|convidar|пригласить|دعوة)$/i.test(btnText(el)) && isActionable(el);   // 3.0.28 — + IT/DE/PT/RU
  // Facebook affiche couramment « Invité(e) » avec parenthèses pour les
  // invitations déjà envoyées. Sans cette forme, une liste entièrement invitée
  // cesse d'être reconnue comme liste de réactions alors qu'elle est ouverte.
  const isReactionProfileStatus = value => /^(?:inviter|invite|invitar|invité(?:e|\(e\))?|déjà\s+invité(?:e|\(e\))?|invitad[oa](?:\(a\))?|ya\s+invitad[oa](?:\(a\))?|suivi(?:e|\(e\))?|suivre|following|followed|siguiendo|seguir|seguid[oa](?:\(a\))?|already invited|invited|invita|invitat[oa](?:\(a\))?|gi[àa]\s+invitat[oa](?:\(a\))?|segui|segui gi[àa]|einladen|eingeladen|bereits eingeladen|folgen|gefolgt|convidar|convidad[oa](?:\(a\))?|j[áa]\s+convidad[oa](?:\(a\))?|seguir|a seguir|пригласить|приглаш[её]н(?:\(а\)|а)?|приглашение отправлено|уже приглаш[её]н(?:\(а\)|а)?|подписаться|вы подписаны|utente invitato|مدعو|مدعوة|تمت الدعوة|أتابع|متابعة|تمت المتابعة)$/i.test(clean(value));   // 3.0.29 — vus en direct : « Utente invitato », « مدعو », « أتابع »
  const inviteButtons = root => root ? Array.from(root.querySelectorAll('button,[role="button"]')).filter(el => inViewport(el) && invite(el)) : [];

  function allTab(root) {
    if (!root) return null;
    const matches = Array.from(root.querySelectorAll('[role="tab"],button,[role="button"],[tabindex="0"],a,span,div'))
      .filter(el => inViewport(el) && /^(toutes|all|todo|todas|todos|tutte|tutti|alle|tudo|все|الكل)$/i.test(btnText(el)) &&
        !Array.from(el.children).some(child => /^(toutes|all|todo|todas|todos|tutte|tutti|alle|tudo|все|الكل)$/i.test(btnText(child))));
    for (const el of matches) {
      const actionable = el.closest('[role="tab"],button,[role="button"],[tabindex="0"],a');
      if (actionable && root.contains(actionable)) {
        // Un onglet Facebook peut être une ancre, mais ne doit jamais mener à un profil.
        if (actionable.closest('a[href]') && !actionable.getAttribute('role')?.includes('tab')) continue;
        return actionable;
      }
      if (el.parentElement && root.contains(el.parentElement)) return el.parentElement;
      return el;
    }
    return null;
  }
  function closeButton(root) {
    return root ? Array.from(root.querySelectorAll('button,[role="button"]')).find(el =>
      inViewport(el) && isActionable(el) && !el.closest('a[href]') &&
      /^(?:fermer|close|dismiss|quitter|cerrar|chiudi|schlie(?:ß|ss)en|fechar|закрыть|إغلاق)$/i.test(clean(el.getAttribute('aria-label') || el.getAttribute('title') || btnText(el)))) : null;
  }
  // Une ancienne modale peut rester dans le DOM pendant l'animation de
  // fermeture. inViewport() seul ne suffit pas à dire qu'elle est à l'écran.
  // On rejette les ancêtres cachés et les modales qui ne sont plus au premier
  // plan à leurs coordonnées. Aucun clic n'est effectué par cette vérification.
  function visibleModalShell(el) {
    if (!el || !el.isConnected || !inViewport(el)) return false;
    for (let parent=el; parent; parent=parent.parentElement) {
      if (parent.hidden || parent.inert || parent.getAttribute?.('aria-hidden')==='true') return false;
      const css=getComputedStyle(parent);
      if (css.display==='none' || css.visibility==='hidden' || Number(css.opacity)<0.02) return false;
    }
    const r=rect(el);
    if (!r) return false;
    const closer=closeButton(el);
    const cr=closer && rect(closer);
    const points = cr ? [[cr.left+cr.width/2,cr.top+cr.height/2]] : [
      [Math.max(1,Math.min(innerWidth-2,r.left+r.width/2)), Math.max(1,Math.min(innerHeight-2,r.top+r.height/2))],
      [Math.max(1,Math.min(innerWidth-2,r.left+r.width/2)), Math.max(1,Math.min(innerHeight-2,r.top+Math.min(r.height*.2,90)))]
    ];
    return points.some(([x,y])=>{
      if (x<0 || y<0 || x>=innerWidth || y>=innerHeight) return false;
      const top=document.elementFromPoint(x,y);
      return top && (top===el || el.contains(top));
    });
  }
  function visibleModals() {
    return Array.from(new Set(document.querySelectorAll('[role="dialog"],[aria-modal="true"]')))
      .filter(el => !el.closest('[data-fb-reactions-tool]') && visibleModalShell(el));
  }
  // Fenêtres à considérer comme potentiellement étrangères/inattendues : exclut
  // la vue détaillée de publication que nous avons nous-mêmes ouverte (3.0).
  function foreignModals() {
    // 3.0.1 : l'ouverture « média » comme l'ouverture « statistiques » sont
    // en réalité des NAVIGATIONS vers une autre page Facebook (/photo,
    // /insights…), pas des fenêtres par-dessus le fil. Pendant cette
    // parenthèse contrôlée par nous-mêmes, aucune fenêtre n'y est étrangère.
    if (state.onPageDetour) return [];
    return visibleModals().filter(el => !trustedPostDialogs.has(el));
  }
  // Plusieurs interfaces Facebook donnent au role=dialog la taille de TOUT
  // l'écran (fond gris compris) : ses icônes ne sont donc pas à root.top+130.
  // Le bouton Fermer, lui, est dans l'en-tête du panneau blanc.
  // Signature FORTE (vue sur la vraie fenêtre Facebook) : onglets role=tab dont l'aria-label
  // annonce « Afficher les N personnes qui ont réagi avec X ». Une fenêtre « Inviter des amis »
  // ou autre n'en a jamais.
  const REACTION_TAB_LABEL = /(?:afficher|voir|see|show|mostrar|ver)\s+(?:les\s+|all\s+|a\s+|las\s+)?\d[\d\s.,]*\s*(?:personnes?|people|person|personas?)\b.*(?:réagi|reacted|reaccionado|reaccion)|\d[\d\s.,]*\s*(?:persone|persona|personen|person|pessoas?|человек|чел\.)(?:\s|$|,).*(?:reagito|reagiert|reagiu|reagiram|отреагировал|реагировал|aggiunto (?:la|una) reazione|оставивш\S* реакци)|عرض\s*\d[\d\s.,]*\s*من\s+الأشخاص\s+الذين\s+تفاعلوا/i;   // 3.0.29 — libellés relevés en direct dans les 7 langues + arabe ; 3.0.38 — singulier IT « 1 persona », DE « 1 Person »
  function strongReactionTabs(root) {
    return Array.from(root.querySelectorAll('[role="tab"]')).filter(el => REACTION_TAB_LABEL.test(clean(el.getAttribute('aria-label') || '')));
  }
  function announcedReactionTotal(root) {
    const t = strongReactionTabs(root).find(el => /(?:avec|with|con|mit|com|с|reazione|реакцию|باستخدام)\s+["«“]?(?:toutes|all|todo|todas|todos|tutte|tutti|alle|tudo|все|الكل)["»”]?(?:\s+reagiert haben)?\s*$/i.test(clean(el.getAttribute('aria-label') || ''))) || strongReactionTabs(root)[0];
    const m = t && /(\d[\d\s.,]*)/.exec(clean(t.getAttribute('aria-label') || ''));
    if (!m) return null;
    const n = parseInt(m[1].replace(/\D/g, ''), 10);
    // 3.0.29 — En arabe, Facebook annonce « عرض ٠ من الأشخاص… » même quand la liste
    // contient des réactions : un total nul d'un onglet affiché n'est pas une donnée.
    return Number.isFinite(n) && n > 0 ? n : null;
  }
  function singleReactionPanel(root) {
    if (!root) return false;
    const closer = closeButton(root);
    if (!closer) return false;
    const tabs = Array.from(root.querySelectorAll('[role="tab"]')).filter(inViewport);
    if (tabs.length > 1 || allTab(root)) return false;
    // Onglet unique : ne prouve pas que ce sont des réactions.
    const cr = rect(closer);
    if (!cr) return false;
    const nearHeader = el => {
      const r = rect(el);
      return r && inViewport(el) && r.top >= cr.top - 90 && r.top <= cr.bottom + 90 &&
        r.left < cr.left + 25 && r.width < 170 && r.height < 62;
    };
    const topNumbers = Array.from(root.querySelectorAll('span,div,button,[role="button"]'))
      .filter(el => nearHeader(el) && bareNumber.test(clean(el.innerText || '')));
    const headerIcons = Array.from(root.querySelectorAll('img,svg,[role="img"],span[aria-label]'))
      .filter(el => {
        const r=rect(el);
        return nearHeader(el) && r.width>=10 && r.width<=45 && r.height>=10 && r.height<=45;
      });
    const profileStatus = Array.from(root.querySelectorAll('button,[role="button"]')).some(el => {
      const name=clean(el.innerText || el.getAttribute('aria-label'));
      return inViewport(el) && isReactionProfileStatus(name);
    });
    // Le statut Suivi(e) est un indice très fort d'une liste de personnes.
    // Sans lui, imposer un compteur ET un pictogramme à hauteur du Fermer.
    const clearHeader = (topNumbers.length>0 && headerIcons.some(el=>reactionNames.test(reactionLabel(el))));
    // 2.24.6 : un statut « Inviter » ou des avatars sous l'en-tête ne suffisent plus.
    // Il faut un onglet annonçant des réactions, ou un compteur ET une icône NOMMÉE.
    // 2.24.7 : catégorie unique SANS onglet. En-tête = uniquement un compteur et une icône,
    // aucun titre en texte (les fenêtres étrangères ont un titre), bouton Inviter + avatars en dessous.
    const band = el => { const r=rect(el); return r && inViewport(el) && r.top >= cr.top-40 && r.top <= cr.bottom+8 && r.left < cr.left-10; };
    const bandTexts = Array.from(root.querySelectorAll('span,div,a,h1,h2,h3,button,[role="button"]'))
      .filter(el => band(el) && el!==closer && !closer.contains(el) && !el.querySelector('span,div,a,h1,h2,h3,button,[role="button"]'))
      .map(el => clean(el.innerText||'')).filter(Boolean);
    const bandIcons = Array.from(root.querySelectorAll('img,svg,[role="img"]')).filter(el => {
      const r=rect(el); return band(el) && !closer.contains(el) && r.width>=10 && r.width<=45 && r.height>=10 && r.height<=45; });
    const untitledHeader = tabs.length===0 && bandTexts.length>0 && bandTexts.length<=2 &&
      bandTexts.every(t => bareNumber.test(t)) && bandIcons.length>0;
    return (profileStatus || (clearHeader && reactionProfileRows(root))) &&
      (strongReactionTabs(root).length>0 || clearHeader || (untitledHeader && profileStatus && reactionProfileRows(root)));
  }
  // Une fenêtre « Toutes » peut contenir uniquement des noms et des avatars,
  // sans AUCUN bouton Inviter / Invité(e) / Suivi(e). Elle doit rester traitable.
  // On utilise la signature POSITIVE de l'en-tête des réactions ET des lignes
  // de personnes, sans prendre un autre dialogue Facebook pour une liste.
  function reactionHeaderSignature(root, requireAll=true) {
    const close=closeButton(root), cr=close && rect(close);
    if (!cr || (requireAll && !allTab(root))) return false;
    const head = el => {
      const r=rect(el);
      return r && inViewport(el) && r.top >= cr.top - 72 && r.bottom <= cr.bottom + 94 &&
        r.left < cr.left - 16 && r.width <= 240 && r.height <= 74;
    };
    const headerTabs=Array.from(root.querySelectorAll('[role="tab"]')).filter(head);
    const all=allTab(root);
    if (requireAll && (!all || !head(all))) return false;
    const namedIcons=Array.from(root.querySelectorAll('img,svg,[role="img"],span[aria-label]'))
      .filter(el => {
        const r=rect(el);
        return head(el) && r.width>=10 && r.width<=45 && r.height>=10 && r.height<=45 &&
          reactionNames.test(reactionLabel(el));
      });
    const numberNodes=Array.from(root.querySelectorAll('span,div,button,[role="tab"]'))
      .filter(el => head(el) && /^\d+(?:[\s.,]\d+)*\s*[kKmM]?$/.test(clean(el.innerText||'')));
    const categoryTabs=headerTabs.filter(tab => tab !== all && !/^(toutes|all|todo|todas|todos|tutte|tutti|alle|tudo|все|الكل)$/i.test(btnText(tab)));
    const namedCategory=categoryTabs.some(tab => {
      const label=normalizedReactionLabel(btnText(tab));
      return /^(?:j'aime|j'adore|haha|wouah|grr+|triste|solidaire|like|love|angry|sad|wow|care|laugh)(?:\s+\d+[\d\s.,kKmM]*)?$/.test(label) ||
        Array.from(tab.querySelectorAll('img,svg,[role="img"]')).some(el=>reactionNames.test(reactionLabel(el)));
    });
    // La présence d'un vrai onglet de catégorie est le signal le plus fort.
    // Si Facebook utilise des div plutôt que role=tab, exiger simultanément
    // une icône NOMMÉE et un nombre dans l'en-tête.
    return (namedCategory && (namedIcons.length>0 || /\d/.test(categoryTabs.map(btnText).join(' ')))) ||
      (namedIcons.length>0 && numberNodes.length>0 && (requireAll || !all));
  }
  function reactionProfileRows(root) {
    const closer=closeButton(root), cr=closer && rect(closer);
    if (!cr) return false;
    // Chercher de petites photos de personnes SOUS l'en-tête (pas les emojis),
    // à gauche du bouton Fermer. Aucun lien de profil n'est activé.
    const avatars=Array.from(root.querySelectorAll('img,svg,[role="img"],picture'))
      .filter(el=>{
        const r=rect(el);
        return r && inViewport(el) && r.width>=27 && r.width<=90 && r.height>=27 && r.height<=90 &&
          r.top>cr.bottom+7 && r.left<cr.left-70;
      });
    // Deux lignes identifiables évitent de valider un panneau étranger.
    if (avatars.length>=2) return true;
    if (avatars.length===1) {
      const avatar=avatars[0];
      const area=avatar.closest('a,[role="listitem"],li') || avatar.parentElement?.parentElement;
      const name=clean(area?.innerText||'');
      return name.length>=3 && name.length<180 && /\p{L}/u.test(name);
    }
    return false;
  }
  // La présence d'une modale et d'un bouton Fermer ne prouve RIEN : badges,
  // photos et menus sont aussi des fenêtres Facebook.
  function isConfirmedReactionDialog(root) {
    if (!root || !inViewport(root) || !closeButton(root)) return false;
    if (singleReactionPanel(root)) {
      trustedReactionDialogs.add(root);
      return true;
    }
    const tab=allTab(root);
    const statuses=Array.from(root.querySelectorAll('button,[role="button"]'))
      .filter(inViewport).some(el=>isReactionProfileStatus(btnText(el)));
    if (tab && statuses) {
      const categoryEvidence=reactionHeaderSignature(root,true);
      const otherTabs=Array.from(root.querySelectorAll('[role="tab"],button,[role="button"]'))
        .filter(inViewport).filter(el=>el!==tab && (
          reactionNames.test(normalizedReactionLabel(btnText(el))) ||
          /^[\d\s,.kKmM]+$/.test(btnText(el)) && el.closest('[role="tab"]')));
      // 2.24.6 : un onglet numérique quelconque ou une icône « J'aime » décorative ne prouvent rien.
      if (strongReactionTabs(root).length>0 || categoryEvidence) {
        trustedReactionDialogs.add(root);
        return true;
      }
    }
    // Cas confirmé par l'utilisateur : fenêtres « Toutes » avec des noms et
    // avatars mais aucune commande de statut, même grisée.
    if (tab && reactionHeaderSignature(root,true) &&
        (reactionProfileRows(root) || trustedReactionDialogs.has(root))) {
      trustedReactionDialogs.add(root);
      return true;
    }
    // Au cours du défilement React peut virtualiser les photos des profils ;
    // conserver la fenêtre déjà vérifiée tant que son en-tête reste cohérent.
    if (trustedReactionDialogs.has(root) && reactionHeaderSignature(root,!!tab)) return true;
    return false;
  }
  function reactionDialog() {
    // Après un scroll Facebook peut virtualiser les lignes et enlever
    // temporairement les onglets / statuts. Un dialogue dont la signature a
    // déjà été VÉRIFIÉE garde son identité tant qu'il est réellement visible.
    // Il faut le retrouver pour le fermer, même si aucun bouton Inviter ne reste.
    if (lastReactionDialog && visibleModalShell(lastReactionDialog) &&
        trustedReactionDialogs.has(lastReactionDialog) && closeButton(lastReactionDialog) &&
        !foreignModalHint.test((lastReactionDialog.innerText||'').slice(0,1500))) {
      return lastReactionDialog;
    }
    // Ne pas effacer prématurément un panneau confirmé encore visible. Une
    // modale totalement remplacée sera réévaluée avec les signatures normales.
    const prior=lastReactionDialog;
    const dialogs = visibleModals().filter(isConfirmedReactionDialog);
    const leaves=dialogs.filter(el=>!dialogs.some(other=>other!==el && el.contains(other)));
    if (leaves.length === 1) { lastReactionDialog=leaves[0]; return lastReactionDialog; }
    if (!prior || !visibleModalShell(prior)) lastReactionDialog=null;
    return null;
  }
  function newlyOpenedReactionDialog(previousModals) {
    const dialogs = visibleModals().filter(el => !previousModals.has(el));
    // REFUS de toute modale non positivement identifiee comme liste de reactions.
    if (dialogs.length !== 1 || !isConfirmedReactionDialog(dialogs[0])) return null;
    lastReactionDialog=dialogs[0];
    return lastReactionDialog;
  }
  function findScrollable(root) {
    if (!root) return null;
    return [root,...root.querySelectorAll('*')].filter(el => {
      if (!inViewport(el) || el.clientHeight < 70 || el.scrollHeight - el.clientHeight < 20) return false;
      return /auto|scroll/.test(getComputedStyle(el).overflowY);
    }).map(el => ({el, score: (inviteButtons(el).length ? 10000 : 0) +
      Math.min(el.scrollHeight - el.clientHeight,10000) + (rect(el).width < 850 ? 1000 : 0)}))
      .sort((a,b) => b.score - a.score)[0]?.el || null;
  }
  const restriction = str => /(?:trop d['’]invitations|limite d['’]invitations|réessayez plus tard|vous avez atteint (?:la|votre) limite|too many invites|too many invitations|try again later|temporarily blocked|action (?:bloquée|blocked)|vous ne pouvez pas (?:envoyer|inviter)|demasiadas invitaciones|l[ií]mite de invitaciones|int[eé]ntalo de nuevo m[aá]s tarde|bloquead[oa] temporalmente|acci[oó]n bloqueada|no puedes (?:enviar|invitar)|has alcanzado (?:el|tu) l[ií]mite|troppi inviti|limite (?:di|degli) inviti|riprova pi[uù] tardi|bloccat[oa] temporaneamente|azione bloccata|zu viele einladungen|einladungslimit|versuche es sp[äa]ter|vor[üu]bergehend gesperrt|aktion blockiert|demasiados convites|limite de convites|tente novamente mais tarde|tenta novamente mais tarde|bloquead[oa] temporariamente|a[çc][ãa]o bloqueada|слишком много приглашений|лимит приглашений|попробуйте позже|временно заблокирован|действие заблокировано|دعوات كثيرة|حد الدعوات|حاول مرة أخرى لاحق|محظور مؤقت|تم حظر)/i.test(clean(str));
  function blockedByFacebook(root) {
    if (restriction((root?.innerText || '').slice(0, 25000))) return true;
    return Array.from(document.querySelectorAll('[role="alert"],[aria-live="assertive"],[role="alertdialog"]'))
      .filter(inViewport).some(el => restriction((el.innerText || '').slice(0, 4000)));
  }

  function installOverlay() {
    if (overlay?.isConnected) return;
    overlay = document.createElement('div');
    overlay.setAttribute('data-fb-reactions-tool', '');
    overlay.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;pointer-events:auto;';
    const shadow = overlay.attachShadow({mode:'open'});
    shadow.innerHTML = `<style>
      /* Composant isolé par Shadow DOM : aucune règle ne cible Facebook.
         Jetons communs avec popup.css (système TQIDr Labs). */
      :host{--tq-font:"Segoe UI Variable Text","Segoe UI Variable","Segoe UI",system-ui,-apple-system,sans-serif;
        --tq-deep:#102a33;--tq-deep-2:#174246;--tq-teal:#075954;--tq-green:#245e57;
        --tq-accent:#18a999;--tq-accent-light:#92dfd2;--tq-ink-light:#eef8f4;--tq-muted-light:#c9dfdb;
        --tq-line-light:rgba(146,223,210,.22);--tq-warn:#f1bc73;--tq-warn-ink:#ffe2b9;
        font-family:var(--tq-font)}
      *{box-sizing:border-box}
      section{width:360px;max-width:calc(100vw - 24px);max-height:calc(100vh - 28px);overflow:auto;
        color:var(--tq-ink-light);border:1px solid #41676a;border-radius:14px;
        background:linear-gradient(155deg,var(--tq-deep) 0%,#14343a 72%,#16433d 100%);
        box-shadow:0 14px 35px rgba(0,0,0,.28);font:12px/1.45 var(--tq-font);
        scrollbar-width:thin;scrollbar-color:#537c7b transparent}
      .top{display:flex;align-items:center;gap:10px;padding:10px 11px 9px 12px;cursor:grab;
        touch-action:none;user-select:none;border-radius:13px 13px 0 0;
        background:linear-gradient(118deg,var(--tq-deep) 0%,var(--tq-deep-2) 65%,var(--tq-teal) 100%);
        border-bottom:3px solid var(--tq-accent)}
      .top.dragging{cursor:grabbing}
      .logo{flex:0 0 30px;width:30px;height:30px;object-fit:cover;border-radius:8px;
        border:1px solid rgba(140,213,205,.28);background:#050909}
      .titles{min-width:0;flex:1}
      .brand{margin:0 0 1px;font-size:10px;font-weight:800;letter-spacing:.11em;text-transform:uppercase;color:var(--tq-accent-light)}
      h2{margin:0;font-size:14px;color:#f7fffd;font-weight:750;line-height:1.2}
      .modeLine{margin:1px 0 0;color:#bcd9d3;font-size:11px;font-weight:500}
      .miniCount{margin:2px 0 0;font-size:11px;color:var(--tq-muted-light);display:none}
      section.collapsed .miniCount{display:block}
      .phase{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;padding:4px 9px;
        color:#c8f4e8;background:#24514d;border:1px solid #447e74;border-radius:999px;
        font-size:11px;font-weight:750}
      .phase::before{content:"";width:7px;height:7px;background:var(--tq-accent-light);border-radius:50%}
      section[data-phase="running"] .phase::before{animation:tqPulse 1.4s ease-in-out infinite}
      @keyframes tqPulse{50%{opacity:.35;transform:scale(.75)}}
      section[data-phase="paused"] .phase,section[data-phase="error"] .phase,
      section[data-phase="stopped"] .phase,section[data-phase="calibrating"] .phase{
        background:#493e39;color:var(--tq-warn-ink);border-color:#826b53}
      section[data-phase="paused"] .phase::before,section[data-phase="error"] .phase::before,
      section[data-phase="stopped"] .phase::before,section[data-phase="calibrating"] .phase::before{background:var(--tq-warn)}
      .fold{flex:0 0 28px;width:28px;min-width:28px;height:28px;min-height:28px;padding:0;flex:none;
        font-size:16px;line-height:1;border-radius:8px;background:rgba(5,30,34,.35);border-color:#58837e}
      .body{padding:12px 14px 13px}
      #line{margin:0 0 8px;color:#dcebe8;font-size:12px;line-height:1.5;overflow-wrap:anywhere}
      .tech{margin:0 0 10px;color:#a9c5c0;font-size:10.5px;line-height:1.45;overflow-wrap:anywhere}
      .invBox{margin:0 0 8px;padding:8px 10px;border:1px solid #41666a;border-radius:9px;background:rgba(5,30,34,.22)}
      .invRow{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:6px}
      .invLabel{color:var(--tq-muted-light);font-size:11.5px}
      .invValue{color:#f6fffc;font-size:20px;font-weight:800;font-variant-numeric:tabular-nums}
      .bar[hidden]{display:none}
      .duo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:0 0 10px}
      .duo[hidden]{display:none}
      .card{min-width:0;padding:6px 8px;border:1px solid #41666a;border-radius:9px;background:rgba(5,30,34,.22);font-size:11px;color:#dcebe8}
      .cardTitle{margin:0 0 2px;font-weight:800;color:#f6fffc;font-size:11.5px}
      .anomaly{display:flex;align-items:center;gap:6px}
      .detailsHint{margin-left:6px;color:#ffcf9a;font-weight:700}
      .sessionBox details[open] summary{margin-bottom:4px}
      .card .sumRow span,.card .sumRow b{white-space:nowrap}
      .card .sumRow span{overflow:hidden;text-overflow:ellipsis}
      .miniBar{height:4px;margin-top:5px;border-radius:999px;background:rgba(5,30,34,.45);border:1px solid #41666a;overflow:hidden}
      .miniBar span{display:block;height:100%;width:0;background:var(--tq-accent-light);transition:width .3s}
      .subRow{text-align:right;color:var(--tq-muted-light);font-size:10.5px;line-height:1.3;min-height:1.3em;white-space:nowrap}
      .sumRow.warn b{color:#ffcf9a}
      .metric{min-width:0;min-height:60px;border:1px solid #41666a;border-radius:9px;
        background:rgba(5,30,34,.22);padding:8px 8px}
      .metric.warn{border-color:#826b53;background:rgba(101,72,36,.2)}
      .metricRow{display:flex;align-items:center;justify-content:space-between;gap:6px}
      button.report{flex:0 0 auto;min-height:0;padding:3px 7px;font-size:10.5px;border-radius:7px;background:#2d4a52;border-color:#4f7a81}
      .value{display:block;color:#f6fffc;font-size:20px;font-weight:800;line-height:1.2;
        font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
      .of{font-size:12px;font-weight:650;color:var(--tq-muted-light)}
      .metric-label{display:block;color:var(--tq-muted-light);font-size:11px;line-height:1.2;margin-top:3px}
      .progress{margin:0 0 10px}
      .progressRow{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:var(--tq-muted-light);margin-bottom:4px}
      .bar{height:6px;border-radius:999px;background:rgba(5,30,34,.45);border:1px solid #41666a;overflow:hidden}
      .bar span{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--tq-green),var(--tq-accent));transition:width .3s ease}
      .controlsSkip{display:flex;gap:8px;margin-bottom:8px}
      .controls{display:flex;gap:8px;margin-bottom:0}
      button{min-width:0;flex:1;cursor:pointer;padding:9px 9px;min-height:38px;
        border:1px solid #58837e;border-radius:9px;background:var(--tq-green);
        font:700 12px/1.25 var(--tq-font);color:#fff;overflow-wrap:anywhere}
      .controlsSkip button{background:#2d4a52;border-color:#4f7a81}
      .controls button:last-child{color:#ffd9dc;background:#3c2a30;border-color:#79565d}
      button:disabled{opacity:.48;cursor:not-allowed}
      button:hover:not(:disabled){filter:brightness(1.15)}
      button:focus-visible{outline:3px solid var(--tq-accent-light);outline-offset:2px}
      small{display:block;margin:10px 0 0;padding-top:9px;border-top:1px solid rgba(158,219,208,.15);
        color:#c5d8d5;font-size:11px;line-height:1.55;overflow-wrap:anywhere}
      .dailyAdvice{font-size:11px;line-height:1.5;color:#f8deb9;border:1px solid #8c714e;
        background:rgba(101,72,36,.2);padding:10px;border-radius:9px;margin:0 0 10px}
      section.collapsed .extra{display:none}
      .sessionBox{display:block;margin-top:10px;padding:8px 10px;border:1px solid #41666a;border-radius:9px;background:rgba(5,30,34,.22);font-size:11.5px;color:#dcebe8}
      .sessionBox[hidden]{display:none}
      .sumRow{display:flex;justify-content:space-between;gap:10px;line-height:1.7}
      .sumRow span{color:var(--tq-muted-light)}
      .sumRow b{font-variant-numeric:tabular-nums;color:#f6fffc;text-align:right}
      .sessionBox details{margin:0}
      .sessionBox summary{cursor:pointer;color:var(--tq-accent-light);font-weight:700;line-height:1.8}
      .skipTitle{margin:6px 0 2px;color:var(--tq-muted-light)}
      #skipList{margin:0;padding-left:18px;max-height:120px;overflow:auto}
      #skipList li{line-height:1.5;overflow-wrap:anywhere}
      #skipList a{color:var(--tq-accent-light)}
      section.collapsed .body{padding-top:10px}
      [hidden]{display:none!important}
      @media(prefers-reduced-motion:reduce){button,.bar span{transition:none}
        section[data-phase="running"] .phase::before{animation:none}}
    </style><section data-phase="idle" aria-label="Suivi des invitations Facebook">
      <div class="top" id="grip" title="Glisse pour déplacer le panneau">
        <img class="logo" id="logo" alt="" width="30" height="30" src="data:image/png;base64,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">
        <div class="titles"><p class="brand">TQIDr Labs</p>
          <h2>Invitations réactions</h2><p class="modeLine"><span id="mode"></span><span id="ver"></span></p>
          <p class="miniCount" id="miniCount"></p></div>
        <span class="phase" id="phase">Prêt</span>
        <button class="fold" id="fold" type="button" aria-expanded="true" aria-label="Réduire le panneau" title="Réduire / agrandir">–</button>
      </div>
      <div class="body">
        <div class="extra">
          <p id="line" aria-live="polite"></p>
          <p class="tech" id="tech" hidden></p>
          <div class="invBox" title="Invitations envoyées dont le bouton est bien passé à « Invité(e) » à l’écran.">
            <div class="invRow"><span class="invLabel">Invitations envoyées</span><span><b class="invValue" id="mConfirmed">0</b><span class="of" id="invMax"></span></span></div>
            <div class="bar" id="bar" role="progressbar" aria-label="Invitations envoyées par rapport au maximum fixé" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="barFill"></span></div>
          </div>
          <div class="duo" id="duo" hidden>
            <div class="card"><p class="cardTitle">Publications</p>
              <div class="sumRow"><span>Passées manuellement</span><b id="sSkips">0</b></div>
              <div class="sumRow"><span>Total session</span><b id="sPosts">0</b></div>
              <div class="subRow" id="sPostsSub">&nbsp;</div>
            </div>
            <div class="card"><p class="cardTitle">Réactions</p>
              <div class="sumRow" title="Réactions analysées / nombre de réactions de la publication. Le nombre affiché par Facebook sert de repère pendant l’analyse ; à la fin, seules les réactions réellement analysées sont retenues."><span id="sCurrentLabel">En cours</span><b id="sCurrent">—</b></div>
              <div class="sumRow" title="Réactions analysées depuis le début de la session / total attendu (publications terminées + publication en cours)."><span>Total session</span><b id="sReactions">0</b></div>
              <div class="subRow"><div class="miniBar" id="curBar" hidden><span id="curBarFill"></span></div></div>
            </div>
          </div>
          <p id="dailyAdvice" class="dailyAdvice" hidden><strong>Conseil de prudence :</strong> limite de préférence les invitations à <strong>100 par jour</strong> pour réduire le risque de restriction temporaire par Facebook. Ce seuil n'est pas officiellement garanti. <strong>Tu peux choisir de poursuivre</strong> avec « Reprendre » : une confirmation sera demandée avant prolongation.</p>
        </div>
        <div class="controlsSkip"><button id="skip" type="button" title="Abandonne la publication en cours (sans la terminer) et passe à la suivante.">Passer cette publication</button></div>
        <div class="controls"><button id="pause" type="button">Pause</button>
        <button id="stop" type="button">Arrêter</button></div>
        <div class="extra sessionBox" id="stats">
          <details id="more"><summary>Détails<span class="detailsHint" id="detailsHint"></span></summary>
          <div class="sumRow" id="dZeroRow" title="Publications vérifiées qui n’ont aucune réaction (0 J’aime) : il n’y a personne à inviter. Ce n’est pas une anomalie."><span>Publications sans réaction (0 J’aime)</span><b id="dZero">0</b></div>
          <div class="sumRow" id="mReviewBox" title="Anomalies techniques : clics sans confirmation visuelle, publications impossibles à ouvrir ou dont les réactions sont restées inaccessibles. Le bouton Rapport télécharge le diagnostic (anonymisé) à envoyer."><span>Anomalies</span><span class="anomaly"><button class="report" id="report" type="button" title="Télécharger le rapport de diagnostic de la session (anonymisé)">Rapport</button><b id="mReview">0</b></span></div>
          <div class="sumRow" id="dSecurityRow"><span>Ignorées par sécurité (sondages)</span><b id="dSecurity">0</b></div>
          <div id="skipListWrap" hidden><p class="skipTitle">Publications passées manuellement :</p><ol id="skipList"></ol></div>
          </details>
        </div>
      </div></section>`;
    line = shadow.getElementById('line'); stats = shadow.getElementById('stats');
    pauseButton = shadow.getElementById('pause'); stopButton = shadow.getElementById('stop');
    skipButton = shadow.getElementById('skip');
    // Le logo est embarqué (aucune ressource web exposée) ; s'il est bloqué, on le masque.
    shadow.getElementById('logo').addEventListener('error', event => { event.target.hidden = true; });
    // 3.0.8 — Bouton « Suivant » demandé explicitement : abandonne la
    // publication EN COURS (sans la terminer) et passe à la suivante, pour
    // tester le passage de publication en publication ou sauter
    // volontairement une publication déjà recontrôlée récemment. N'arrête
    // ni ne met en pause le parcours : un seul drapeau est levé, consommé
    // au prochain point de contrôle (voir checkPause / abandonCurrentPostForSkip).
    skipButton.addEventListener('click', () => {
      if (state.mode !== 'page' || (state.phase !== 'running' && state.phase !== 'paused')) return;
      state.skipRequested = true;
      if (state.phase === 'paused') resume();
      else renderOverlay();
    });
    pauseButton.addEventListener('click', () => {
      if (state.phase === 'done' && state.limitReached) {
        const nextLimit = state.limit + state.batchLimit;
        if (nextLimit <= 100 || window.confirm(window.TQ_I18N.tr(`Conseil de prudence : nous recommandons de limiter les invitations à 100 par jour pour réduire le risque de restriction temporaire par Facebook. Ce seuil est indicatif, non officiellement garanti.\n\nCette reprise porterait le plafond cumulé à ${nextLimit.toLocaleString('fr-FR')} invitations. Tu restes libre de poursuivre. Souhaites-tu continuer sans remonter la Page ?`))) continueAfterLimit();
      } else if (state.phase === 'paused') resume();
      else pause();
    });
    stopButton.addEventListener('click', stop);
    shadow.getElementById('report').addEventListener('click', downloadReport);
    // Affichage uniquement : réduire / agrandir et déplacer le panneau.
    const panelRoot = shadow.querySelector('section'), foldButton = shadow.getElementById('fold');
    foldButton.addEventListener('click', () => {
      const collapsed = panelRoot.classList.toggle('collapsed');
      foldButton.textContent = collapsed ? '+' : '–';
      foldButton.setAttribute('aria-expanded', String(!collapsed));
      foldButton.setAttribute('aria-label', collapsed ? 'Agrandir le panneau' : 'Réduire le panneau');
      try { window.TQ_I18N?.translateTree(shadow); } catch { /* traduction facultative */ }
    });
    const grip = shadow.getElementById('grip');
    let drag = null;
    grip.addEventListener('pointerdown', event => {
      if (event.button !== 0 || event.target.closest('button')) return;
      const box = overlay.getBoundingClientRect();
      drag = {dx: event.clientX - box.left, dy: event.clientY - box.top, w: box.width};
      grip.setPointerCapture(event.pointerId); grip.classList.add('dragging');
    });
    grip.addEventListener('pointermove', event => {
      if (!drag) return;
      const x = Math.max(0, Math.min(innerWidth - drag.w, event.clientX - drag.dx));
      const y = Math.max(0, Math.min(innerHeight - 48, event.clientY - drag.dy));
      Object.assign(overlay.style, {left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto'});
    });
    const endDrag = event => {
      if (!drag) return;
      drag = null; grip.classList.remove('dragging');
      try { grip.releasePointerCapture(event.pointerId); } catch { /* déjà relâché */ }
    };
    grip.addEventListener('pointerup', endDrag); grip.addEventListener('pointercancel', endDrag);
    document.documentElement.appendChild(overlay);
    renderOverlay();
  }
  // 3.0.14 — Téléchargement direct du rapport depuis le panneau (même
  // contenu anonymisé que « Copier le diagnostic » de la popup), copié aussi
  // dans le presse-papiers quand le navigateur le permet.
  function downloadReport() {
    const button = overlay?.shadowRoot?.getElementById('report');
    let text = '';
    try { text = JSON.stringify(safeDiagnosisReport(), null, 2); } catch (error) { text = String(error?.message || error); }
    try {
      const url = URL.createObjectURL(new Blob([text], {type: 'application/json'}));
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
      a.href = url; a.download = `tqidr-diagnostic-${stamp}.json`;
      (overlay.shadowRoot || document.body).appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch { /* le presse-papiers sert de repli */ }
    try { navigator.clipboard?.writeText(text).catch(() => {}); } catch { /* facultatif */ }
    if (button) { button.textContent = 'Téléchargé ✓'; setTimeout(() => { button.textContent = 'Rapport'; }, 2500); }
  }
  function renderOverlay() {
    if (!overlay?.isConnected) return;
    const panel = overlay.shadowRoot, $ = id => panel.getElementById(id);
    line.textContent = state.detail;
    const tech = state.phase === 'paused' && state.pauseReason ? state.pauseReason : '';
    $('tech').textContent = tech ? `Détail technique : ${tech}` : '';
    $('tech').hidden = !tech;
    $('mode').textContent = calibrationArmed ? 'Mode calibrage' : (state.mode === 'page' ? 'Mode Page entière' : 'Mode manuel');
    $('ver').textContent = extVersion ? ` · v${extVersion}` : '';
    const c = state.confirmed;
    // Valeurs d'affichage uniquement ; l'état de l'automatisation est inchangé.
    const review = anomalyCount();
    const phaseLabels = {idle:'Prêt',calibrating:'Calibrage',running:'En cours',paused:'En pause',done:'Terminé',stopped:'Arrêté',error:'Erreur'};
    panel.querySelector('section').dataset.phase = state.phase;
    $('phase').textContent = phaseLabels[state.phase] || 'Prêt';
    const fr = n => Number(n || 0).toLocaleString('fr-FR');
    // 3.0.17 — Une seule mention « Invitations envoyées » : le nombre
    // confirmé à l'écran, avec la jauge vers le maximum fixé s'il y en a un.
    $('mConfirmed').textContent = fr(c);
    const hasLimit = state.limit > 0;
    $('invMax').textContent = hasLimit ? ` / ${fr(state.limit)} max` : '';
    $('bar').hidden = !hasLimit;
    if (hasLimit) {
      const percent = Math.max(0, Math.min(100, Math.round(state.attempts / state.limit * 100)));
      $('barFill').style.width = percent + '%';
      $('bar').setAttribute('aria-valuenow', String(percent));
    }
    $('miniCount').textContent = `${fr(c)} invitation${c === 1 ? '' : 's'} envoyée${c === 1 ? '' : 's'}`;
    $('mReview').textContent = fr(review);
    // 3.0.20 — Volet Détails replié : les anomalies restent signalées sur son titre.
    $('detailsHint').textContent = review > 0 ? `· ${fr(review)} anomalie${review === 1 ? '' : 's'}` : '';
    $('mReviewBox').classList.toggle('warn', review > 0);
    const page = state.mode === 'page';
    $('duo').hidden = !page;
    $('dZeroRow').hidden = !page; $('dSecurityRow').hidden = !page;
    if (page) {
      const concluded = state.posts + state.inaccessible + state.failures + state.manualSkips + state.pollsSkipped;
      const inProgress = !!pendingPost && (state.phase === 'running' || state.phase === 'paused');
      $('sPosts').textContent = inProgress ? `${fr(concluded)} / ${fr(concluded + 1)}` : `${fr(concluded)} / ${fr(concluded)}`;
      $('sPostsSub').textContent = inProgress ? 'en cours' : '\u00a0';
      $('sSkips').textContent = fr(state.manualSkips);
      // 3.0.18 — Uniquement les réactions constatées par l'extension.
      const curSeen = inProgress ? Math.max(listSeen, pendingPost?.reactionsSeen || 0) : 0;
      // 3.0.19 — Progression : analysées / total de la publication. Le total
      // affiché par Facebook (fenêtre ou page Statistiques) sert de repère
      // pendant l'analyse ; il n'est jamais inférieur au nombre analysé, et à
      // la fin seule la valeur analysée est retenue (cumul de session).
      const announced = inProgress ? (listAnnounced ?? pendingPost?.statsReactionTotal ?? null) : null;
      const curTotal = announced != null ? Math.max(announced, curSeen) : null;
      $('sCurrent').textContent = !inProgress ? '—' : curTotal != null ? `${fr(curSeen)} / ${fr(curTotal)}` : fr(curSeen);
      const sessionSeen = state.reactionsSeen + curSeen;
      const sessionTotal = state.reactionsSeen + (curTotal ?? curSeen);
      $('curBar').hidden = !(inProgress && curTotal);
      if (inProgress && curTotal) $('curBarFill').style.width = Math.min(100, Math.round(curSeen / curTotal * 100)) + '%';
      // « En cours » est aussi le nom d'une phase (« Running ») : libellé posé ici selon la langue.
      $('sCurrentLabel').textContent = ({en:'Current post',es:'En curso',it:'In corso',de:'Aktuell',pt:'Em curso',ru:'Текущая',ar:'الحالية'})[window.TQ_I18N?.lang] || 'En cours';
      $('sReactions').textContent = `${fr(sessionSeen)} / ${fr(sessionTotal)}`;
      $('dZero').textContent = fr(state.zeroReactions);
      $('dSecurity').textContent = fr(state.securitySkipped);
      const list = $('skipList');
      $('skipListWrap').hidden = skippedPosts.length === 0;
      if (list.childElementCount !== skippedPosts.length) {
        list.replaceChildren(...skippedPosts.map(item => {
          const li = document.createElement('li');
          const text = item.snippet ? `${item.label} — ${item.snippet}…` : item.label;
          if (item.link) {
            const a = document.createElement('a');
            a.href = item.link; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = text;
            li.appendChild(a);
          } else li.textContent = `${text} (lien introuvable)`;
          return li;
        }));
      }
    }
    const active = state.phase === 'running' || state.phase === 'paused';
    const canContinue = state.phase === 'done' && state.mode === 'page' && state.limitReached && state.batchLimit > 0;
    $('dailyAdvice').hidden = !(canContinue && state.limit + state.batchLimit > 100);
    pauseButton.disabled = !active && !canContinue;
    pauseButton.textContent = canContinue ? `Reprendre (+${state.batchLimit.toLocaleString('fr-FR')})` : state.phase === 'paused' ? 'Reprendre' : 'Pause';
    stopButton.disabled = !(active || state.phase === 'calibrating');
    // 3.0.8 — « Suivant » n'a de sens qu'en mode Page entière (parcours
    // publication par publication) et pendant que le parcours tourne.
    skipButton.disabled = !(active && state.mode === 'page') || state.skipRequested;
    skipButton.textContent = state.skipRequested ? 'Passage en cours…' : 'Passer cette publication';
    try { window.TQ_I18N?.translateTree(panel); } catch { /* traduction facultative */ }
  }
  // 3.0.20 — Le rapport du dernier parcours est conservé (stockage local de
  // l'extension) : après un rechargement de la page, « Rapport » / « Copier
  // le diagnostic » le joignent encore, au lieu d'un rapport vide.
  let persistTimer = 0, previousReport = null;
  try { chrome.storage.local.get('tqLastReport').then(v => { previousReport = v?.tqLastReport || null; }).catch(() => {}); } catch { /* facultatif */ }
  function persistReport() {
    if (state.mode !== 'page' || state.phase === 'idle') return;
    clearTimeout(persistTimer);
    persistTimer = setTimeout(() => {
      try { chrome.storage.local.set({tqLastReport: {enregistre_le: new Date().toISOString(), rapport: diagnosisReport()}}).catch(() => {}); } catch { /* contexte d'extension invalidé */ }
    }, 1200);
  }
  function update(phase, detail) { state.phase = phase; state.detail = detail; renderOverlay(); persistReport(); }
  function pause() {
    if (state.phase === 'running') { state.paused = true; state.pauseReason = ''; update('paused','En pause. Clique sur Reprendre pour continuer.'); }
    return own();
  }
  function resume() {
    if (state.phase !== 'paused') return own();
    state.paused = false; state.pauseReason = '';
    update('running', 'Reprise du traitement…');
    if (!state.workerActive) launchWorker(state.runId);
    return own();
  }
  // 3.0.8 — Bouton « Suivant » : abandonne la publication EN COURS (celle que
  // pendingPost désigne), sans la marquer terminée côté invitations, puis
  // laisse runPage() passer normalement à la publication suivante. On
  // efface le drapeau AVANT le nettoyage pour que closeReactions/closePostAway
  // (qui dépendent eux aussi de checkPause) ne s'interrompent pas à leur tour.
  async function abandonCurrentPostForSkip(id) {
    state.skipRequested = false;
    if (pendingPost) {
      skippedPosts.push({label: state.current || 'Publication', link: pendingPost.link || null, snippet: pendingPost.snippet || ''});
      listSeen = 0; listAnnounced = null;
    }
    update('running', `${state.current || 'Publication'} : passée manuellement, sans la terminer.`);
    try { if (reactionDialog()) await closeReactions(id); } catch { /* best effort */ }
    try { if (state.onPageDetour) await closePostAway(id, true); } catch { /* best effort */ }
    state.manualSkips++;
    pendingPost = null;
  }
  // Reprise spécifique au plafond : ne réinitialise NI le défilement du fil,
  // NI la publication/la modale en cours, NI les publications déjà vues.
  // Chaque clic sur Reprendre ajoute exactement le même quota de clics.
  function continueAfterLimit() {
    if (state.phase !== 'done' || state.mode !== 'page' || !state.limitReached || state.batchLimit <= 0) return own();
    if (pageKeyFromLocation() !== state.pageKey) {
      update('error','La Page Facebook a changé. Reviens sur la Page de départ ; cette reprise sans rescannage nécessite le même onglet non actualisé.');
      return own();
    }
    const next = state.limit + state.batchLimit;
    if (!Number.isSafeInteger(next)) {
      update('error','Trop de clics cumulés : plafond numérique dépassé.');
      return own();
    }
    // Un document réactualisé a perdu cet état JS : le bouton n'y est plus
    // proposé. Sur le même document, pendingPost et seenPosts sont conservés.
    state.limit = next;
    state.limitReached = false;
    state.paused = false; state.cancel = false; state.pauseReason = '';
    const id = ++state.runId;
    update('running',`Reprise à la position actuelle, sans remonter la Page. Nouveau plafond cumulé : ${next.toLocaleString('fr-FR')} clics.`);
    launchWorker(id);
    return own();
  }
  function stop() {
    if (calibrationArmed || state.phase === 'calibrating') {
      clearCalibrationListeners();
      pendingCalibrationStart=null;
      state.cancel=true; state.paused=false; ++state.runId;
      update('stopped','Calibrage annulé. Aucune action effectuée sur Facebook.');
      return own();
    }
    if (['running','paused'].includes(state.phase)) {
      state.cancel = true; state.paused = false; ++state.runId;
      update('stopped', `Arrêt manuel : ${state.posts} publication(s) terminée(s).`);
    }
    return own();
  }
  async function checkPause(id) {
    while (state.paused && !state.cancel && !state.skipRequested && id === state.runId) await sleep(150);
    // 3.0.8 — Le bouton « Suivant » lève state.skipRequested : on interrompt
    // immédiatement toute attente/boucle en cours (même logique que l'arrêt),
    // MAIS runPage() distingue ce cas d'un arrêt réel pour abandonner
    // proprement la seule publication en cours, sans mettre fin au parcours.
    return !state.cancel && !state.skipRequested && id === state.runId;
  }
  async function wait(id, ms) {
    const until = Date.now() + ms;
    while (Date.now() < until) {
      if (!(await checkPause(id))) return false;
      await sleep(Math.min(170, until - Date.now()));
    }
    return await checkPause(id);
  }
  async function waitForChange(button,id) {
    for (let n=0; n<27; n++) { // ~4 s (2.24.2 ; 1,8 s déclenchait des pauses sur connexion lente)
      if (!(await checkPause(id))) return false;
      if (!button.isConnected || !invite(button)) return true;
      await sleep(150);
    }
    return !button.isConnected || !invite(button);
  }

  // La routine V1 est conservée pour le mode manuel, et réutilisée sur chaque publication.
  // 2.24.6 : écart entre le total annoncé par l'onglet « Toutes » et les personnes réellement vues.
  let lastListNote = '', shortfallPosts = 0;
  const END_IDLE_SCROLLS = 5, END_IDLE_SCROLLS_SHORT = 18;   // ~5 s normal, ~16 s si la liste semble incomplète
  // 3.0.15 — Compteurs d'affichage : personnes vues dans la liste en cours
  // (mises à jour en direct pendant le défilement) et total annoncé par
  // Facebook pour cette liste. Aucun effet sur les clics.
  let listSeen = 0, listAnnounced = null;
  async function processList(id) {
    lastListNote = '';
    listSeen = 0; listAnnounced = null;
    const rowsSeen = new WeakSet(); let seenCount = 0;
    const countRows = (sc) => {
      if (!sc) return;
      for (const row of sc.querySelectorAll('[data-visualcompletion="ignore-dynamic"]')) {
        if (rowsSeen.has(row) || !row.querySelector('a[role="link"],a[href]')) continue;
        rowsSeen.add(row); seenCount++;
      }
      if (seenCount !== listSeen) { listSeen = seenCount; renderOverlay(); }
    };
    let root = reactionDialog();
    if (!root) throw new Error('Fenêtre de réactions introuvable.');
    try { listAnnounced = announcedReactionTotal(root); } catch { listAnnounced = null; }
    update('running',`${state.current || 'Publication'} : étape 2/2, onglet « Toutes »…`);
    const tab = allTab(root);
    if (tab) {
      if (tab.getAttribute('aria-selected') !== 'true') {
        tab.click();
        if (!(await wait(id, 950))) return 'cancelled';
      }
    } else {
      // Une seule catégorie : Facebook n'affiche parfois aucun onglet « Toutes ».
      // Ne pas accepter silencieusement un dialogue à plusieurs onglets.
      const otherTabs = Array.from(root.querySelectorAll('[role="tab"]')).filter(inViewport);
      if (otherTabs.length>1 || !singleReactionPanel(root)) throw new Error('Fenêtre ouverte, mais impossible de confirmer que toutes les réactions sont affichées : pause de sécurité.');
      update('running',`${state.current || 'Publication'} : une seule catégorie de réaction, pas d’onglet « Toutes ».`);
    }
    root = reactionDialog();
    if (!root) {
      for (let settle=0;settle<8 && !root;settle++) {
        if (!(await wait(id,160))) return 'cancelled';
        root=reactionDialog();
      }
    }
    if (!root) throw new Error('Fenêtre non reconnue après sélection de « Toutes ». Aucun autre clic tenté.');
    let scroller = findScrollable(root) || root;
    let idleScrolls = 0, withoutConfirmation = 0, loops = 0;
    while (await checkPause(id)) {
      if (++loops > 50000) throw new Error('Arrêt de sécurité : trop d’itérations.');
      if (!visibleModalShell(root)) {
        const replacement=reactionDialog();
        if (replacement) { root=replacement; scroller=findScrollable(root)||root; }
        else throw new Error('Fenêtre de réactions non visible pendant le traitement. Vérifie-la avant de reprendre.');
      }
      if (blockedByFacebook(root)) throw new Error('Facebook semble limiter les invitations. Vérifie l’écran avant de reprendre.');
      if (state.limit > 0 && state.attempts >= state.limit) return 'limit';
      countRows(scroller);
      const found = inviteButtons(scroller).filter(el => !clickedElements.has(el));
      if (found.length) {
        const button = found[0];
        clickedElements.add(button);
        if (!inViewport(button)) continue;
        // Clic exclusivement sur un bouton « Inviter » dans la fenêtre de réactions.
        button.click();
        state.attempts += 1;
        state.verifying = true;
        update('running', 'Vérification de l’invitation en cours…');
        let changed;
        try { changed = await waitForChange(button,id); }
        finally { state.verifying = false; }
        if (!(await checkPause(id))) return 'cancelled';
        if (changed) { state.confirmed++; withoutConfirmation = 0; }
        else if (++withoutConfirmation >= 3) throw new Error('Trois clics sans confirmation visuelle : pause de sécurité.');
        update('running', changed ? 'Invitation confirmée. Traitement en cours…' : 'Clic sans confirmation visuelle. Traitement sous surveillance…');
        if (!(await wait(id,state.delay))) return 'cancelled';
        continue;
      }
      const candidate = findScrollable(root);
      if (scroller === root && !candidate) return 'complete';
      if (candidate && candidate !== scroller) scroller = candidate;
      const before = scroller.scrollTop, heightBefore = scroller.scrollHeight;
      scroller.scrollTop += Math.max(170,Math.round(scroller.clientHeight*.78));
      scroller.dispatchEvent(new Event('scroll',{bubbles:true}));
      state.scrolls++;
      if (!(await wait(id,850))) return 'cancelled';
      const after = scroller.scrollTop;
      idleScrolls = (Math.abs(after-before) < 2 && scroller.scrollHeight <= heightBefore + 2) ? idleScrolls+1 : 0;
      // 3.0.18 — Onglet masqué : Facebook ne charge pas la suite de la liste
      // tant que la page n'est pas affichée ; ne jamais conclure « fin de
      // liste » dans cet état (le parcours continue dès que l'onglet revient).
      if (document.hidden) idleScrolls = Math.min(idleScrolls, END_IDLE_SCROLLS-1);
      update('running','Recherche dans les réactions…');
      countRows(scroller);
      if (idleScrolls >= END_IDLE_SCROLLS) {
        const total = announcedReactionTotal(root);
        const short = total != null && seenCount < total;
        if (!short) return 'complete';
        // 3.0.18 — Seules les réactions VUES comptent. Un écart avec le total
        // affiché par Facebook (profil bloqué, compte supprimé…) n'est pas une
        // défaillance : la relance de la 3.0.16 a reconfirmé le même nombre
        // (131/132, 145/146) et a été retirée. On laisse seulement à Facebook
        // quelques secondes de plus pour charger d'éventuelles lignes tardives.
        if (idleScrolls >= END_IDLE_SCROLLS_SHORT) {
          shortfallPosts++;
          return 'complete';
        }
        update('running', 'Fin de la liste : dernière vérification du chargement…');
      }
      if (!scroller.isConnected) {
        // 2.26.0 : la zone de défilement a été remplacée par Facebook. On attend quelques secondes qu'elle
        // réapparaisse AVANT de mettre en pause, et on journalise ce qui est vu (anonyme) pour comprendre le cas.
        let found = null, again = null;
        for (let k=0; k<8 && !found; k++) {
          if (!(await wait(id,500))) return 'cancelled';
          again = reactionDialog(); found = again ? findScrollable(again) : null;
        }
        const total = again ? announcedReactionTotal(again) : null;
        let zones = [];
        try {
          zones = again ? [again,...again.querySelectorAll('*')].filter(el => /auto|scroll/.test(getComputedStyle(el).overflowY)).slice(0,6)
            .map(el => ({h:el.clientHeight, sh:el.scrollHeight, visible:inViewport(el)})) : [];
        } catch { zones = []; }
        logDiagnosis('scroll_lost', state.current || '', 'zone_defilement_deconnectee',
          found ? 'retrouvee_apres_attente' : (again ? 'fenetre_presente_sans_zone_defilable' : 'fenetre_absente'),
          {personnes_vues:seenCount, annoncees:total, defilements_liste:state.scrolls, inactifs:idleScrolls, zones_defilantes:zones});
        if (found) { root = again; scroller = found; }
        else if (again && !(total != null && seenCount < total)) { root = again; scroller = again; }   // liste entièrement visible : la boucle conclut
        else throw new Error('Zone de défilement des réactions perdue.');
      }
    }
    return 'cancelled';
  }

  function pageKeyFromLocation() {
    const url = new URL(location.href);
    if (!/^(?:www|web|m)\.facebook\.com$/i.test(url.hostname)) return null;
    const path = url.pathname.replace(/\/+$/,'');
    if (!path || path === '/' || /^\/(?:groups|watch|marketplace|friends|gaming|reel|reels|events|notifications|messages|search|settings|home|pages\/feed)(?:\/|$)/i.test(path)) return null;
    if (/^\/profile\.php$/i.test(path)) {
      const id = url.searchParams.get('id'); return id ? `profile:${id}` : null;
    }
    if (/^\/pages\//i.test(path)) {
      const parts = path.split('/').filter(Boolean);
      return parts.length >= 3 ? `pages:${parts[2]}` : null;
    }
    const segments = path.split('/').filter(Boolean);
    if (segments.length < 1) return null;
    return `page:${segments[0].toLowerCase()}`;
  }
  const historyStoreKey = pageKey => `fbReactionsInviter.v2.done:${pageKey}`;
  // 2.24.11 : plus AUCUNE mémorisation des publications. Une ancienne liste enregistrée par une version
  // précédente est effacée au lancement ; markCompleted() n'écrit plus rien.
  async function loadHistory() {
    historyPosts = new Set(); state.historyCount = 0;
    try { await chrome.storage.local.remove(historyStoreKey(state.pageKey)); } catch {}
  }
  async function markCompleted() { /* volontairement vide : aucune mémorisation */ }

  function hash(input) {
    // Empreinte non cryptographique pour éviter de conserver le contenu des publications.
    let a=2166136261;
    for (let i=0;i<input.length;i++) { a^=input.charCodeAt(i); a=Math.imul(a,16777619); }
    return (a>>>0).toString(36);
  }
  function extractPostKey(post) {
    // 3.0.18 — Preuve en direct (rapport du 10/12, anomalie e6215ddb) : la
    // publication « Ivres, vous êtes tous d'extrême droite » avait deux clés.
    // Son lien photo (/photo?fbid=…) n'est rendu qu'une fois l'image chargée ;
    // avant cela, le premier lien reconnu était l'horodatage d'un COMMENTAIRE
    // (/posts/…?comment_id=…). La publication, déjà terminée, était reprise
    // comme une nouvelle sous une autre clé, puis échouait (« Icône des vues
    // introuvable »). Les liens des commentaires sont désormais ignorés.
    const hrefs = Array.from(post.querySelectorAll('a[href]'))
      .filter(a => { const art = a.closest('[role="article"]'); return !art || art === post || art.contains(post); })
      .slice(0,90).map(a=>a.getAttribute('href') || '');
    for (const href of hrefs) {
      try {
        const u = new URL(href,location.origin);
        if (!/facebook\.com$/i.test(u.hostname)) continue;
        if (u.searchParams.has('comment_id') || u.searchParams.has('reply_comment_id')) continue;
        const postPath = u.pathname.match(/\/(?:posts|permalink|videos|photos|reel)\/([a-z\d_-]{5,})/i);
        if (postPath) return 'url:'+postPath[1];
        const story = u.searchParams.get('story_fbid') || (/(?:photo\.php|photo)/i.test(u.pathname) && u.searchParams.get('fbid'));
        if (story && /^[\w-]{5,}$/.test(story)) return 'id:'+story;
      } catch { /* lien invalide */ }
    }
    // 3.0.21 — Preuve en direct (rapport 3.0.20 : 46 passages sur la même
    // publication, position 5, « mon pseudo MSN en 2002… ») : une publication
    // TEXTE n'a parfois AUCUN lien propre ni <time> ; son seul permalien est
    // l'horodatage d'un de ses commentaires (/posts/<id>?comment_id=…). Le
    // chemin /posts/<id> y désigne bien CETTE publication : on l'utilise en
    // dernier recours (jamais avant un lien propre de la publication).
    for (const a of post.querySelectorAll('a[href*="comment_id="]')) {
      try {
        const u = new URL(a.getAttribute('href') || '', location.origin);
        if (!/facebook\.com$/i.test(u.hostname)) continue;
        const postPath = u.pathname.match(/\/(?:posts|permalink|videos|photos|reel)\/([a-z\d_-]{5,})/i);
        if (postPath) return 'url:'+postPath[1];
        const story = u.searchParams.get('story_fbid');
        if (story && /^[\w-]{5,}$/.test(story)) return 'id:'+story;
      } catch { /* lien invalide */ }
    }
    const time = post.querySelector('time[datetime],abbr[data-utime]');
    const timeVal = time?.getAttribute('datetime') || time?.getAttribute('data-utime') || '';
    const content = clean(post.innerText || '').slice(0,400);
    // Pas de clé sauvegardée si le texte d'identification est trop ambigu.
    if (content.length >= 60 && (timeVal || content.length >= 120)) return 'text:'+hash(timeVal+'|'+content.slice(0,320));
    return null;
  }
  // 3.0.21 — Toutes les identités connues d'une publication : liens propres,
  // permalien via les horodatages de ses commentaires, et texte du message à
  // sa position dans le fil. Une publication déjà prise en charge sous L'UNE
  // d'elles n'est jamais reprise, même si sa clé principale change entre deux
  // passages (lien photo chargé en différé, carte reconstruite au retour).
  let seenIdentities = new Set();
  // 3.0.26 — Positions du fil ([aria-posinset]) déjà prises en charge dans la
  // session (mises en file, reconnues déjà vues, ou signalées introuvables).
  // Conservé à travers Pause/Reprendre ; remis à zéro à chaque nouvelle session.
  let handledPositions = new Set(), seqPos = 0, seqTries = 0;
  // 3.0.27 — Publications mises de côté (anomalies) à réessayer UNE fois, en
  // bas du fil : {pos, key, counter:'failures'|'inaccessible', retried}.
  let retryRecords = [], retryingPositions = new Set(), feedEndSince = 0;
  function recordForRetry(pos, key, counter) {
    if (!pos || retryRecords.some(r=>r.pos===pos && !r.retried)) return;
    if (retryingPositions.has(pos)) { retryingPositions.delete(pos); return; }   // déjà réessayée : l'anomalie reste
    retryRecords.push({pos, key, counter, retried:false});
  }
  function postPosition(post) {
    const own=post?.closest?.('[aria-posinset]');
    if (own) return Number(own.getAttribute('aria-posinset'))||null;
    const inner=post?.querySelectorAll?.('[aria-posinset]');
    return inner && inner.length===1 ? (Number(inner[0].getAttribute('aria-posinset'))||null) : null;
  }
  function postIdentities(post) {
    const ids = new Set();
    try {
      for (const a of post.querySelectorAll('a[href]')) {
        const art = a.closest('[role="article"]');
        const inOwnBody = !art || art === post || art.contains(post);
        const href = a.getAttribute('href') || '';
        if (!inOwnBody && !/comment_id=/.test(href)) continue;   // lien quelconque écrit dans un commentaire
        try {
          const u = new URL(href, location.origin);
          if (!/facebook\.com$/i.test(u.hostname)) continue;
          const postPath = u.pathname.match(/\/(?:posts|permalink|videos|photos|reel)\/([a-z\d_-]{5,})/i);
          if (postPath) ids.add('url:'+postPath[1]);
          const story = u.searchParams.get('story_fbid') || (/(?:photo\.php|photo)/i.test(u.pathname) && u.searchParams.get('fbid'));
          if (story && /^[\w-]{5,}$/.test(story)) ids.add('id:'+story);
        } catch { /* lien invalide */ }
      }
      const pos = post.closest?.('[aria-posinset]')?.getAttribute('aria-posinset') || '';
      const msg = clean(post.querySelector('[data-ad-preview="message"],[data-ad-comet-preview="message"]')?.innerText || '');
      if (pos && msg.length >= 12) ids.add('msg:'+pos+'|'+hash(msg.slice(0,300)));
      // 3.0.22 — Publication sans lien ni bloc message (texte sur fond
      // coloré) : identité = position + texte de la carte sans chiffres (les
      // compteurs de vues/réactions et « il y a N h » changent entre deux
      // passages) ni bruit « Facebook Facebook… » ajouté par Facebook.
      if (pos && !ids.size) {
        const body = clean(post.innerText || '').replace(/^(?:Facebook\s*)+/, '').replace(/[\d\s.,·:]+/g, '').slice(0, 220);
        if (body.length >= 30) ids.add('txt:'+pos+'|'+hash(body));
      }
    } catch { /* identité facultative */ }
    return ids;
  }
  function rememberPost(post) { for (const id of postIdentities(post)) seenIdentities.add(id); }
  function alreadyTaken(post) { for (const id of postIdentities(post)) if (seenIdentities.has(id)) return true; return false; }
  // 3.0.18 — Une carte déjà identifiée garde sa première clé, même si un
  // lien (photo chargée en différé) disparaît ou apparaît entre deux relevés.
  const elementHandles = new WeakMap();
  function postHandle(post) {
    // Garde-fou : si Facebook réutilisait la carte pour une autre position
    // du fil, la clé est recalculée (jamais une publication sautée).
    const pos = post.closest?.('[aria-posinset]')?.getAttribute('aria-posinset') || '';
    const known = elementHandles.get(post);
    if (known && known.pos === pos) return known.handle;
    const handle = postHandleFresh(post);
    elementHandles.set(post, {handle, pos});
    return handle;
  }
  function postHandleFresh(post) {
    const stable = extractPostKey(post);
    // Sans permalien ni horodatage vérifiable, un hash de texte seul peut
    // identifier à tort deux publications distinctes comme une seule. Dans
    // ce cas, dédupliquer par carte DOM pendant la session uniquement.
    if (stable && !stable.startsWith('text:')) return stable;
    const time=post.querySelector('time[datetime],abbr[data-utime]');
    if (stable && (time?.getAttribute('datetime') || time?.getAttribute('data-utime'))) return stable;
    if (!temporaryHandles.has(post)) temporaryHandles.set(post, `temporary:${++nextTemporaryHandle}`);
    return temporaryHandles.get(post);
  }
  // EXCLUSION ABSOLUE des sondages (y compris anciens sondages dont le
  // créateur possède des boutons de suppression d'options). Leur structure
  // a déjà provoqué l'ouverture réelle de « Supprimer l'option ».
  // Un faux positif est acceptable : mieux vaut IGNORER une publication.
  // 3.0.16 — Preuve en direct (publication « Ivres, vous êtes tous d'extrême
  // droite. », 146 réactions, 68 commentaires) : sur la page Statistiques, la
  // portée de la publication contient aussi ses commentaires. L'un d'eux
  // disait « c'est un sondage ? » : isPollPost() voyait le mot « sondage » et
  // déclarait un sondage — aucune case, aucun pourcentage —, si bien que la
  // barre « Voir qui a réagi », présente dès 1,2 s, était refusée pendant 35 s.
  // Les commentaires ([role="article"] imbriqués) sont désormais exclus de
  // toute la détection de sondage : seul le contenu propre de la publication
  // compte (un vrai sondage n'est jamais dans un commentaire).
  function nestedComments(post) {
    // Commentaires de premier niveau seulement (une réponse est déjà
    // contenue dans le texte de son commentaire parent).
    return Array.from(post.querySelectorAll('[role="article"]')).filter(a => {
      if (a === post) return false;
      // Garde-fou : jamais exclure un bloc portant le corps de la publication.
      if (a.querySelector('[data-ad-preview="message"],[data-ad-comet-preview="message"]')) return false;
      const up = a.parentElement?.closest('[role="article"]');
      return !up || up === post || !post.contains(up);
    });
  }
  function inComment(el, post) {
    const art = el.closest('[role="article"]');
    return !!art && art !== post && post.contains(art);
  }
  function postOwnText(post) {
    let text = post.innerText || '';
    for (const comment of nestedComments(post)) {
      const t = comment.innerText || '';
      if (t) text = text.replace(t, ' ');
    }
    return text;
  }
  function isPollPost(post) {
    if (!post || !post.isConnected) return false;
    const text=normalizedReactionLabel(clean(postOwnText(post)).slice(0,18000));
    // Intitulés explicites, même si les résultats sont présentés en lecture seule.
    if (/(?:\bsondage\b|\bpoll\b|\bencuesta\b|ajouter une option|a[ñn]adir una opci[oó]n|supprimer l['’]option|supprimer cette option|eliminar (?:la|esta) opci[oó]n|option du sondage|poll option|delete poll|poll results?|resultats? du sondage|resultados de la encuesta|\bsondaggio\b|\bumfrage\b|\bsondagem\b|\benquete\b|опрос|استطلاع)/i.test(text)) return true;
    const removeControl=Array.from(post.querySelectorAll('button,[role="button"],[aria-label],[title]')).filter(el=>!inComment(el,post)).some(el=>
      /(?:supprimer|delete|remove|retirer|effacer|eliminar|borrar|quitar).{0,32}(?:option|choix|sondage|poll|opci[oó]n|encuesta)|(?:option|choix|poll|opci[oó]n).{0,32}(?:supprimer|delete|remove|eliminar|borrar)/i.test(clean([
        el.getAttribute('aria-label'),el.getAttribute('title'),el.innerText?.slice(0,90)
      ].filter(Boolean).join(' '))));
    if (removeControl) return true;
    const voteWidgets=Array.from(post.querySelectorAll('[role="checkbox"],input[type="checkbox"],[role="radio"],input[type="radio"],[role="progressbar"]')).find(el=>!inComment(el,post));
    const percentages=(text.match(/(?:^|\s)\d{1,3}(?:[.,]\d+)?\s*%/g)||[]).length;
    return !!voteWidgets && (percentages>=1 || /(?:voter|votez|votes?\b|votar|votos?\b|choisir une reponse|choose an answer|elige una respuesta)/i.test(text));
  }
  function isUnsafeTarget(node) {
    if (!node || !node.closest) return true;
    // Ne jamais cliquer dans une option de sondage ou sur un bouton destructif.
    if (node.closest('[role="checkbox"],input[type="checkbox"],[role="radio"],input[type="radio"],[role="progressbar"],[role="menuitem"],[role="menu"]')) return true;
    const action=node.closest('button,[role="button"],label,[aria-label],[title]');
    if (!action) return false;
    const descriptor=normalizedReactionLabel(clean([
      action.getAttribute('aria-label'), action.getAttribute('title'),
      (action.innerText||'').slice(0,110)
    ].filter(Boolean).join(' ')));
    return /(?:supprimer|delete|remove|retirer|effacer|modifier|edit|ajouter une option|add poll option|voter|vote now|eliminar|borrar|editar|a[ñn]adir una opci[oó]n|votar|elimina|rimuovi|modifica|aggiungi un'opzione|vota\b|loschen|entfernen|bearbeiten|abstimmen|option hinzufugen|remover|apagar|adicionar opcao|удалить|изменить|редактировать|голосовать|проголосовать|добавить вариант|حذف|تعديل|زالة|تصويت|صوت)/i.test(descriptor);   // 3.0.29 — + AR   // 3.0.28 — + IT/DE/PT/RU
  }
  function postIsPinned(post) {
    // Ne lire que les premiers mots : un post parlant d'un contenu "épinglé" n'est pas nécessairement épinglé.
    return /(?:^|\s)(?:publication épinglée|post épinglé|pinned post|pinned)(?:\s|$)/i.test(clean(post.innerText).slice(0,175));
  }
  function postIndicators(node) {
    if (!node || !node.isConnected) return 0;
    let score=0;
    if (node.matches('article,[role="article"],[data-pagelet*="FeedUnit"],[data-testid="fbfeed_story"]')) score+=4;
    if (node.querySelector(POST_LINK_SELECTOR)) score+=3;
    if (node.querySelector('div[data-ad-preview="message"],div[data-ad-comet-preview="message"],time,abbr[data-utime]')) score+=2;
    if (hasOwnEngagementBar(node)) score+=2;
    if (node.querySelector('img[alt],svg,[role="img"]')) score++;
    // 3.0.22 — Preuve en direct (position 17, « Ivre, si tu bois pas un p'tit
    // coup avec moi… », 11 réactions, 3 702 vues) : une publication TEXTE SUR
    // FOND COLORÉ n'a ni bloc message, ni lien, ni <time> : score 3, jamais
    // collectée, sautée sans trace. Sur cette Page, [aria-posinset] marque
    // chaque vraie publication du fil (preuve 3.0.12) : une carte du fil
    // portant sa propre barre d'action est une publication.
    if (node.matches('[aria-posinset]') && hasOwnEngagementBar(node)) score+=2;
    return score;
  }
  // 3.0.11 — Preuve en direct : sur une publication Booster (lien d'actualité),
  // le bloc d'aperçu du lien PARTAGÉ (image + titre, sans son propre bouton
  // J'aime/Commenter/Partager) obtenait un score de 5-6 via les seuls critères
  // lien + aperçu/horodatage + image — suffisant pour que collectPosts() le
  // préfère au conteneur complet de la publication, qui lui portait pourtant
  // la VRAIE barre d'action (Like/Comment/Partager/Vues), restée hors de ce
  // bloc. La publication entière était alors exclue au profit d'un sous-bloc
  // sans aucun bouton exploitable (relevé de bas de page vide, 3.0.9/3.0.10).
  // hasOwnEngagementBar() isole ce critère texte (seul signe fiable d'une
  // VRAIE barre d'action propre) pour l'exiger explicitement avant qu'un
  // sous-bloc ne soit considéré comme une publication indépendante à part
  // entière (voir les deux usages dans collectPosts() ci-dessous).
  function hasOwnEngagementBar(node) {
    // 3.0.12 — Preuve en direct : sur une VRAIE publication entièrement rendue
    // (ex. « 729 vues… Commenter en tant que Ivre, »), le mot « Commenter »
    // est bien présent dans le texte visible, mais PAS le mot « J'aime » —
    // le bouton de réaction par défaut ne porte ce mot que dans son
    // aria-label (« Réagir avec J'aime… »), jamais dans son texte affiché.
    // Exiger les deux mots rejetait donc aussi de VRAIES publications. Le mot
    // commenter/partager seul suffit déjà à écarter les blocs structurels
    // (voir ci-dessous) : aucun des deux n'en contient la moindre trace.
    const txt=clean(node.innerText||'');
    return /(?:commenter|comment|partager|share|comentar|compartir|commenta|condividi|kommentieren|teilen|partilhar|compartilhar|комментировать|комментарий|поделиться|تعليق|مشاركة)/i.test(txt);
  }
  function likelyPost(node) {
    if (!node || !node.isConnected || node.closest('[role="dialog"],[aria-modal="true"],[data-fb-reactions-tool]')) return false;
    const r=rect(node);
    if (!r || r.width<250 || r.height<115 || r.height>6500 || r.bottom<35 || r.top>innerHeight*1.6) return false;
    if (getComputedStyle(node).display==='none') return false;
    const main=document.querySelector('main,[role="main"]');
    if (main && !main.contains(node)) return false;
    return postIndicators(node)>=4;
  }
  function nearestPostShell(anchor) {
    if (!anchor || anchor.closest('[role="dialog"],[aria-modal="true"],[data-fb-reactions-tool]')) return null;
    const main=document.querySelector('main,[role="main"]');
    if (main && !main.contains(anchor)) return null;
    // 3.0.12 — Preuve en direct : sur cette Page, le fil marque chaque VRAIE
    // publication par [aria-posinset] (jamais [role="article"], réservé aux
    // commentaires). Un lien situé dans le bloc « Voir plus de commentaires »
    // (ex. réponse d'un commentateur) n'a pas de [role="article"] propre ici,
    // mais reste bien contenu dans la carte [aria-posinset] de la publication
    // qui le porte : sans cette priorité, le repli générique ci-dessous
    // pouvait remonter seulement jusqu'à ce petit bloc de commentaire (assez
    // grand et riche en texte/lien pour passer le score), au lieu de la
    // publication entière — exactement ce que la règle « jamais les
    // commentaires » interdit de traiter. Toujours préférer la carte entière
    // dès qu'elle existe.
    const posCard=anchor.closest('[aria-posinset]');
    if (posCard && likelyPost(posCard)) return posCard;
    const standard=anchor.closest('[role="article"],article,[data-pagelet*="FeedUnit"],[data-testid="fbfeed_story"]');
    if (standard && likelyPost(standard)) return standard;
    // 3.0.12 — Preuve en direct : sur la Page elle-même (pas seulement dans le
    // fil), ce repli générique « remontait » depuis un lien quelconque
    // (photo de couverture, grille « Toutes les photos » du bloc
    // Informations, liens légaux du bas de Page) jusqu'à des conteneurs
    // structurels n'ayant RIEN d'une publication — mais assez larges/hauts et
    // contenant un lien « /photo » + une image pour atteindre le score de 4.
    // Chacun entrait alors dans la file de traitement, pour finir par brûler
    // tout le budget de patience de l'ouverture des statistiques (« Icône des
    // vues introuvable », relevés de bas de page = bouton « Changer la photo
    // de couverture » ou liens « Confidentialité »/« Cookies », jamais une
    // vraie barre J'aime/Commenter/Partager). Exiger ici la preuve textuelle
    // d'une véritable barre d'action (hasOwnEngagementBar, déjà utilisée pour
    // la déduplication ci-dessous) écarte ces blocs sans risque : une
    // publication réelle pas encore rendue est simplement ignorée pour ce
    // passage et retrouvée au prochain parcours de collectPosts(), exactement
    // comme une carte virtualisée (cf. 3.0.9).
    let fallback=null;
    for (let node=anchor.parentElement,depth=0;node && node!==document.body && depth<17;node=node.parentElement,depth++) {
      if (node.matches('main,[role="main"],[role="feed"]')) break;
      const r=rect(node);
      if (!r || r.width<250 || r.width>1400 || r.height<115 || r.height>5000) continue;
      const score=postIndicators(node);
      if (score>=4 && node.querySelector(POST_LINK_SELECTOR) && hasOwnEngagementBar(node)) {
        fallback=node;
        // Les petits conteneurs qui englobent seulement le lien de date ne sont pas des posts.
        if (r.height>=145 && (node.querySelector('[role="button"],button') || clean(node.innerText).length>=65)) break;
      }
    }
    return fallback && likelyPost(fallback) ? fallback : null;
  }
  function collectPosts() {
    const selectors='[role="article"],article,[data-pagelet^="FeedUnit"],[data-pagelet*="TimelineFeedUnit"],[data-testid="fbfeed_story"],[aria-posinset]';
    const base=Array.from(document.querySelectorAll(selectors)).filter(likelyPost);
    // Préférer les articles eux-mêmes, pas le conteneur global contenant plusieurs publications.
    const nested=base.filter(node=>!base.some(child=>child!==node && node.contains(child) &&
      (child.matches('[role="article"],article') || (postIndicators(child)>=5 && hasOwnEngagementBar(child)))));
    // De nombreuses interfaces Pages n'utilisent ni role=article ni les anciens data-pagelet.
    // Retrouver les cartes autour d'un lien de publication ou d'une ligne de réactions.
    const anchors=Array.from(document.querySelectorAll('main a[href*="/posts/"],main a[href*="story.php"],main a[href*="permalink.php"],main a[href*="story_fbid="],main a[href*="fbid="],main a[href*="/photo"], [role="main"] a[href*="/posts/"],[role="main"] a[href*="story.php"],[role="main"] a[href*="permalink.php"],[role="main"] a[href*="fbid="],[role="main"] a[href*="/photo"],main img[alt],main [role="img"][aria-label],main svg[aria-label],[role="main"] img[alt],[role="main"] svg[aria-label],main [role="toolbar"][aria-label*="réagi"],main [role="toolbar"][aria-label*="reacted"],[role="main"] [role="toolbar"][aria-label*="réagi"]'));
    const discovered=[];
    for (const anchor of anchors.slice(0,1200)) {
      if (anchor.matches('img,[role="img"],svg')) {
        if (!reactionNames.test(reactionLabel(anchor))) continue;
      }
      const candidate=nearestPostShell(anchor);
      if (candidate) discovered.push(candidate);
    }
    const combined=[...nested,...discovered];
    const unique=Array.from(new Set(combined));
    const pruned=unique.filter(node=>!unique.some(child=>child!==node && node.contains(child) &&
      (child.matches('[role="article"],article') || (postIndicators(child)>=5 && hasOwnEngagementBar(child) && rect(child)?.height>120))));
    // 2.24.10 : toute barre « Voir qui a réagi » d'une publication (hors commentaires) non couverte par
    // une publication déjà trouvée en crée une : plus petit bloc ancêtre assez large et haut.
    const main=document.querySelector('main,[role="main"]');
    for (const tb of document.querySelectorAll('[role="toolbar"]')) {
      if (!WHO_REACTED_TOOLBAR.test(tb.getAttribute('aria-label')||'')) continue;
      if (main && !main.contains(tb)) continue;
      if (tb.closest('[role="dialog"],[aria-modal="true"],[role="menu"],[data-fb-reactions-tool]')) continue;
      const art=tb.closest('[role="article"]');
      if (art && (rect(art)?.height||0)<200) continue;                  // barre d'un commentaire
      if (pruned.some(p=>p.contains(tb))) continue;
      for (let n=tb.parentElement,d=0;n && n!==document.body && d<20;n=n.parentElement,d++) {
        if (main && n===main) break;
        const r=rect(n);
        if (r && r.width>=250 && r.width<=1400 && r.height>=115 && r.height<=6500) { pruned.push(n); break; }
      }
    }
    return pruned.sort((a,b)=>rect(a).top-rect(b).top);
  }
  function diagnostics() {
    const main=document.querySelector('main,[role="main"]');
    const root=main || document;
    return `diagnostic : ${root.querySelectorAll('[role="article"]').length} article(s), `+
      `${root.querySelectorAll('a[href*="/posts/"],a[href*="story.php"],a[href*="permalink.php"]').length} lien(s) de publication, `+
      `${root.querySelectorAll('img[alt],svg[aria-label],[role="img"][aria-label]').length} image(s) légendée(s).`;
  }
  /*
   * Dans Facebook, un compteur de réactions peut être un div, un span, ou un
   * véritable bouton. Le seul nombre "31 K" n'est PAS suffisant : il faut
   * aussi un indice de réactions ou un libellé explicite. On refuse tous
   * les liens <a href> afin de ne jamais ouvrir un profil ou un permalink.
   */
  const reactionWords = /(?:réactions?|reactions?|reacciones|personnes? (?:qui |ayant )?ont réagi|people (?:who )?reacted|personas? que (?:han )?reaccionado|ont aimé|likes? on this post|view reactions?|voir les réactions|ver reacciones|reazioni|reaktionen|rea[çc][õo]es|реакци|تفاعل)/i;
  const reactionIcons = /(?:j’aime|j'adore|love|like|haha|wow|care|sad|angry|solidaire|triste|grr|reaction|réaction)/i;
  const bareNumber = /^(?:\d{1,3}(?:[\s\u00a0.,]\d{3})+|\d+)(?:[.,]\d+)?\s*[kKmM]?$/;
  function hasReactionIcon(el) {
    if (!el) return false;
    return Array.from(el.querySelectorAll('img[alt],svg[aria-label],span[aria-label],img[src]'))
      .slice(0,30).some(node => reactionIcons.test([
        node.getAttribute('alt'),node.getAttribute('aria-label'),node.getAttribute('src')
      ].filter(Boolean).join(' ')));
  }
  function isOwnLikeAction(el,post) {
    const clickable=el?.closest('button,[role="button"]');
    if (!clickable || !post.contains(clickable)) return false;
    const label=normalizedReactionLabel(clean([clickable.getAttribute('aria-label'),clickable.getAttribute('title'),
      clickable.innerText].filter(Boolean).join(' ')));
    // Un pictogramme d'action J'aime, y compris dans les commentaires, ne
    // doit JAMAIS servir d'ouvreur de la liste des personnes ayant réagi.
    const r=rect(clickable), pr=rect(post);
    // Facebook peut labelliser « J’aime » une pastille du résumé à droite.
    // La commande pour réagir soi-même est normalement sur la rangée d’actions à gauche.
    // Une petite cible située dans la bande droite n’est pas exclue par ce seul libellé ;
    // sa reconnaissance comme RÉSUMÉ reste exigée par les autres contrôles.
    if (r && pr && r.width<=140 && r.height<=65 &&
        (r.left+r.right)/2 > pr.left+pr.width*.70 && pr.right-r.right<160) return false;
    if (/^(?:j'aime|like|react|reagir|j'adore|love)(?:\s+\d+)?$/i.test(label)) return true;
    const aria=normalizedReactionLabel(clean(clickable.getAttribute('aria-label')));
    return /^(?:j'aime|like|react|reagir|j'adore|love)$/i.test(aria);
  }
  function isReactionPickerItem(el) {
    if (!el) return false;
    if (el.closest('[role="menu"],[role="menuitem"]')) return true;
    // Palette hover de Facebook : 6-7 émoticônes alignées dans un
    // popover compact, différente du résumé des réactions déjà reçues.
    for (let n=el.parentElement, level=0;n && level<5;level++,n=n.parentElement) {
      const box=rect(n);
      if (!box || box.height>125 || box.width>410) break;
      const icons=Array.from(n.querySelectorAll('img[alt],svg[aria-label],[role="img"][aria-label],span[aria-label]'));
      if (icons.filter(x=>reactionNames.test(reactionLabel(x))).length>=5) return true;
    }
    return false;
  }
  function isSafeReactionTarget(el,post) {
    if (!el || !post.contains(el) || isUnsafeTarget(el) || !isActionable(el) || el.closest('a[href]')) return false;
    // Toute fenêtre NON ouverte par nous (trustedPostDialogs) reste interdite,
    // SAUF pendant notre propre navigation contrôlée (page /photo ou
    // Statistiques) : on y est arrivés nous-mêmes, volontairement (3.0.1).
    const foreignDialog=el.closest('[role="dialog"],[aria-modal="true"]');
    if (foreignDialog && !trustedPostDialogs.has(foreignDialog) && !state.onPageDetour) return false;
    if (isReactionPickerItem(el)) return false;
    // Ici on vérifie uniquement la sûreté de base. Le filtrage du « J’aime »
    // personnel se fait dans calibratedIconCandidates, avec preuve de groupe
    // de réactions et position droite. Les éléments de résumé héritent parfois
    // d'un grand conteneur interactif nommé « J’aime ».

    const r=rect(el);
    if (!r || r.width < 8 || r.height < 8 || r.width > 760 || r.height > 110) return false;
    const aria=clean([el.getAttribute('aria-label'),el.getAttribute('title')].filter(Boolean).join(' '));
    if (/(?:commentaires?|comments?|comentarios?|partages?|shares?|compartid[oa]s?|veces compartido|répondre|reply|responder|publications? similaire|nombre de vues|views?|visualizaciones|commenti|kommentare?|coment[áa]rios|комментари|condivisioni|geteilt|partilhas|compartilhamentos|поделились|visualizzazioni|aufrufe|visualiza[çc][õo]es|просмотр)/i.test(aria)) return false;
    return true;
  }
  // L'interface observée a DEUX niveaux : clic sur une des pastilles
  // de réaction de la publication, PUIS clic sur l'onglet « Toutes ».
  // Ne pas confondre ces pastilles avec le bouton « J’aime » qui réagit
  // lui-même à la publication, ni avec une photo/un lien de profil.
  function normalizedReactionLabel(value) {
    return clean(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’]/g,"'");
  }
  const reactionNames = /^(?:j'aime|j'adore|solidaire|haha|wouah|wow|triste|grr+|en colere|like|love|care|angry|sad|laugh|funny|reaction(?:s)?|reactions?)$/i;
  function reactionLabel(node) {
    return normalizedReactionLabel([
      node.getAttribute('alt'), node.getAttribute('aria-label'), node.getAttribute('title')
    ].filter(Boolean).join(' '));
  }
  function hasVisibleReactionCount(area) {
    if (!area) return false;
    const text = clean(area.innerText || '').slice(0,140);
    const labels = clean([area.getAttribute('aria-label'),area.getAttribute('title')].filter(Boolean).join(' '));
    // Il faut un vrai indice de compteur, pas seulement un logo « J’aime ».
    if (reactionWords.test(labels) && /\d/.test(labels)) return true;
    if (reactionWords.test(text) && /\d/.test(text)) return true;
    // Exemple : [logo Haha] [logo J’adore] 31 K [20 commentaires].
    return /^(?:[\s\u00a0]*\d[\d\s\u00a0.,]*\s*[kKmM]?\b)/.test(text) ||
      /(?:^|\s)\d[\d\s\u00a0.,]*\s*[kKmM]?(?:\s|$)/.test(text) &&
      !/(?:ajouter un commentaire|write a comment|commenter|escribe un comentario|comentar|scrivi un commento|kommentieren|schreibe einen kommentar|escreve um coment[áa]rio|escreva um coment[áa]rio|напишите комментарий|комментировать|اكتب تعليق)/i.test(text);
  }
  function summaryGeometry(icon,post) {
    const ir=rect(icon), pr=rect(post);
    if (!ir || !pr || ir.width>46 || ir.height>46) return false;
    // Un groupe de réactions est souvent à droite de la ligne de statistiques.
    const rightSide=(ir.left+ir.width/2) > pr.left+pr.width*.58;
    // Variante : icône immédiatement accolée à son compteur. Exclure les
    // boutons d'action personnels via isOwnLikeAction plus haut.
    let adjacentNumber=false;
    for (let n=icon.parentElement, depth=0; n && post.contains(n) && depth<3; n=n.parentElement,depth++) {
      const nr=rect(n);
      if (!nr || nr.height>72 || nr.width>850) break;
      for (const el of n.querySelectorAll('span,div,button')) {
        if (el===icon || el.contains(icon) || !bareNumber.test(clean(el.innerText||''))) continue;
        if (Array.from(el.children).some(c=>clean(c.innerText||'')===clean(el.innerText||''))) continue;
        const r=rect(el);
        if (r && Math.abs((r.top+r.bottom-ir.top-ir.bottom)/2)<23 &&
            r.left>=ir.left-25 && r.left-ir.right<100 && r.width<145 && r.height<48) {
          adjacentNumber=true;break;
        }
      }
      if (adjacentNumber) break;
    }
    return rightSide || adjacentNumber;
  }
  function isReactionSummary(icon,post) {
    if (!post.contains(icon) || icon.closest('a[href],[role="dialog"],[aria-modal="true"]')) return false;
    if (isOwnLikeAction(icon,post) || !summaryGeometry(icon,post)) return false;
    // Confirmer que ce pictogramme relève de la ligne des réactions :
    // compter seulement dans un conteneur compact. Ne pas remonter jusqu'à
    // tout le post (qui contient presque toujours d'autres nombres).
    let node=icon.parentElement;
    for (let depth=0; node && post.contains(node) && depth<5;depth++,node=node.parentElement) {
      const r=rect(node);
      if (!r || r.height>75 || r.width>850) break;
      if (hasVisibleReactionCount(node)) return true;
      if (r.width>160 && r.width<850 &&
          Array.from(node.querySelectorAll('img[alt],svg[aria-label],[role="img"][aria-label]'))
            .filter(el=>reactionNames.test(reactionLabel(el)) && inViewport(el)).length >= 2) return true;
    }
    // Le compteur peut être affiché ailleurs sur la même ligne (exemple :
    // nombre de likes à gauche, pictogrammes à droite).
    if (summaryGeometry(icon,post)) {
      const ir=rect(icon);
      const parents=[icon.parentElement,icon.parentElement?.parentElement,icon.parentElement?.parentElement?.parentElement];
      return parents.some(n => {
        if (!n || !post.contains(n)) return false;
        const r=rect(n);
        return r && r.height<70 && r.width>180 && r.width<850 &&
          Array.from(n.querySelectorAll('span,div')).some(c => {
            const t=clean(c.innerText||''); const cr=rect(c);
            return bareNumber.test(t) && cr && cr.height<48 && cr.width<160 &&
              Math.abs((cr.top+cr.bottom-ir.top-ir.bottom)/2)<26;
          });
      });
    }
    return false;
  }
  // Balayage GEOMETRIQUE de la bande droite des publications :
  // retrouver les elements graphiques aux memes coordonnees relatives
  // que le pictogramme choisi une fois par l'utilisateur.
  const calKey = pageKey => `fbReactionInviter.v2.12.scan:${pageKey}`;
  async function loadCalibration(pageKey) {
    const value=await chrome.storage.local.get(calKey(pageKey));
    const obj=value[calKey(pageKey)];
    scanCalibration=obj && Number.isFinite(obj.rightGap) && obj.rightGap>=0 && obj.rightGap<=240 ? obj : null;
    return scanCalibration;
  }
  function visualIcon(node) {
    if (!node || node.nodeType!==1) return false;
    const r=rect(node);
    if (!r || r.width<9 || r.width>43 || r.height<9 || r.height>43) return false;
    if (node.matches('img,svg,i,[role="img"]')) return true;
    const style=getComputedStyle(node);
    return (node.matches('span,div') && ((style.backgroundImage && style.backgroundImage!=='none') ||
      (style.maskImage && style.maskImage!=='none') ||
      (style.webkitMaskImage && style.webkitMaskImage!=='none') ||
      /^[\p{Extended_Pictographic}\ufe0f\u200d]{1,8}$/u.test(clean(node.innerText||''))));
  }
  function scanPostForPoint(target) {
    const posts=collectPosts();
    const item=posts.filter(post=>post.contains(target)).sort((a,b)=>rect(a).height-rect(b).height)[0];
    return item || nearestPostShell(target);
  }
  function hasStatsOnSameRow(icon,post) {
    const ir=rect(icon), pr=rect(post);
    if (!ir || !pr) return false;
    for (let row=icon.parentElement,n=0;row && post.contains(row) && n<10;row=row.parentElement,n++) {
      const rr=rect(row);
      if (!rr || rr.height>82 || rr.width>pr.width+14) break;
      if (rr.width<pr.width*.56) continue;
      // Vrais compteurs (par ex. 221, 20, 7) a GAUCHE des emoticones.
      const counts=Array.from(row.querySelectorAll('span,div,button'))
        .filter(el=>!el.contains(icon) && !icon.contains(el) &&
          bareNumber.test(clean(el.innerText||'')) &&
          !Array.from(el.children).some(child=>clean(child.innerText||'')===clean(el.innerText||'')))
        .filter(el=>{const r=rect(el);return r && r.width<=125 && r.height<=47 &&
          r.right<ir.left-22 && Math.abs((r.top+r.bottom-ir.top-ir.bottom)/2)<28;});
      if (counts.length) return true;
    }
    return false;
  }
  // Résumés Facebook réels : parfois trois pastilles à droite SANS compteur
  // numérique dans leur ligne. Compter les icônes distinctes côte à côte,
  // et non exiger un nombre (l'ancien filtre faisait échouer le calibrage).
  function reactionIconCluster(icon, post, pool) {
    const ir=rect(icon);
    if (!ir) return false;
    const cx=(ir.left+ir.right)/2,cy=(ir.top+ir.bottom)/2;
    const centers=[];
    for (const candidate of pool) {
      if (!visualIcon(candidate) || candidate.closest('a[href],[role="menu"],[role="dialog"]') ||
          isReactionPickerItem(candidate)) continue;
      const r=rect(candidate); if (!r) continue;
      const pr=rect(post);
      if (!pr || (r.left+r.right)/2 < pr.left+pr.width*.63 || pr.right-(r.left+r.right)/2>205 || pr.right-(r.left+r.right)/2< -65) continue;
      const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
      if (Math.abs(y-cy)>17 || Math.abs(x-cx)>85 || x<cx-85) continue;
      if (!centers.some(old=>Math.abs(old-x)<11)) centers.push(x);
      if (centers.length>=2) return true;
    }
    return false;
  }
  function reactionSummaryEvidence(icon,post,pool) {
    // Plusieurs icônes groupées sont des indices suffisants pour scanner la zone
    // montrée par l'utilisateur, même sans compteur numérique adjacent.
    if (reactionIconCluster(icon,post,pool)) return true;
    if (hasStatsOnSameRow(icon,post)) return true;
    // Icône seule : n'accepter que si son identité de réaction est explicite.
    return reactionNames.test(reactionLabel(icon)) && summaryGeometry(icon,post) &&
      isReactionSummary(icon,post);
  }
  // Ligne de séparation entre statistiques de publication et réponses :
  // les réactions AUX COMMENTAIRES, même avec plusieurs emoji, ne doivent
  // pas devenir un ouvreur de réactions de la publication.
  function commentSectionTop(post) {
    const walker=document.createTreeWalker(post,NodeFilter.SHOW_TEXT);
    const clues=/^(?:voir plus de commentaires|voir les commentaires|afficher davantage de commentaires|view more comments|view all comments|voir les .*commentaires|commenter en tant que|write a comment|comment as |ver m[aá]s comentarios|ver comentarios|ver todos los comentarios|comentar como|escribe un comentario|visualizza altri commenti|mostra altri commenti|commenta come|scrivi un commento|weitere kommentare|alle kommentare|kommentieren als|schreibe einen kommentar|ver mais coment[áa]rios|comentar como|escreve um coment[áa]rio|показать ещё комментарии|все комментарии|комментировать от имени|напишите комментарий|عرض المزيد من التعليقات|عرض كل التعليقات|التعليق باسم|اكتب تعليق)/i;
    let node, count=0, boundary=Infinity;
    while ((node=walker.nextNode()) && ++count<1600) {
      const label=clean(node.textContent);
      if (!label || label.length>125 || !clues.test(label)) continue;
      const element=node.parentElement;
      if (!element || !post.contains(element)) continue;
      const r=rect(element);
      if (r && r.height>0 && r.height<90) boundary=Math.min(boundary,r.top);
    }
    return boundary;
  }
  function reactionRowCandidate(icon,post,commentsTop) {
    const r=rect(icon),pr=rect(post);
    if (!r || !pr) return false;
    const cy=(r.top+r.bottom)/2;
    // Si « Voir plus de commentaires » est visible, le résumé principal
    // se situe au-dessus. Les commentaires eux-mêmes ne sont pas éligibles.
    if (Number.isFinite(commentsTop) && cy>=commentsTop-3) return false;
    return true;
  }
  // Second contrôle INDÉPENDANT du sélecteur de clic : ne cherche jamais
  // d'élément actionnable. Il relève uniquement des indices VISIBLES dans
  // la bande de réactions à droite, AU-DESSUS des commentaires. Il est
  // volontairement conservateur et ne prouve pas la présence d'un bouton.
  function readOnlyReactionEvidence(post) {
    if (!post?.isConnected) return {visible:false,signal:'post_absent'};
    const pr=rect(post), boundary=commentSectionTop(post);
    if (!pr || pr.width<250) return {visible:false,signal:'post_dimensions'};
    const rightEdge=Math.min(195,pr.width*.43);
    const hits=[];
    for(const el of post.querySelectorAll('img[alt],svg,[role="img"],i,span[aria-label],span[title],div[aria-label]')) {
      if (!visualIcon(el) || !inViewport(el) || el.closest('[role="menu"],[role="menuitem"],[role="dialog"],a[href]')) continue;
      const r=rect(el); if(!r) continue;
      const x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
      if (x<pr.left+pr.width*.62 || pr.right-x>rightEdge || pr.right-x < -32 ||
          y<=pr.top+60 || y>=pr.bottom-12 || y>=boundary-3) continue;
      // Ne pas inclure la palette « J'aime » qui ouvre des réactions à poster.
      if (isReactionPickerItem(el)) continue;
      hits.push({x,y,named:reactionNames.test(reactionLabel(el))});
    }
    const named=hits.filter(h=>h.named);
    // Deux pictogrammes compacts proches, dont au moins un porte un nom
    // identifiable, suffisent pour « indices visuels présents ».
    for(let i=0;i<hits.length;i++) for(let j=i+1;j<hits.length;j++) {
      const a=hits[i],b=hits[j];
      if(Math.abs(a.x-b.x)>=11 && Math.abs(a.x-b.x)<=70 && Math.abs(a.y-b.y)<=16 &&
         (a.named || b.named)) return {visible:true,signal:'groupe_emojis'};
    }
    // Une seule icône explicitement désignée (Like / Haha / etc) peut
    // apparaître quand la publication a une catégorie unique de réactions.
    if (named.length && named.some(h=>Math.abs(pr.right-h.x-(scanCalibration?.rightGap||0))<=62))
      return {visible:true,signal:'emoji_nomme_zone_calibree'};
    // Indice textuel explicite de réactions sans cible graphique accessible.
    for (const el of post.querySelectorAll('[aria-label],[title]')) {
      if(!inViewport(el) || el.closest('[role="menu"],a[href],[role="dialog"]')) continue;
      const r=rect(el);if(!r) continue;
      const y=(r.top+r.bottom)/2,x=(r.left+r.right)/2;
      if(x<pr.left+pr.width*.55 || y<=pr.top+60 || y>=boundary-3 || y>=pr.bottom-12) continue;
      const phrase=clean(`${el.getAttribute('aria-label')||''} ${el.getAttribute('title')||''}`);
      if(reactionWords.test(phrase) && /\d/.test(phrase)) return {visible:true,signal:'libelle_compteur_reactions'};
    }
    return {visible:false,signal:hits.length?'emojis_ambigus':'aucun_indice_fiable'};
  }
  // Icônes de la barre « Commenter en tant que … » (emoji, photo, GIF, autocollant).
  const COMPOSER_LABEL = /(?:emoji|émoticône|emoticon|gif|autocollant|sticker|photo|vidéo|video|joindre|attach|insérer|insert)/i;
  function isCommentComposerIcon(icon, post) {
    if (icon.closest('form,[contenteditable="true"],[role="textbox"]')) return true;
    for (let n=icon, d=0; n && n!==post && d<5; n=n.parentElement, d++) {
      if (COMPOSER_LABEL.test([n.getAttribute?.('aria-label'), n.getAttribute?.('title'), n.getAttribute?.('alt')].filter(Boolean).join(' '))) return true;
    }
    const row=icon.closest('[role="button"]')?.parentElement?.parentElement || icon.parentElement?.parentElement;
    return !!row && !!row.querySelector?.('[role="textbox"],[contenteditable="true"],form,input,textarea');
  }
  // 2.24.9 : détection AUTOMATIQUE. useGap=true ne sert que si une ancienne calibration existe ;
  // sans elle (ou si elle ne trouve rien), mêmes contrôles de sûreté, sans exiger de distance précise.
  function iconCandidates(post,useGap) {
    if (isPollPost(post)) return [];
    const pr=rect(post);
    if (!pr || pr.width<300) return [];
    // L'espacement a droite est independant de la hauteur des publications.
    const targetGap=useGap ? scanCalibration.rightGap : null;
    const icons=Array.from(post.querySelectorAll('img,svg,i,[role="img"],span,div'));
    const commentsTop=commentSectionTop(post);
    const list=[];
    for (const icon of icons) {
      if (!visualIcon(icon) || !isSafeReactionTarget(icon,post)) continue;
      const r=rect(icon), cx=(r.left+r.right)/2, cy=(r.top+r.bottom)/2;
      const gap=pr.right-cx;
      if (gap< -65 || gap>Math.min(240,pr.width*.48) || (useGap && Math.abs(gap-targetGap)>112)) continue;
      if (cy<pr.top+65 || cy>pr.bottom+2) continue;
      // 2.24.8 : sans zone de commentaires, la ligne de réactions est tout en bas de la carte
      // (≈19 px du bord). L'ancienne marge fixe de 22 px la rejetait. On la remplace par un
      // rejet ciblé des icônes de la barre de saisie (emoji, photo, GIF, autocollant).
      if (cy>pr.bottom-26 && isCommentComposerIcon(icon,post)) continue;
      if (isReactionPickerItem(icon) || !reactionRowCandidate(icon,post,commentsTop)) continue;
      // Cas réel : les 3 emojis reçus sont parfois enveloppés par un
      // grand bouton aria-label="J'aime". Ne pas le confondre avec le
      // bouton personnel ; exiger dans ce cas PLUSIEURS pastilles distinctes
      // regroupées, à droite, exactement sur la zone calibrée.
      const cluster=reactionIconCluster(icon,post,icons);
      if (isOwnLikeAction(icon,post) && !cluster) continue;
      if (!reactionSummaryEvidence(icon,post,icons)) continue;
      // Eviter liens vers profil, menus de badges, photos et commentaires.
      if (icon.closest('a[href],[role="menu"],[role="dialog"]')) continue;
      const hit=document.elementsFromPoint(cx,cy);
      if (inViewport(icon) && !hit.some(el=>el===icon || el.contains(icon) || icon.contains(el))) continue;
      const lab=reactionLabel(icon);
      const tag=icon.tagName.toLowerCase();
      const confidence=(useGap ? 100-Math.abs(gap-targetGap) : 100-Math.min(gap,200)/4) + (reactionNames.test(lab)?25:0) +
        (reactionIconCluster(icon,post,icons)?20:0) + (useGap && tag===scanCalibration.tag?8:0);
      list.push({icon,score:confidence,gap,y:cy});
    }
    // La première rangée complète (la plus haute) est prioritaire ;
    // dans cette même rangée seulement, choisir le meilleur score.
    return list.sort((a,b)=>Math.abs(a.y-b.y)>28 ? a.y-b.y : b.score-a.score);
  }
  function calibratedIconCandidates(post) {
    const withGap = (scanCalibration && !scanCalibration.auto && Number.isFinite(scanCalibration.rightGap)) ? iconCandidates(post,true) : [];
    return withGap.length ? withGap : iconCandidates(post,false);
  }
  // 2.24.10 : DÉTECTION SÉMANTIQUE (structure réelle relevée par le diagnostic d'un parcours) :
  //   <span role="toolbar" aria-label="Voir qui a réagi">
  //     <div role="button" aria-label="Haha : 40 personnes"><img role="presentation"></div> …
  // Aucune position, aucun calibrage. Les barres des COMMENTAIRES (articles imbriqués) sont exclues.
  const WHO_REACTED_TOOLBAR = /(?:voir qui a réagi|see who reacted|who reacted|qui[eé]n(?:es)? (?:ha(?:n)? )?reaccion|chi ha reagito|chi ha aggiunto una reazione|wer (?:hat )?reagiert|wer reagiert hat|wer [^,.]{0,20}reagiert hat|quem reagiu|кто отреагировал|кто поставил|الأشخاص الذين تفاعلوا|من تفاعل)/i;   // 3.0.29 — relevés en direct : IT « Scopri chi ha aggiunto una reazione », DE « Sieh dir an, wer darauf reagiert hat », AR
  // 3.0.41 — Relevé en direct (arabe) : 1 et 2 s'écrivent en toutes lettres,
  // sans chiffre : « أعجبني: شخص واحد » (une personne), « أعجبني: شخصان »
  // (duel, deux personnes). Sans cette forme, aucune pastille n'était reconnue
  // sur les publications à 1 ou 2 réactions par catégorie.
  const REACTION_COUNT_BUTTON = /^[^:]{1,40}\s?:\s?(?:\d[\d\s\u00a0.,]*\s*[kKmM]?\s*(?:(?:personnes?|people|person|personas?|persone|personen|pessoas?)\b|человек|чел\.|أشخاص|شخص)|شخص\s+واحد|شخصان|شخصين)/i;
  function semanticOpeners(post) {
    const out=[];
    if (!post) return out;
    for (const tb of post.querySelectorAll('[role="toolbar"]')) {
      if (!WHO_REACTED_TOOLBAR.test(tb.getAttribute('aria-label')||'')) continue;
      const art=tb.closest('[role="article"]');
      if (art && art!==post && !art.contains(post)) continue;            // réactions d'un commentaire
      if (tb.closest('[role="dialog"],[aria-modal="true"],[role="menu"]')) continue;
      for (const b of tb.querySelectorAll('[role="button"]')) {
        if (REACTION_COUNT_BUTTON.test(clean(b.getAttribute('aria-label')||''))) out.push(b);
      }
    }
    // 3.0 : structure réelle relevée en décembre 2026 dans la VUE DÉTAILLÉE d'une
    // publication (Facebook a retiré la barre d'outils du fil) :
    //   <div role="button" aria-label="2 réactions : voir qui a réagi">
    // Bouton direct, sans barre d'outils englobante ni pictogramme nommé par
    // réaction. Uniquement reconnu à l'intérieur d'une vue détaillée ouverte
    // par l'extension elle-même (jamais dans une fenêtre quelconque).
    for (const b of post.querySelectorAll('[role="button"]')) {
      if (out.includes(b)) continue;
      if (!WHO_REACTED_TOOLBAR.test(b.getAttribute('aria-label')||'')) continue;
      const art=b.closest('[role="article"]');
      if (art && art!==post && !art.contains(post)) continue;            // réactions d'un commentaire
      if (b.closest('[role="menu"]')) continue;
      const dlg=b.closest('[role="dialog"],[aria-modal="true"]');
      if (dlg && !trustedPostDialogs.has(dlg)) continue;                 // fenêtre non ouverte par nous
      out.push(b);
    }
    return out;
  }
  function findReactionOpener(post) {
    // 3.0.26 — Un sondage a aussi des réactions : il est traité comme toute
    // publication. Seules les commandes de vote elles-mêmes restent
    // intouchables (isUnsafeTarget : cases, choix, « Voter », suppression…).
    if (!post) return null;
    return semanticOpeners(post).find(b=>!isUnsafeTarget(b)) || null;
  }
  // Calibrage par la position d'un véritable pictogramme affiché.
  // Les rectangles de certains ancêtres Facebook N'ENFERMENT PAS leurs enfants
  // rendus en overflow:visible. Il ne faut pas imposer que le point soit à
  // l'intérieur du rectangle d'un article déduit de son DOM.
  function visualAtClick(x,y,target) {
    const stack=document.elementsFromPoint(x,y);
    const nodes=[];
    for(const el of [target,...stack]) {
      if(!el || el.nodeType!==1) continue;
      for(const n of [el,el.closest('svg,img,i,[role="img"]')]) {
        if(n && visualIcon(n) && !nodes.includes(n)) nodes.push(n);
      }
    }
    return nodes.sort((a,b)=>{
      const ar=rect(a),br=rect(b);
      const ad=Math.hypot((ar.left+ar.right)/2-x,(ar.top+ar.bottom)/2-y);
      const bd=Math.hypot((br.left+br.right)/2-x,(br.top+br.bottom)/2-y);
      return ad-bd;
    })[0]||null;
  }
  function calibrationCardBounds(icon, target, x, y) {
    const post=scanPostForPoint(target);
    const candidates=[];
    // Un bloc de publication correct donne la largeur du fil. Sinon on cherche
    // une large ligne autour du pictogramme; ses limites peuvent mieux
    // représenter la carte VISIBLE que celles d'un ancêtre HTML arbitraire.
    const add=(node,depth)=>{
      if(!node || !node.isConnected) return;
      const r=rect(node);
      if(!r || r.width<235 || r.width>1400 || r.right<x-55 || r.right>x+260 ||
         r.left>x-130 || r.top>y+45 || r.bottom<y-45) return;
      const gap=r.right-x;
      candidates.push({node,r,gap,depth,score:Math.abs(gap-28)+Math.max(0,r.width-750)*.13+depth*1.5});
    };
    let ancestor=icon || target;
    for(let depth=0;ancestor && depth<24;ancestor=ancestor.parentElement,depth++) add(ancestor,depth);
    if(post) add(post,25);
    candidates.sort((a,b)=>a.score-b.score);
    return {post, best:candidates[0]||null};
  }
  function calibrationNearbyIcons(root, icon, x, y) {
    const centers=[];
    const candidateNodes=Array.from(root.querySelectorAll('img,svg,i,[role="img"],span,div'));
    for (const node of candidateNodes) {
      if (!visualIcon(node) || node.closest('[role="dialog"],[aria-modal="true"],[role="menu"],[data-fb-reactions-tool]')) continue;
      const r=rect(node); if(!r) continue;
      const cx=(r.left+r.right)/2, cy=(r.top+r.bottom)/2;
      if(Math.abs(cx-x)>94 || Math.abs(cy-y)>17) continue;
      if(!centers.some(px=>Math.abs(px-cx)<11)) centers.push(cx);
      if(centers.length>=2) return true;
    }
    return false;
  }
  function calibrationCapture(event) {
    if (!calibrationArmed || event.target?.closest?.('[data-fb-reactions-tool]')) return;
    // Neutralise TOUJOURS le clic de formation, même s'il est refusé.
    event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
    const target=event.target, x=event.clientX, y=event.clientY;
    if (target.closest?.('[role="dialog"],[aria-modal="true"],[role="menu"],[role="menuitem"],[data-fb-reactions-tool]')) {
      update('calibrating','Calibrage refusé : ferme les menus et les fenêtres Facebook avant de sélectionner un emoji reçu.');
      return;
    }
    const main=target.closest?.('main,[role="main"]') || document.querySelector('main,[role="main"]');
    if (main && !main.contains(target)) {
      update('calibrating','Calibrage refusé : sélectionne une réaction sur une publication, dans la colonne principale.');
      return;
    }
    const icon=visualAtClick(x,y,target);
    if (!icon) {
      update('calibrating','Calibrage non retenu : clique sur le pictogramme lui-même (le petit rond coloré), pas sur la zone vide.');
      return;
    }
    if (isReactionPickerItem(icon)) {
      update('calibrating','Calibrage non retenu : menu de réactions personnelles détecté. Clique sur les petites réactions reçues sous une publication.');
      return;
    }
    const {post:calibratedPost,best}=calibrationCardBounds(icon,target,x,y);
    const reference=best?.r || (main ? rect(main) : null);
    const rightEdge=reference?.right || innerWidth;
    const gap=rightEdge-x;
    // Le clic est choisi par l'utilisateur. On n'a plus besoin de valider un
    // article via collectPosts(), qui peut renvoyer un rectangle erroné.
    // En revanche, refuser une action à gauche et un élément hors de la bande droite.
    const inRightBand=gap>=-55 && gap<=205 &&
      (reference ? (x-reference.left)>reference.width*.56 : x>innerWidth*.60);
    const clustered=calibrationNearbyIcons(main || document.body,icon,x,y);
    const named=reactionNames.test(reactionLabel(icon));
    if (!inRightBand || (!clustered && !named)) {
      update('calibrating','Calibrage non retenu : sélectionne un petit pictogramme de réaction reçue, à droite de la ligne sous la publication.');
      return;
    }
    const calibration={rightGap:+Math.max(0,gap).toFixed(1),
      tag:icon.tagName.toLowerCase(),createdAt:Date.now()};
    const key=pageKeyFromLocation();
    if (!key) {update('error','Impossible d’identifier cette Page Facebook.');return;}
    scanCalibration=calibration;
    clearCalibrationListeners();
    const requestedStart=pendingCalibrationStart;
    pendingCalibrationStart=null;
    // Le repère est capturé au moment précis du clic, AVANT les opérations
    // asynchrones. La carte peut être recréée entre-temps par Facebook.
    const startAnchor={
      post:calibratedPost || scanPostForPoint(target),
      target:icon,
      stable:calibratedPost ? extractPostKey(calibratedPost) : null,
      x, y
    };
    chrome.storage.local.set({[calKey(key)]:calibration})
      .then(async()=>{
        update('idle','Calibrage enregistré. Le clic a été neutralisé, sans ouverture de fenêtre Facebook.');
        if (requestedStart) await start('page',{...requestedStart,forceCalibration:false,startAnchor});
        else update('idle','Calibrage enregistré. Clique sur « Lancer les invitations sur la Page » pour démarrer.');
      })
      .catch(()=>update('error','Impossible de sauvegarder le calibrage : aucune invitation lancée.'));
  }
  // Capture de TOUTE la séquence souris. La capture du seul click laissait
  // Facebook réagir au pointerdown/mousedown et pouvait ouvrir un dialogue.
  const calibrationEvents=['pointerdown','mousedown','pointerup','mouseup','click','auxclick','dblclick'];
  function clearCalibrationListeners() {
    calibrationArmed=false;
    if (calibrationListener) for(const type of calibrationEvents)
      window.removeEventListener(type,calibrationListener,true);
    calibrationListener=null;
  }
  function calibrationGate(event) {
    if (!calibrationArmed || event.target?.closest?.('[data-fb-reactions-tool]')) return;
    // L'utilisateur a demandé explicitement de désigner le repère : aucune
    // de ces interactions ne doit atteindre les gestionnaires Facebook.
    if (event.type==='click') { calibrationCapture(event); return; }
    event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
  }
  window.addEventListener('keydown', event => {
    if (event.key==='Escape' && calibrationArmed) {
      clearCalibrationListeners();
      pendingCalibrationStart=null;
      update('idle','Calibrage annulé. Aucune action effectuée.');
    }
  },true);
  function startCalibration({autoStartOptions=null}={}) {
    if (calibrationArmed && state.phase==='calibrating') return own();
    if (state.phase==='running') return {error:'Mets le parcours en pause ou arrête-le avant de calibrer.'};
    if (state.phase==='paused') {
      if (!/calibrage nécessaire/i.test(state.pauseReason))
        return {error:'Arrête le parcours en pause avant de calibrer.'};
      // Récupération de l'ancienne impasse : neutralise le worker suspendu.
      state.cancel=true; state.paused=false; ++state.runId;
      update('idle','Calibration demandée.');
    }
    const key=pageKeyFromLocation();
    if (!key) return {error:'Ouvre la Page Facebook concernée.'};
    installOverlay();
    if (visibleModals().length) {
      update('idle','Ferme d’abord la fenêtre Facebook ouverte avec sa croix, puis relance l’extension. Ne clique pas sur un emoji tant que la fenêtre est ouverte.');
      return own();
    }
    pendingCalibrationStart=autoStartOptions;
    calibrationArmed=true;
    if (calibrationListener) clearCalibrationListeners();
    calibrationArmed=true;
    calibrationListener=calibrationGate;
    for(const type of calibrationEvents) window.addEventListener(type,calibrationListener,true);
    update('calibrating',autoStartOptions ?
      'CALIBRAGE AVANT DÉMARRAGE : clique une seule fois sur un petit emoji reçu à droite d’une publication. Le clic sera neutralisé ; le parcours démarrera ensuite.' :
      'CALIBRAGE : clique une seule fois sur un petit emoji reçu à droite d’une publication. Le clic sera neutralisé. Puis relance l’extension.');
    return own();
  }
  // Facebook affiche parfois une fenêtre avec de simples rectangles gris
  // (chargement asynchrone). L'absence d'onglet « Toutes » dans les 4 premières
  // secondes ne doit pas être confondue avec une fenêtre étrangère.
  // Ne jamais cliquer dans une fenêtre tant que la liste n'a pas été confirmée.
  const REACTION_NO_MODAL_WAIT_MS = 6000;   // 2.24.9.6 : 1,5 s était trop court si Facebook met du temps à afficher la fenêtre // 2.24.2 : 100 ms était trop court (latence réseau). Attente seule, aucun clic.
  const REACTION_DIALOG_POLL_MS = 300;
  const REACTION_DIALOG_LOADING_MAX_MS = 30000; // seulement si une modale est visible.
  // 3.0.43 — Page Statistiques restée totalement vide (aucun graphique, aucune
  // barre « Voir qui a réagi » nulle part dans le document) pendant ce délai :
  // on ne joue plus les 35 s complètes de REACTION_DEADLINE avant d'abandonner.
  // Preuve en direct (TheQueenIsDeadRecords, 17/12/2026) : une publication dont
  // la visibilité a changé ou qui a été supprimée atterrit, via le clic sur
  // l'icône des vues, sur la page d'erreur native de Facebook (« Ce contenu
  // n'est pas disponible pour le moment… ») — qui ne contient ni graphique ni
  // barre de réaction et ne les affichera jamais, quel que soit le temps
  // d'attente. Abandon anticipé pour ne pas bloquer le parcours inutilement.
  const STATS_PAGE_EMPTY_MAX_MS = 12000;
  const foreignModalHint = /(?:a gagné \d+ badges?|mes badges|badge auteur|profil de badges|author badge|earned a badge|supprimer l['’]option|supprimer cette option|voulez-vous vraiment supprimer|delete poll option|remove this option)/i;

  async function awaitReactionsAfterClick(id, previousModals) {
    let modalSeen = false;
    let modalOpenedAt = 0;
    let initialCheckDone = false;
    while (true) {
      if (!(await checkPause(id))) return false;
      // Ne jamais interpréter un ancien panneau fermé comme une nouvelle fenêtre.
      const candidates=visibleModals().filter(el=>!previousModals.has(el));
      if (candidates.length && !modalSeen) {
        modalSeen=true;
        modalOpenedAt=Date.now();
      }
      const recognized=candidates.filter(isConfirmedReactionDialog);
      let matched=null;
      if (recognized.length===1) matched=recognized[0];
      else if (recognized.length>1) {
        const leaves=recognized.filter(el=>!recognized.some(other=>other!==el && el.contains(other)));
        if (leaves.length===1) matched=leaves[0];
      }
      if (matched) {
        lastReactionDialog=matched;
        if (pendingPost && !pendingPost.countedOpen) {
          state.opens++; pendingPost.countedOpen=true;
        }
        if (pendingPost) pendingPost.awaitingReaction=false;
        return true;
      }
      if (blockedByFacebook(null)) throw new Error('Restriction Facebook détectée pendant le chargement de la fenêtre.');
      if (candidates.some(el=>foreignModalHint.test((el.innerText||'').slice(0,1800)))) {
        throw new Error('Une fenêtre de badges, et non les réactions reçues, s’est ouverte. Ferme-la puis vérifie le pictogramme calibré.');
      }
      if (!modalSeen) {
        // Un contrôle initial unique (REACTION_NO_MODAL_WAIT_MS) : aucun cycle de 30 s
        // tant qu'aucune fenêtre n'a effectivement commencé à apparaître.
        if (!initialCheckDone) {
          initialCheckDone=true;
          update('running',`${state.current} : vérification de l’ouverture (${(REACTION_NO_MODAL_WAIT_MS/1000).toLocaleString('fr-FR')} s)…`);
          if (!(await wait(id,REACTION_NO_MODAL_WAIT_MS))) return false;
          continue;
        }
        if (pendingPost) pendingPost.awaitingReaction=false;
        throw new Error(`Aucune fenêtre de réactions après ${REACTION_NO_MODAL_WAIT_MS} ms. Publication mise de côté sans nouveau clic.`);
      }
      // Une vraie fenêtre vient d'apparaître : distinguer le chargement gris
      // d'un clic inactif. Ici seulement, attendre 30 secondes maximum.
      const elapsed=Date.now()-modalOpenedAt;
      if (elapsed >= REACTION_DIALOG_LOADING_MAX_MS) {
        throw new Error('Une fenêtre s’est ouverte mais son contenu n’a pas été reconnu après 30 s. Vérifie-la, ferme-la si nécessaire, puis reprends. Aucun clic effectué dedans.');
      }
      update('running',`${state.current} : fenêtre ouverte, attente du contenu (${Math.floor(elapsed/1000)}/30 s). Aucun clic dans la fenêtre…`);
      if (!(await wait(id,Math.min(REACTION_DIALOG_POLL_MS,REACTION_DIALOG_LOADING_MAX_MS-elapsed)))) return false;
    }
  }

  function deferPostWithoutDialog(reason) {
    if (!pendingPost) return;
    const item=pendingPost;
    if (!failedPosts.has(item.key)) {
      failedPosts.add(item.key);
      state.failures++;
      recordForRetry(item.pos, item.key, 'failures');
      logDiagnosis('open_failed',item.key,'fenetre_non_ouverte_ou_cible_instable','aucun_clic_supplementaire',{raison:String(reason||'').slice(0,140),...(snapshotPost(item.post)||{})});
    }
    lastFailedReason=reason;
    // Ni historique de réussite ni clic supplémentaire sur ce post.
    pendingPost=null;
    lastReactionDialog=null;
    update('running',`${state.current} : réactions inaccessibles ou instables. Publication mise de côté (non traitée, ${state.failures} échec(s)).`);
  }
  // Facebook peut reconstruire une carte ou sa rangée d'emoji après
  // scrollIntoView(). Ne JAMAIS conserver un node initial comme preuve
  // d'identité de la cible : revalider un ouvreur dans LA MEME publication.
  function currentPendingPost(original) {
    if (original?.isConnected) return original;
    // Sans identifiant stable, la correspondance est ambiguë : aucun clic.
    const identity=pendingPost?.stable;
    if (!identity) return null;
    const matches=collectPosts().filter(node=>extractPostKey(node)===identity);
    if (matches.length!==1) return null;
    pendingPost.post=matches[0];
    return matches[0];
  }
  async function stabilizedReactionOpener(original,id) {
    // 3.0.7 — Preuve d'un test en direct : mainArticleOnAwayPage() n'était
    // appelée qu'UNE SEULE FOIS, juste après la stabilisation de l'URL —
    // bien avant que « Voir qui a réagi » ait eu le temps d'apparaître pour
    // certaines publications (fil de commentaires long, page plus lente).
    // Tant qu'aucune barre de réaction n'existe encore nulle part, cette
    // fonction retombe sur document.body (cf. mainArticleOnAwayPage) — et ce
    // document.body, une fois choisi, restait réutilisé pendant TOUTE la
    // boucle d'attente ci-dessous, avec son bug connu (isPollPost() déclenché
    // à tort par les graphiques d'audience). Sur la page Statistiques, on
    // recalcule donc la portée à CHAQUE tentative, pour obtenir une portée
    // propre dès que la barre apparaît réellement.
    const rescope=()=>state.onPageDetour ? mainArticleOnAwayPage() : currentPendingPost(original);
    let post=rescope();
    if (!post) throw new Error('La publication a été remplacée par Facebook et ne peut plus être identifiée sans ambiguïté. Aucun clic tenté.');
    // Pas de vérification isPollPost() ici tant que la portée peut encore être
    // le repli document.body (barre pas encore rendue) : ses propres graphiques
    // déclenchaient à tort la détection (cf. 3.0.6). findReactionOpener()
    // applique déjà cette vérification lui-même, de façon sûre, une fois une
    // VRAIE portée (ni null ni document.body par défaut) trouvée.
    let opener=findReactionOpener(post);
    // 3.0.5 — Preuve d'un test en direct chronométré : sur la page
    // Statistiques, même le simple TEXTE (« 0 Réactions », etc.) peut mettre
    // plus de 30 secondes à s'afficher selon le réseau (mesuré en direct :
    // jusqu'à 32 s) — l'URL se stabilise bien avant que React ait fini de
    // rendre le contenu. Les budgets de 3 s (3.0.4) puis 16 s (3.0.5)
    // déclaraient donc encore le pictogramme introuvable trop tôt. Budget
    // porté à ~35 s. Si la publication a réellement 0 réaction, ce bloc
    // n'apparaîtra jamais : le délai complet sera consommé avant
    // d'abandonner, ce qui est normal et sans danger (aucun clic n'est
    // tenté pendant l'attente, et la détection de sondage sur le repli
    // document.body, le temps que la portée propre apparaisse, n'interrompt
    // plus la boucle depuis 3.0.7 — voir rescope() ci-dessus).
    // 3.0.13 — Budget exprimé en TEMPS (inchangé : ~35 s) mais sondé toutes
    // les 150 ms au lieu de 400 ms : le clic part dès que la barre apparaît.
    // Surtout, une publication à 0 réaction affiche « 0 Réactions » sur la
    // page Statistiques et n'aura JAMAIS de barre : on le détecte (deux
    // lectures concordantes à ≥ 600 ms d'écart) au lieu d'attendre 35 s.
    let reactionDeadline=Date.now()+35000;
    let zeroSince=0, lastZeroCheck=0, deadlineTick=Date.now(), zeroContradictionLogged=false, emptyStatsSince=0;
    while (!opener && Date.now()<reactionDeadline) {
      // 3.0.18 — Onglet masqué : Facebook n'affiche plus rien de neuf, le
      // temps passé en arrière-plan ne compte pas dans le délai d'échec.
      if (document.hidden) reactionDeadline += Date.now()-deadlineTick;
      deadlineTick=Date.now();
      if (!(await checkPause(id))) return null;
      if (!(await wait(id,150))) return null;
      post=rescope();
      if (!post) throw new Error('La publication a été remplacée par Facebook et ne peut plus être identifiée sans ambiguïté. Aucun clic tenté.');
      opener=findReactionOpener(post);
      // 3.0.43 — Détection anticipée d'une page Statistiques inaccessible
      // (contenu supprimé ou dont la visibilité a changé) : tant que ni
      // graphique ([role="progressbar"]) ni barre de réaction nulle part dans
      // le document ne sont jamais apparus, la portée reste document.body
      // (voir mainArticleOnAwayPage). Une page qui charge normalement affiche
      // l'un des deux bien avant ce délai ; une page d'erreur ne les affichera
      // jamais, quelle que soit l'attente restante.
      if (!opener && state.onPageDetour) {
        const statsShellEmpty = post===document.body && !document.querySelector('[role="progressbar"]');
        if (statsShellEmpty) {
          if (!emptyStatsSince) emptyStatsSince=Date.now();
          else if (Date.now()-emptyStatsSince>=STATS_PAGE_EMPTY_MAX_MS) {
            throw new Error(`Le pictogramme de réaction n’est plus identifiable sur cette publication : page Statistiques restée vide après ${Math.round(STATS_PAGE_EMPTY_MAX_MS/1000)} s (contenu probablement supprimé ou devenu inaccessible). Aucun clic tenté.`);
          }
        } else {
          emptyStatsSince=0;
        }
      }
      if (!opener && state.onPageDetour && Date.now()-lastZeroCheck>=300) {
        lastZeroCheck=Date.now();
        // 3.0.24/3.0.25 — « 0 Réactions » seul ne suffit jamais. Ici, on
        // exige seulement une lecture STABLE de 2 s (sans barre « Voir qui a
        // réagi » pendant ce temps) ; la confirmation par le fil est faite
        // au retour, obligatoirement (voir runPage). Fil CONTRAIRE (un
        // nombre affiché avant le clic) : jamais de conclusion « 0 » ; on
        // attend la barre jusqu'au bout du délai, puis anomalie signalée.
        const hint=pendingPost?.feedHint||'inconnu';
        // 3.0.40 — « Pas de statistiques disponibles » (« -- Interaktionen »,
        // relevé en direct sur un Reel partagé) : accepté comme zéro UNIQUEMENT
        // si le bouton J'aime du fil n'affichait aucun nombre (indice « zero »).
        const zeroNow = zeroReactionsShown() || (hint==='zero' && insightsWithoutData());
        if (!zeroNow) zeroSince=0;
        else if (!zeroSince) zeroSince=Date.now();
        else if (hint==='positif') {
          if (!zeroContradictionLogged) {
            zeroContradictionLogged=true;
            logDiagnosis('zero_contradictoire',pendingPost?.key,'statistiques_0_mais_fil_positif','attente_sans_clic',{});
          }
        } else if (Date.now()-zeroSince>=2000) throw new Error(ZERO_REACTIONS_MESSAGE);
      }
    }
    if (!opener) throw new Error('Le pictogramme de réaction n’est plus identifiable sur cette publication. Aucun clic tenté.');
    // Un premier défilement est nécessaire quand le compteur est encore
    // au-dessous du viewport. Après lui, Facebook peut recréer les nodes.
    opener.scrollIntoView({block:'center',inline:'nearest'});
    if (!(await wait(id,350))) return null;
    let previous=null;
    for (let attempt=0;attempt<7;attempt++) {
      if (!(await checkPause(id))) return null;
      // 3.0.35 — Sur la page Statistiques, la portée est recalculée à chaque
      // tentative (comme avant le défilement) : la carte du fil encore
      // présente un instant après la navigation peut disparaître.
      post=state.onPageDetour ? mainArticleOnAwayPage() : currentPendingPost(post);
      if (state.onPageDetour && post===document.body) {   // page pas encore prête : attendre, sans clic
        previous=null;
        if (!(await wait(id,300))) return null;
        continue;
      }
      if (!post) throw new Error('La publication a disparu pendant le défilement. Aucun clic tenté.');
      const candidate=findReactionOpener(post);
      if (!candidate || !candidate.isConnected) {
        previous=null;
        if (!(await wait(id,220))) return null;
        continue;
      }
      if (!inViewport(candidate)) {
        // Un candidat hors écran ne peut jamais être cliqué. Repositionnement
        // ciblé du compteur, sans rouvrir les menus ou naviguer vers un profil.
        candidate.scrollIntoView({block:'center',inline:'nearest'});
        previous=null;
        if (!(await wait(id,260))) return null;
        continue;
      }
      if (!isSafeReactionTarget(candidate,post)) {
        previous=null;
        if (!(await wait(id,220))) return null;
        continue;
      }
      // La sélection doit rester identique sur deux lectures successives.
      // Les garde-fous géométriques et d'exclusion des actions J'aime sont
      // réévalués à chacune, via findReactionOpener().
      if (previous===candidate) return {post,opener:candidate};
      previous=candidate;
      if (!(await wait(id,220))) return null;
    }
    throw new Error('Pictogramme instable ou introuvable après repositionnement : publication laissée à revoir, sans clic.');
  }
  // 3.0.1 : l'utilisateur confirme qu'il NE FAUT PAS cliquer sur l'horodatage,
  // mais sur l'image/la vidéo jointe à la publication (hors avatar). Un lien
  // dont la cible n'est PAS facebook.com (ex. une image de partage externe
  // menant à un site tiers) n'est jamais suivi : on considère alors qu'il n'y
  // a pas de média exploitable, et la publication bascule sur la stratégie
  // « statistiques » (voir findPostStatsOpener).
  function findPostMediaOpener(post) {
    const anchors=Array.from(post.querySelectorAll('a[href],[role="link"]'))
      .filter(a=>isActionable(a) && !a.closest('[role="menu"],[role="dialog"],[aria-modal="true"]'));
    let best=null, bestArea=0;
    for (const a of anchors) {
      if (!a.querySelector('img,video')) continue;
      // Preuve d'un diagnostic réel : sans ce filtre, le média choisi pouvait
      // appartenir à un COMMENTAIRE (image jointe à un commentaire) plutôt
      // qu'à la publication elle-même, menant vers la mauvaise page après
      // navigation. N'accepter qu'un média directement rattaché à « post ».
      const art=a.closest('[role="article"]');
      if (art && art!==post && !art.contains(post)) continue;
      const href=a.getAttribute('href')||'';
      if (href) {
        let host='';
        try { host=new URL(href,location.origin).hostname; } catch { host=''; }
        if (!/(?:^|\.)facebook\.com$/i.test(host)) continue;   // jamais suivre un lien externe
      }
      const r=rect(a);
      if (!r || r.width<140 || r.height<140) continue;          // écarte l'avatar et les petites icônes
      const area=r.width*r.height;
      if (area>bestArea) { best=a; bestArea=area; }
    }
    return best;
  }
  // 3.0.1 : repère des « vues » (icône œil), toujours présent en bas à droite
  // du cadre de la publication, aligné avec J'aime / Commenter / Partager —
  // y compris sur les publications 100% texte, sans image ni vidéo jointe.
  // Cliquer dessus navigue vers une AUTRE page Facebook (« Statistiques de la
  // publication »), où les anciennes émojis de réaction (structure antérieure
  // à décembre 2026) restent accessibles.
  const VIEW_STAT = /(?:vues?|views?|vistas?|visualizaciones?|visualizzazioni|aufrufe|visualiza[çc][õo]es)\b|просмотр|مشاهد/i;   // 3.0.28 — \b ne vaut pas pour le cyrillique
  // 3.0.24 — Seconde preuve, indépendante de la page Statistiques, pour la
  // conclusion « 0 réaction ». Relevé en direct (fil de la Page, déc. 2026) :
  // le bouton « Réagir avec J’aime à la publication de … » d'une carte RENDUE
  // porte le nombre de réactions dans son texte visible (« 9 », « 94 ») et un
  // texte VIDE quand la publication n'a aucune réaction. Une carte vidée par
  // Facebook (virtualisation) n'a plus ce bouton du tout : « inconnu ».
  // Lecture seule, aucun clic.
  // 3.0.31 — Relevé en direct (Page « The Queen Is Dead Records ») : certaines
  // Pages n'affichent PAS le nombre de vues sous leurs publications, mais un
  // bouton « See insights and ads » (sans aria-label) qui mène à la MÊME page
  // Statistiques (/content/insights/, barre « Voir qui a réagi », total des
  // réactions). Il sert de second chemin. Anglais vérifié ; autres langues
  // vérifiées au fil des tests en direct.
  const INSIGHTS_STAT = /(?:insights?|stat[ií]sti|estad[ií]stic|статистик|الرؤى|إحصاء|نتائج).{0,25}(?:\bads?\b|pub|anunc|inserzion|werbe|anzeig|реклам|إعلان)|(?:werbe|anzeigen).{0,25}insights?/i;
  const LIKE_BUTTON = /(?:j[’']aime|\blike\b|me gusta|mi piace|gef[äa]llt mir|\bgosto\b|\bcurtir\b|нравится|أعجبني)/i;
  const NOT_LIKE_BUTTON = /(?:comment|comentar|partag|share|compart|condivid|kommentar|teilen|partilh|коммент|поделит|تعليق|مشاركة)/i;
  function feedReactionHint(card) {
    if (!card?.isConnected) return 'inconnu';
    for (const b of card.querySelectorAll('[role="button"][aria-label]')) {
      const a=b.getAttribute('aria-label')||'';
      if (!LIKE_BUTTON.test(a) || NOT_LIKE_BUTTON.test(a)) continue;
      const art=b.closest('[role="article"]');
      if (art && art!==card && !art.contains(card)) continue;          // bouton d'un commentaire
      if (b.closest('[role="dialog"],[aria-modal="true"],[role="menu"]')) continue;
      const t=clean(b.innerText||'');
      if (!t) return 'zero';
      if (/\d/.test(t)) return 'positif';
      return 'inconnu';
    }
    return 'inconnu';
  }
  function findPostStatsOpener(post) {
    // Preuve d'un diagnostic réel : ce bouton a un aria-label VIDE — le
    // nombre de vues n'existe que dans son TEXTE visible (ex. « 6 560 vues
    // 6,6 K »). Chercher aussi sur [role="button"]/[role="link"] directs, pas
    // seulement sur [aria-label]/[title].
    for (const el of post.querySelectorAll('[role="button"],[role="link"],[aria-label],[title]')) {
      const label=el.getAttribute('aria-label') || el.getAttribute('title') || '';
      const own=clean(el.innerText||'');
      const viaInsights=!label && own.length<=45 && INSIGHTS_STAT.test(own);
      if (!viaInsights && !VIEW_STAT.test(label) && !(own.length<=40 && VIEW_STAT.test(own))) continue;
      if (el.closest('[role="menu"],[role="dialog"],[aria-modal="true"]')) continue;
      const art=el.closest('[role="article"]');
      if (art && art!==post && !art.contains(post)) continue;   // vues d'un commentaire, pas de la publication
      const clickable=el.closest('[role="button"],[role="link"],a[href]') || el;
      if (!isActionable(clickable) || isUnsafeTarget(clickable)) continue;   // 3.0.26 — jamais une option de sondage
      const r=rect(clickable);
      // 3.0.37 — Relevé en direct (italien) : « Vedi insight e inserzioni »
      // mesure 162 px ; la limite de 160 px, réglée sur l'anglais (138 px),
      // le refusait. Ce libellé court (≤ 45 caractères, sans aria-label)
      // garde une limite plus large ; le compteur de vues reste à 160 px.
      if (!r || r.width>(viaInsights?360:160) || r.height>60) continue;   // écarte les gros blocs de texte
      return clickable;
    }
    return null;
  }
  // Repère n'ayant PAS permis de trouver l'icône des vues : capture des
  // éléments cliquables proches du bas de la publication (sans déclencher le
  // moindre clic), pour corriger la détection à partir d'un diagnostic réel
  // plutôt qu'en devinant une nouvelle fois à l'aveugle.
  function snapshotFooterArea(post) {
    return Array.from(post.querySelectorAll('[role="button"],[role="link"],a[href]'))
      // Écarter les éléments des commentaires : sans ce filtre, un post très
      // commenté remplissait toute la capture de boutons de commentaires,
      // avant même d'atteindre la rangée J'aime/Commenter/Partager/Vues.
      .filter(el => { const art=el.closest('[role="article"]'); return !art || art===post || art.contains(post); })
      .map(el => ({el, r: rect(el)}))
      .filter(x => x.r && x.r.width>0 && x.r.height>0 && x.r.width<500)
      .sort((a,b)=>b.r.top-a.r.top)
      .slice(0,20)
      .map(x => ({
        tag: x.el.tagName.toLowerCase(), role: x.el.getAttribute('role')||null,
        aria: clean(x.el.getAttribute('aria-label')||'').slice(0,50),
        texte: clean(x.el.innerText||'').slice(0,24),
        w: Math.round(x.r.width), h: Math.round(x.r.height)
      }));
  }
  // 3.0.1 — OUVERTURE D'UNE PUBLICATION, MODÈLE UNIFIÉ.
  // Preuve directe (capture d'écran utilisateur) : cliquer l'image/vidéo
  // d'une publication NAVIGUE vers facebook.com/photo?fbid=…  — ce n'est PAS
  // une fenêtre [role="dialog"] par-dessus le fil, contrairement à l'ancienne
  // hypothèse de la 3.0.0. L'icône des vues navigue de la même façon vers
  // « Statistiques de la publication ». Les DEUX stratégies sont donc une
  // seule et même mécanique : clic → navigation → même page Facebook
  // (émojis de réaction, structure antérieure à décembre 2026, toujours
  // reconnue par semanticOpeners/findReactionOpener) → retour en arrière.
  async function openPostAway(feedPost,stable,id,finder,label,notFoundMessage) {
    // 3.0.9 — Preuve en direct : une publication (partage de lien d'actualité)
    // était SYSTÉMATIQUEMENT ignorée (« Icône des vues introuvable », relevé de
    // bas de page totalement VIDE — aucun bouton J'aime/Commenter/Partager non
    // plus). La carte d'origine (feedPost) restait pourtant « isConnected » tout
    // du long : Facebook peut virtualiser une carte éloignée (vider son contenu)
    // SANS la détacher du DOM. isConnected ne suffit donc pas à savoir si la
    // carte est exploitable. On préfère une résolution fraîche par clé stable
    // (collectPosts ne renvoie que des publications réellement affichées),
    // avec feedPost seulement en repli si aucune correspondance stable n'existe.
    const resolveCard=()=>{
      if (stable) {
        const matches=collectPosts().filter(x=>extractPostKey(x)===stable);
        if (matches.length===1) return matches[0];
      }
      return feedPost?.isConnected ? feedPost : null;
    };
    let card=resolveCard();
    if (!card) throw new Error('La publication a disparu avant l’ouverture. Aucun clic tenté.');
    // Chercher l'ouvreur APRÈS avoir positionné la carte : une publication
    // partiellement hors écran a son icône/média hors viewport, donc
    // introuvable tant qu'elle n'a pas été recentrée.
    card.scrollIntoView({block:'center',inline:'nearest'});
    if (!(await wait(id,280))) return null;
    if (!(await checkPause(id))) return null;
    let opener=finder(card);
    // 3.0.8 — Preuve d'un test en direct : certaines publications affichaient
    // « Icône des vues introuvable » alors que le bouton existait bel et bien
    // (ex. un clic direct sur l'élément trouvé manuellement l'a confirmé,
    // avec un texte « 6 905 vues »). Le vrai problème n'était pas un
    // sélecteur manquant mais la PATIENCE : pour une publication qui vient
    // juste d'être défilée dans le viewport (en particulier plus bas dans le
    // fil, jamais encore rendue), Facebook peut prendre plusieurs secondes à
    // afficher le compteur de vues — le budget de ~1,7 s (3.0.5) était bien
    // trop court. On l'aligne sur la même patience que la page Statistiques
    // (jusqu'à ~14 s), avec un nouveau recentrage périodique.
    // 3.0.13 — Même budget (~14 s) mais sondage toutes les 150 ms au lieu de
    // 350 ms ; recentrage toujours environ toutes les 1,4 s.
    let viewsDeadline=Date.now()+14000;
    let lastRecentre=0, viewsTick=Date.now();
    while (!opener && Date.now()<viewsDeadline) {
      if (document.hidden) viewsDeadline += Date.now()-viewsTick;   // 3.0.18 — voir stabilizedReactionOpener
      viewsTick=Date.now();
      if (!(await checkPause(id))) return null;
      if (Date.now()-lastRecentre>=1400) {
        lastRecentre=Date.now();
        // 3.0.9 — Reprendre une carte fraîche à chaque recentrage (pas
        // seulement repositionner la même carte, potentiellement virtualisée
        // et vidée entre-temps par Facebook sans être détachée du DOM).
        const fresh=resolveCard();
        if (fresh) card=fresh;
        card.scrollIntoView({block:'center',inline:'nearest'});
      }
      if (!(await wait(id,150))) return null;
      opener=finder(card);
    }
    if (!opener) throw new Error(notFoundMessage);
    const startHref=location.href;
    update('running',`${state.current} : ${label}…`);
    state.onPageDetour=true; state.detourAt=Date.now();
    state.detourBackSent=false;
    state.detourReturnHref=startHref;
    // 3.0.6 — Le retour en arrière (history.back()) replace Facebook en
    // haut du fil : sans ceci, chaque publication traitée forçait un
    // re-défilement complet depuis le sommet pour retrouver sa place.
    state.detourScrollY=scrollY;
    state.lastFeedHint=feedReactionHint(card);   // 3.0.24 — lu juste avant le clic, carte rendue
    if (isUnsafeTarget(opener)) { state.onPageDetour=false; throw new Error('Cible refusée : commande de vote ou de modification. Aucun clic tenté.'); }
    if (typeof opener.click==='function') opener.click();
    else opener.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    let changed=false;
    for (let n=0;n<40;n++) {   // ~6,4 s
      if (!(await wait(id,160))) { state.onPageDetour=location.href!==startHref; return null; }
      if (location.href!==startHref) { changed=true; break; }
    }
    if (!changed) {
      state.onPageDetour=false;
      throw new Error('Aucune navigation détectée après le clic. Aucun autre clic tenté.');
    }
    // Stabilisation : exiger la même URL sur deux lectures consécutives
    // (Facebook peut réécrire l'URL plusieurs fois pendant le chargement).
    let previous=null, settled=false;
    for (let n=0;n<40;n++) {
      if (!(await wait(id,160))) return null;   // navigation faite : onPageDetour reste vrai pour revenir au fil
      const now=location.href;
      if (now===previous) { settled=true; break; }
      previous=now;
    }
    if (!settled) {
      state.onPageDetour=false;
      throw new Error('La page ouverte ne s’est pas stabilisée après le clic. Aucun autre clic tenté.');
    }
    return mainArticleOnAwayPage();
  }
  // 3.0.4 — Preuve d'un test en direct (DOM réel, décembre 2026) : sur la
  // page Statistiques, SEULS les commentaires sont enveloppés dans
  // [role="article"] (aria-label traduit, non reconnaissable de façon
  // fiable par mot-clé : « commentaire » peut apparaître n'importe où dans
  // le libellé, pas seulement au début). La publication elle-même n'a,
  // elle, AUCUN rôle "article" distinct sur cette page, et son bloc n'est
  // PAS toujours contenu dans un [role="main"] (la page affiche deux
  // régions [role="main"] dupliquées pour l'accessibilité qui, elles,
  // n'englobent pas forcément le bloc publication+commentaires).
  //
  // 3.0.6 — Preuve d'un test en direct supplémentaire : passer TOUT le
  // document (3.0.4/3.0.5) casse isPollPost(), appelé juste après sur cette
  // même portée. La page Statistiques affiche aussi des graphiques
  // d'audience (role="progressbar", une dizaine de pourcentages) qui
  // déclenchent à tort la détection de sondage — isPollPost(document.body)
  // renvoyait TOUJOURS true sur cette page, donc findReactionOpener()
  // refusait systématiquement de chercher, même quand « Voir qui a réagi »
  // était bel et bien présent et visible (confirmé : l'utilisateur voyait
  // la page Statistiques s'afficher longuement sans jamais cliquer).
  // On localise donc d'abord la barre role="toolbar" de la publication
  // elle-même (jamais celle, sans toolbar, d'un commentaire — voir
  // semanticOpeners), PUIS on ne remonte que jusqu'au premier ancêtre qui
  // ne contient plus aucun graphique : ce conteneur sert de « publication »
  // pour le reste du code (isPollPost compris), au lieu de tout le document.
  // 3.0.13 — Compteur « 0 Réactions » de la page Statistiques (texte court,
  // hors commentaires, hors fenêtres). Lecture seule, aucun clic.
  const ZERO_REACTIONS = /^0\s*(?:r[ée]actions?|reactions?|reacciones?|reazioni|reaktionen|rea[çc][õo]es|реакци[йяи])$/i;
  const ZERO_REACTIONS_MESSAGE = 'Aucune réaction sur cette publication (« 0 réaction » affiché) : rien à inviter.';
  // Parcours des seuls nœuds texte (bien moins coûteux qu'un querySelectorAll
  // sur toute la page). Preuve en direct (page Statistiques réelle) : le
  // nombre et le libellé « Réaction » sont dans deux branches séparées qui ne
  // se rejoignent qu'au 4e ancêtre (textContent « 1Réaction ») — on remonte
  // donc jusqu'à 8 niveaux, tant que le texte reste court (≤ 24 caractères).
  function zeroReactionsShown() {
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    for (let node=walker.nextNode(); node; node=walker.nextNode()) {
      const data=node.data.trim();
      if (!data || data.length>24 || !(clean(data)[0]==='0' || /^r[ée]act|^reacc|^reaz|^reakt|^rea[çc]|^реакц/i.test(data))) continue;
      for (let el=node.parentElement, d=0; el && d<8; el=el.parentElement, d++) {
        const text=clean(el.textContent||'');
        if (text.length>24) break;
        if (!ZERO_REACTIONS.test(text)) continue;
        if (el.closest('[role="article"],[role="dialog"],[role="menu"],[aria-modal="true"]')) break;
        const r=rect(el);
        if (r && r.width>0 && r.height>0) return true;
      }
    }
    return facebookInteractionsZero();
  }
  // 3.0.39 — Relevé en direct (The Unplugged Brains, Reel publié aussi sur
  // Instagram) : la page « Insight sui post con cross-posting » n'a NI barre
  // « qui a réagi » NI total « Reazioni ». Les « 5 Likes » cumulent Facebook
  // et Instagram ; la page précise « Interazioni su Facebook » → « 0 » (les
  // 10 interactions viennent d'Instagram, impossibles à inviter). Zéro
  // interaction sur Facebook implique zéro réaction Facebook : rien à inviter.
  // Seule la page Statistiques est lue (jamais le fil), libellé court exigé.
  function facebookInteractionsZero() {
    if (!/^\/content\/insights\b/.test(location.pathname)) return false;
    const lines=(document.querySelector('[role="main"]')?.innerText || '').split('\n').map(clean).filter(Boolean);
    for (let i=0;i<lines.length-1;i++) {
      const l=lines[i];
      if (l.length>60 || !/facebook/i.test(l) || !/interac|interaz|interakt|взаимодейств|تفاعل/i.test(l)) continue;
      if (lines[i+1]==='0') return true;
    }
    return false;
  }
  // 3.0.40 — Relevé en direct (Radionysos, allemand) : Reel partagé, 0 vue,
  // page Statistiques « Keine Insights verfügbar » avec « -- Interaktionen »
  // (aucune donnée, ni total de réactions ni barre « qui a réagi »). Repère
  // indépendant de la langue : un compteur d'interactions remplacé par « -- ».
  function insightsWithoutData() {
    if (!/^\/content\/insights\b/.test(location.pathname)) return false;
    const lines=(document.querySelector('[role="main"]')?.innerText || '').split('\n').map(clean).filter(Boolean);
    return lines.some(l => l.length<=40 && /^-{2}\s*\S/.test(l) && /interac|interaz|interakt|взаимодейств|تفاعل/i.test(l));
  }
  // 3.0.15 — Total « NRéaction(s) » affiché sur la page Statistiques (même
  // structure que zeroReactionsShown, vérifiée en direct : « 132Réactions »).
  // Affichage seulement ; null si absent ou abrégé (« 1,2 K »).
  function statsPageReactionTotal() {
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    for (let node=walker.nextNode(); node; node=walker.nextNode()) {
      const data=node.data.trim();
      if (!data || data.length>24 || !/^r[ée]act|^reacc|^reaz|^reakt|^rea[çc]|^реакц/i.test(data)) continue;
      for (let el=node.parentElement, d=0; el && d<8; el=el.parentElement, d++) {
        const text=clean(el.textContent||'');
        if (text.length>24) break;
        const m=/^(\d[\d\s\u00a0\u202f.]*)\s*(?:r[ée]actions?|reactions?|reacciones?|reazion[ei]|reaktion(?:en)?|rea[çc][ãa]o|rea[çc][õo]es|реакци[йяи])$/i.exec(text);
        if (!m) continue;
        if (el.closest('[role="article"],[role="dialog"],[role="menu"],[aria-modal="true"]')) break;
        const n=parseInt(m[1].replace(/\D/g,''),10);
        return Number.isFinite(n) ? n : null;
      }
    }
    return null;
  }
  function mainArticleOnAwayPage() {
    // 3.0.35 — Relevé en direct (The Queen Is Dead Records, fil à l'ancien
    // affichage) : juste après l'arrivée sur les Statistiques, les cartes du
    // fil — qui portent ELLES AUSSI une barre « See who reacted to this » —
    // restent un instant dans la page. La première barre trouvée était celle
    // d'une carte du fil, retirée aussitôt : « La publication a disparu
    // pendant le défilement », 3 publications de suite, pause. On préfère
    // désormais la barre voisine des graphiques des Statistiques
    // ([role="progressbar"]), qui appartient à la publication examinée.
    // Mesure en direct : l'aperçu (colonne de gauche, [role="navigation"]) est
    // à 32 niveaux de l'ancêtre commun avec les graphiques. Tant que les
    // graphiques ne sont pas affichés, la page n'est pas prête : aucune barre
    // n'est retenue (attente sans clic), car celles présentes à ce moment
    // peuvent être celles des cartes du fil en cours de retrait.
    const nearStats=tb=>{ for (let c=tb.parentElement,i=0; c && c!==document.body && i<45; c=c.parentElement,i++) if (c.querySelector('[role="progressbar"]')) return true; return false; };
    const bars=Array.from(document.querySelectorAll('[role="toolbar"]')).filter(tb=>WHO_REACTED_TOOLBAR.test(tb.getAttribute('aria-label')||''));
    const onStats=/^\/content\/insights\b/.test(location.pathname);
    const statsReady=!!document.querySelector('[role="progressbar"]');
    // Garde-fou : une page Statistiques sans graphique ne bloque pas plus de 8 s.
    if (onStats && !statsReady && Date.now()-(state.detourAt||0)<8000) return document.body;
    const feedCard=pendingPost?.feedPost;
    const anchor=bars.find(nearStats) || bars.find(tb=>!(feedCard && feedCard.contains(tb)) && !tb.closest('[role="feed"]')) || null;
    if (!anchor) return document.body;          // rien trouvé : aucun opener de toute façon
    // 3.0.34 — Relevé en direct (The Queen Is Dead Records) : sur cette Page,
    // l'aperçu de la publication dans les Statistiques est lui-même un
    // [role="article"] (729 px) qui porte la barre « See who reacted to this ».
    // La portée remontait au-delà de cet article : semanticOpeners prenait
    // alors la barre pour celle d'un commentaire et la refusait (« pictogramme
    // plus identifiable », aucun clic). La portée est désormais l'article le
    // plus extérieur qui contient la barre (les commentaires sont des
    // articles imbriqués DANS celui-ci, jamais l'inverse).
    let outer=null;
    for (let a=anchor.closest('[role="article"]'); a; a=a.parentElement?.closest('[role="article"]') || null) outer=a;
    if (outer) return outer;
    let clean=anchor, cur=anchor.parentElement;
    for (let i=0; i<24 && cur && cur!==document.body; i++) {
      if (cur.querySelector('[role="progressbar"]')) break;   // graphique d'audience : s'arrêter avant
      clean=cur;
      cur=cur.parentElement;
    }
    return clean;
  }
  // 3.0.33 — Relevé en direct (The Queen Is Dead Records) : après le retour,
  // Facebook réécrit l'adresse de la Page sans la barre finale
  // (« …/TheQueenIsDeadRecords » au lieu de « …/TheQueenIsDeadRecords/ »).
  // La comparaison stricte ne reconnaissait pas le fil : pause de sécurité
  // « Retour au fil impossible à confirmer ». On compare désormais la Page
  // (origine + chemin sans barre finale), jamais une page Statistiques.
  function sameFeedPage(a,b) {
    if (a===b) return true;
    try {
      const x=new URL(a), y=new URL(b);
      if (/^\/content\/insights\b/.test(x.pathname)) return false;
      const norm=u=>u.origin+u.pathname.replace(/\/+$/,'').toLowerCase();
      return norm(x)===norm(y);
    } catch { return false; }
  }
  async function closePostAway(id, fast=false) {
    if (!state.onPageDetour) return true;
    const target=state.detourReturnHref;
    const targetScrollY=state.detourScrollY;
    update('running',`${state.current} : retour au fil…`);
    // 3.0.13 — Un retour interrompu (ex. « Suivant » pendant le retour) puis
    // relancé ne doit JAMAIS reculer une seconde fois dans l'historique : on
    // quitterait la Page elle-même.
    if (!sameFeedPage(location.href,target) && !state.detourBackSent) { state.detourBackSent=true; history.back(); }
    // 3.0.9 — Abandon manuel (bouton Suivant) : l'utilisateur veut un retour
    // rapide pour tester le passage de publication en publication, sans
    // attendre la restauration précise du défilement (le parcours défilera
    // de toute façon pour retrouver la publication suivante).
    for (let n=0;n<40;n++) {   // ~6,4 s
      if (!(await wait(id,160))) return false;
      if (sameFeedPage(location.href,target)) {
        state.onPageDetour=false; state.detourReturnHref=null; state.detourScrollY=null;
        // 3.0.6 — Facebook replace la page en haut du fil après un retour
        // en arrière ; on force le défilement à la position d'origine pour
        // éviter de tout re-parcourir depuis le sommet à chaque publication.
        if (!fast && typeof targetScrollY==='number') {
          for (let s=0;s<10;s++) {
            window.scrollTo(0,targetScrollY);
            if (!(await wait(id,180))) return false;
            if (Math.abs(scrollY-targetScrollY)<40) break;
          }
        } else if (fast && typeof targetScrollY==='number') {
          window.scrollTo(0,targetScrollY);   // un seul essai, sans attendre de confirmation
        }
        return true;
      }
    }
    state.onPageDetour=false; state.detourReturnHref=null; state.detourScrollY=null;
    throw new Error('Retour au fil impossible à confirmer après la publication. Vérifie l’onglet, puis clique sur Reprendre.');
  }
  async function openReactions(post,id) {
    if (reactionDialog()) {
      if (pendingPost) pendingPost.awaitingReaction=false;
      return true;
    }
    let existing=foreignModals();
    // Après fermeture manuelle, React peut conserver la modale un instant.
    // Observer brièvement sa disparition avant de déclarer une fenêtre étrangère.
    if (existing.length && !reactionDialog()) {
      for (let settle=0;settle<7;settle++) {
        if (!(await wait(id,160))) return false;
        existing=foreignModals();
        if (!existing.length || reactionDialog()) break;
      }
      if (reactionDialog()) return true;
    }
    // Sur « Reprendre », une fenêtre en chargement peut être encore ouverte.
    // Attendre sa résolution, SANS réactiver le compteur et SANS cliquer dans
    // la fenêtre. Avant le premier clic, une fenêtre déjà présente est refusée.
    // (Notre vue détaillée de publication, déjà ouverte à ce stade, n'est pas
    // une fenêtre étrangère : voir foreignModals().)
    if (existing.length) {
      if (!pendingPost?.awaitingReaction) {
        throw new Error('Une fenêtre Facebook étrangère ou en chargement est déjà ouverte. Ferme-la avant de reprendre.');
      }
      return awaitReactionsAfterClick(id,new Set());
    }
    const oldModals=new Set(visibleModals());
    const stabilized=await stabilizedReactionOpener(post,id);
    if (!stabilized) return false;
    const {opener}=stabilized;
    // Dernier contrôle AU MOMENT du clic : Facebook peut réorganiser le DOM.
    // Aucun élément rattaché à un sondage ou à une commande destructrice
    // n'est autorisé, même s'il ressemble à un emoji calibré.
    const current=stabilized.post;
    const r=rect(opener);
    const hit=r && document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
    if (!r || !isSafeReactionTarget(opener,current) ||
        isUnsafeTarget(hit) || findReactionOpener(current)!==opener) {
      throw new Error('Cible refusée : zone de réaction non sûre ou modifiée. Aucun clic tenté.');
    }
    update('running',`${state.current} : ouverture de la liste des réactions…`);
    if (pendingPost) pendingPost.awaitingReaction=true;
    try {
      const pr=rect(current);
      lastClickInfo={tag:opener.tagName.toLowerCase(),label:snapShape(reactionLabel(opener)),gap:Math.round(pr.right-(r.left+r.right)/2),y:Math.round((r.top+r.bottom)/2-pr.top),
        hit_is_opener:!!hit && (hit===opener||opener.contains(hit)||hit.contains(opener)),hit_tag:hit?.tagName?.toLowerCase(),hit_role:hit?.getAttribute?.('role')||null,
        inside_viewport:inViewport(opener)};
    } catch { lastClickInfo=null; }
    if (typeof opener.click==='function') opener.click();
    else opener.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
    return awaitReactionsAfterClick(id,oldModals);
  }
  async function closeReactions(id) {
    // Le simple fait que reactionDialog() ne reconnaisse plus l'en-tête ne
    // prouve PAS que la fenêtre est fermée. Ne jamais marquer la publication
    // comme achevée tant qu'une modale est toujours visible.
    let root=reactionDialog();
    if (!root && lastReactionDialog && trustedReactionDialogs.has(lastReactionDialog) &&
        visibleModalShell(lastReactionDialog)) root=lastReactionDialog;
    if (!root) {
      if (foreignModals().length) {
        throw new Error('La fenêtre Facebook est encore visible, mais son contenu a changé. Aucun nouveau clic : ferme-la ou reprends après chargement.');
      }
      lastReactionDialog=null;
      return true;
    }
    if (!trustedReactionDialogs.has(root)) {
      throw new Error('Fermeture refusée : la fenêtre n’a pas été identifiée comme liste de réactions.');
    }
    for (let attempt=0;attempt<2;attempt++) {
      const closer=closeButton(root);
      if (!closer) throw new Error('Fenêtre de réactions détectée, mais bouton Fermer introuvable.');
      update('running',`${state.current} : fermeture de la fenêtre de réactions…`);
      closer.click();
      for (let n=0;n<12;n++) {
        if (!(await wait(id,140))) return false;
        // Il faut observer la disparition effective, pas seulement la perte
        // d'un statut « Inviter » ou le remplacement des lignes React.
        if (!visibleModalShell(root)) {
          if (lastReactionDialog===root) lastReactionDialog=null;
          // Une autre modale peut apparaître en fin d'animation : ne pas
          // commencer la publication suivante si elle masque la Page.
          if (foreignModals().length) throw new Error('La fenêtre de réactions a disparu, mais une autre fenêtre Facebook est visible.');
          return true;
        }
      }
      // Facebook peut ignorer un premier clic pendant une animation. Il est
      // sûr de réessayer une seule fois sur CE MÊME bouton Fermer confirmé.
    }
    throw new Error('La liste de réactions est toujours visible après deux tentatives de fermeture. Aucun autre clic.');
  }
  function ensureSamePage() {
    // 3.0.1 : la page /photo ou Statistiques est une AUTRE page Facebook,
    // ouverte et refermée par nous-mêmes (voir openPostAway/closePostAway).
    // Ce n'est pas un changement de Page par l'utilisateur : ne pas interrompre.
    if (state.onPageDetour) return;
    if (pageKeyFromLocation() !== state.pageKey) throw new Error('La Page Facebook a changé. Reviens à la Page de départ pour reprendre.');
  }
  // V2.5 : ne JAMAIS changer d'URL pour chercher les publications.
  // Facebook peut rediriger /<page>/posts vers la Page principale, ce qui
  // détruit le script en cours et empêche la reprise. Chercher le fil dans
  // la Page actuellement ouverte en défilant progressivement.
  function findFeedScroller() {
    const documentScroller = document.scrollingElement || document.documentElement;
    const root = document.querySelector('main,[role="main"]');
    // Quand Facebook utilise un défilement interne, cibler le fil plutôt que
    // la colonne latérale de navigation ou le panneau de l'extension.
    const inside = root ? [root,...root.querySelectorAll('div')].filter(el => {
      if (el.closest('[role="dialog"],[data-fb-reactions-tool]') || !inViewport(el)) return false;
      const r=rect(el);
      return r && r.height>innerHeight*.40 && r.width>300 &&
        el.scrollHeight>el.clientHeight+200 && /auto|scroll/.test(getComputedStyle(el).overflowY);
    }) : [];
    if (documentScroller.scrollHeight>documentScroller.clientHeight+80) return documentScroller;
    return inside.sort((a,b)=>(b.scrollHeight-b.clientHeight)-(a.scrollHeight-a.clientHeight))[0] || documentScroller;
  }
  async function scrollFeed(id, toTop=false) {
    const el = findFeedScroller();
    const before = el.scrollTop;
    const step = Math.max(390, Math.floor(innerHeight*.74));
    el.scrollTop = toTop ? 0 : before + step;
    el.dispatchEvent(new Event('scroll',{bubbles:true}));
    state.scrolls++;
    if (!toTop) state.feedScrolls++;
    if (!(await wait(id,toTop ? 1250 : 1450))) return false;
    return Math.abs(el.scrollTop-before) >= 2;
  }
  async function seekReactionRow(post,stable,id) {
    if (!post?.isConnected) return null;
    const original=rect(post);
    if (!original) return null;
    update('running',`${state.current} : recherche de la rangée de réactions en bas de publication…`);
    // On fait défiler sans cliquer : Facebook peut ne rendre les emojis
    // qu'à l'approche du bas de la publication. Pas de ciblage approximatif.
    if (original.bottom > innerHeight-35 || original.top < 0) {
      post.scrollIntoView({block:'end',inline:'nearest',behavior:'instant'});
      if (!(await wait(id,450))) return null;
    }
    if (!(await checkPause(id))) return null;
    let candidate=post;
    if (!post.isConnected && stable) {
      const matches=collectPosts().filter(x=>extractPostKey(x)===stable);
      candidate=matches.length===1 ? matches[0] : null;
    }
    if (!candidate) return null;
    return findReactionOpener(candidate) ? candidate : null;
  }

  // Distinguer clairement l'historique persistant (informatif) de la
  // déduplication TEMPORAIRE d'une session. Aucun post n'est écarté au seul
  // motif qu'il a été terminé lors d'un précédent parcours.
  function alignToCalibratedPost(anchor) {
    const posts=collectPosts();
    const same=(post)=>post===anchor.post ||
      (anchor.target?.isConnected && post.contains(anchor.target)) ||
      (anchor.post?.isConnected && (post.contains(anchor.post) || anchor.post.contains(post))) ||
      (anchor.stable && extractPostKey(post)===anchor.stable);
    let index=posts.findIndex(same);
    if (index<0) {
      // Facebook peut avoir déplacé ou remplacé la carte entre le clic
      // intercepté et le démarrage. Se rabattre uniquement sur sa position
      // visible, jamais sur une commande trouvée ailleurs sur la Page.
      index=posts.findIndex(post=>{
        const r=rect(post);
        return r && r.left-35<=anchor.x && r.right+35>=anchor.x &&
          r.top-30<=anchor.y && r.bottom+30>=anchor.y;
      });
    }
    if (index<0) {
      // Aucun retour en haut. On écarte seulement les cartes entièrement
      // situées AU-DESSUS du point sélectionné dans le viewport courant.
      for (const post of posts) {
        const r=rect(post);
        if (r && r.bottom < anchor.y-20) { seenPosts.add(postHandle(post)); rememberPost(post); }
      }
      return;
    }
    for (const post of posts.slice(0,index)) { seenPosts.add(postHandle(post)); rememberPost(post); }
  }

  async function runPage(id) {
    if (!state.pageKey) throw new Error('Ouvre la chronologie d’une Page Facebook, et non le fil d’actualité.');
    ensureSamePage();
    // 2.24.9.5 : plus de calibrage obligatoire. Une ancienne calibration éventuelle sert d'indice, sinon détection automatique.
    await loadCalibration(state.pageKey);
    // Lors d'une reprise, ne jamais fermer une fenêtre ouverte pour la publication
    // en cours : on doit la traiter, pas sauter cette publication.
    if (!pendingPost && reactionDialog()) {
      if (!(await closeReactions(id))) return;
    }
    if (!state.pageInitialized) {
      state.pageInitialized = true;
      await loadHistory();
      if (!(await checkPause(id))) return;
      // Le lancement ne déplace PLUS le fil vers le haut. On traite d'abord
      // la publication où l'utilisateur a calibré les réactions, puis celles
      // qui sont plus bas. Les cartes précédentes ne sont hors du parcours
      // QUE parce que l'utilisateur a choisi son point de départ.
      const hadAnchor = !!initialPageAnchor;
      if (initialPageAnchor) {
        alignToCalibratedPost(initialPageAnchor);
        initialPageAnchor=null;
      }
      update('running',(hadAnchor ? 'Départ à la publication calibrée, puis parcours vers les publications suivantes.' : 'Détection automatique des réactions : parcours des publications de la Page.') + ' Chaque nouvelle session recontrôle les publications, indépendamment de l’historique.');
    }
    let idle = 0, visited = 0, missesSinceOpen = 0, scrollsSinceOpen = 0, bootstrapThisRun = 0, consecutiveNoDialog = 0;
    // 3.0.22 — Positions du fil déjà mises en file (contrôle des trous).
    const queuedPositions = new Set(); let maxQueuedPos = 0;
    while (true) {
      if (!(await checkPause(id))) {
        // 3.0.8 — « Suivant » cliqué sans publication en cours à abandonner
        // (ex. pendant un défilement) : rien à faire, on consomme juste le
        // drapeau sans interrompre le parcours. Si une publication était en
        // cours, elle est abandonnée proprement ici (filet de sécurité ;
        // les points de contrôle internes ci-dessous la rattrapent en général
        // avant d'arriver jusqu'ici).
        if (state.skipRequested) {
          if (pendingPost) await abandonCurrentPostForSkip(id);
          else state.skipRequested = false;
          continue;
        }
        return;
      }
      ensureSamePage();
      if (blockedByFacebook(null)) throw new Error('Restriction Facebook détectée. Vérifie l’interface avant de reprendre.');
      if (state.limit > 0 && state.attempts >= state.limit) {
        state.limitReached = true;
        update('done',`Plafond de ${state.limit.toLocaleString('fr-FR')} clics atteint. Clique sur « Reprendre » pour ajouter ${state.batchLimit.toLocaleString('fr-FR')} clics, sans recalibrage ni retour en haut.`);
        return;
      }
      if (++visited > 40000) throw new Error('Arrêt de sécurité : parcours anormalement long.');
      if (pendingPost) {
        const item=pendingPost;
        if (item.rejectAfterForeignDialog) {
          if (foreignModals().length) throw new Error('Ferme d’abord la fenêtre Facebook inattendue (Annuler), puis reprends : cette publication sera ignorée.');
          deferPostWithoutDialog('Fenêtre étrangère détectée : cible interdite pour cette session.');
          continue;
        }
        // 3.0.17 — Preuve par le rapport du 10/12 : sur la page Statistiques,
        // item.post pouvait être document.body (barre de réaction pas encore
        // rendue à l'arrivée). Au tour suivant (relance de la liste, ou
        // Pause → Reprendre), isPollPost(document.body) voyait les graphiques
        // d'audience (« 96,0 % », barres de progression) et déclarait un
        // sondage : publication abandonnée SANS retour au fil, puis faux
        // « Parcours terminé » sur la page Statistiques. Sur cette page, la
        // portée est recalculée, et la page entière n'est jamais examinée
        // (findReactionOpener applique lui-même ce contrôle sur la vraie portée).
        // 3.0.26 — Plus aucun saut de sondage : ses réactions sont traitées.
        if (item.phase !== 'closing') {
          const loadedDialog = reactionDialog();
          if (loadedDialog && item.awaitingReaction) {
            item.awaitingReaction=false;
            if (!item.countedOpen) { state.opens++; item.countedOpen=true; }
          }
          if (!loadedDialog) {
            // 3.0.4 — Preuve d'un test en direct (DOM réel, décembre 2026) :
            // ouvrir le MÉDIA d'une publication mène bien vers facebook.com/photo,
            // mais cette page ne contient JAMAIS le bouton « Voir qui a réagi »
            // (recherche exhaustive, même après plusieurs secondes d'attente,
            // zéro correspondance, zéro [role="toolbar"]). La stratégie « media »
            // est donc une impasse structurelle, pas un simple bug de sélecteur.
            // Seule la page « Statistiques de la publication » (atteinte en
            // cliquant l'icône des vues) contient encore la structure d'origine :
            //   <span role="toolbar" aria-label="Voir qui a réagi">
            //     <div role="button" aria-label="J'aime : 7 personnes">…
            // Donc TOUTES les publications (média ou texte) utilisent désormais
            // la stratégie « stats ». Le choix n'est fait qu'une fois par
            // publication et ne change plus ensuite (y compris après reprise).
            if (item.strategy === undefined) {
              item.strategy = 'stats';
            }
            if (state.onPageDetour && !item.post?.isConnected) {
              // 3.0.17 — Déjà sur la page Statistiques (relance de la liste,
              // reprise) : on recalcule la portée sur place, jamais un nouveau
              // clic depuis une carte du fil (qui écraserait le chemin de retour).
              item.post = mainArticleOnAwayPage();
            }
            if (!state.onPageDetour && item.strategy !== 'direct') {
              try {
                const region = item.strategy === 'media'
                  ? await openPostAway(item.feedPost,item.stable,id,findPostMediaOpener,
                      'ouverture de la publication','Image/vidéo de la publication introuvable. Aucun clic tenté.')
                  : await openPostAway(item.feedPost,item.stable,id,findPostStatsOpener,
                      'ouverture des statistiques de la publication','Icône des vues introuvable. Aucun clic tenté.');
                if (!region) {
                  if (state.skipRequested) { await abandonCurrentPostForSkip(id); continue; }
                  return;
                }
                item.post=region;
                item.feedHint=state.lastFeedHint||'inconnu';
                try { item.statsReactionTotal=statsPageReactionTotal(); } catch { /* affichage seulement */ }
              } catch(error) {
                // 3.0.36 — Secours UNIQUEMENT quand aucun accès aux Statistiques
                // n'existe. Relevé en direct (The Queen Is Dead Records, n° 10) :
                // Reel partagé, « More information about unavailable insights »,
                // ni compteur de vues ni « See insights and ads », mais la barre
                // « See who reacted to this » est dans la carte du fil. Ses
                // réactions sont alors ouvertes depuis le fil (jamais la barre
                // d'un commentaire : mêmes contrôles que partout ailleurs).
                let direct=null;
                if (item.strategy==='stats' && /Icône des vues introuvable/.test(String(error.message||'')) && item.feedPost?.isConnected && !state.onPageDetour) {
                  try { direct=findReactionOpener(item.feedPost); } catch { direct=null; }
                }
                if (direct) {
                  item.strategy='direct';
                  item.post=item.feedPost;
                  logDiagnosis('direct_open', item.key, 'statistiques_indisponibles_barre_dans_le_fil', 'secours_depuis_le_fil', {position:item.pos ?? null});
                } else {
                state.inaccessible++;
                recordForRetry(item.pos, item.key, 'inaccessible');
                let extra={raison:String(error.message||'').slice(0,160)};
                if (item.strategy==='stats' && item.post?.isConnected) {
                  try { extra.bas_de_publication=snapshotFooterArea(item.post); } catch { /* diagnostic facultatif */ }
                }
                logDiagnosis('open_failed',item.key,item.strategy==='media'?'vue_detaillee_introuvable':'statistiques_introuvables',
                  'aucun_clic',extra);
                pendingPost=null;
                update('running',`${state.current} : ouverture impossible. Publication mise de côté (${state.inaccessible}).`);
                continue;
                }
              }
            }
            if (!item.post.isConnected) throw new Error('Publication interrompue introuvable. Arrête et relance une session.');
            update('running',`${state.current} : reprise de l’ouverture des réactions…`);
            try {
              if (!(await openReactions(item.post,id))) {
                if (state.skipRequested) { await abandonCurrentPostForSkip(id); continue; }
                return;
              }
            } catch(error) {
              // 3.0.13 — 0 réaction affichée sur la page Statistiques : rien à
              // inviter. Publication achevée normalement (pas un échec, ne compte
              // pas dans les trois échecs consécutifs qui déclenchent la pause).
              if (error.message===ZERO_REACTIONS_MESSAGE && foreignModals().length===0) {
                if (!(await closePostAway(id))) {
                  if (state.skipRequested) { await abandonCurrentPostForSkip(id); continue; }
                  return;
                }
                // 3.0.25 — Contre-vérification OBLIGATOIRE sur le fil, à chaque
                // publication « 0 » : la carte est recentrée (re-rendue par
                // Facebook) et son bouton J’aime relu, jusqu'à ~5 s.
                // « 0 réaction » n'est retenu que si deux sources indépendantes
                // concordent (Statistiques « 0 » stable 2 s + bouton J’aime du
                // fil vide, avant le clic OU au retour) et qu'AUCUNE lecture ne
                // montre de nombre. Sinon : anomalie signalée, jamais un saut
                // silencieux.
                let after='inconnu', lastRecentre=0;
                const zeroDeadline=Date.now()+5000;
                while (item.stable && Date.now()<zeroDeadline) {
                  const back=collectPosts().filter(x=>extractPostKey(x)===item.stable);
                  if (back.length===1) {
                    after=feedReactionHint(back[0]);
                    if (after!=='inconnu') break;
                    if (Date.now()-lastRecentre>=1000) { lastRecentre=Date.now(); back[0].scrollIntoView({block:'center',inline:'nearest'}); }
                  }
                  if (!(await wait(id,150))) return;
                }
                const before=item.feedHint||'inconnu';
                if (before==='positif' || after==='positif' || (before!=='zero' && after!=='zero')) {
                  const dementi=before==='positif' || after==='positif';
                  logDiagnosis(dementi?'zero_dementi':'zero_non_confirme',item.key,
                    dementi?'fil_affiche_des_reactions':'fil_illisible','aucun_clic',{fil_avant:before,fil_apres:after});
                  deferPostWithoutDialog(dementi
                    ? 'Statistiques affichait 0 réaction mais le fil en affiche : publication NON traitée, signalée.'
                    : 'Statistiques affichait 0 réaction mais le fil n’a pas pu le confirmer : publication NON traitée, signalée.');
                  continue;
                }
                logDiagnosis('no_reactions',item.key,'zero_reaction_affiche','aucun_clic',{fil_avant:item.feedHint||'inconnu',fil_apres:after});
                state.posts++; state.zeroReactions++;
                consecutiveNoDialog=0;
                if (item.stable) await markCompleted(item.stable);
                pendingPost=null;
                update('running',`${state.current} : aucune réaction (0 J’aime), rien à inviter · ${state.zeroReactions} sans réaction sur ${state.posts} publication(s) vérifiée(s).`);
                continue;
              }
              // Aucun dialogue: ce lien n'est pas exploitable. Reprendre sans
              // re-cliquer dessus. Si une fenêtre étrangère quelconque existe, on PAUSE.
              if (foreignModals().length===0 && (
                  /^Aucune fenêtre de réactions après (?:\d+ ms|30 s)\./.test(error.message) ||
                  /^(?:Pictogramme instable|Le pictogramme de réaction n’est plus identifiable|La publication a été remplacée|La publication a disparu)/.test(error.message))) {
                if (!(await closePostAway(id))) {
                  if (state.skipRequested) { await abandonCurrentPostForSkip(id); continue; }
                  return;
                }
                deferPostWithoutDialog(error.message);
                if (++consecutiveNoDialog >= 3) {
                  throw new Error('Trois publications successives dont les réactions restent inaccessibles : parcours mis en pause pour vérifier le calibrage. Ces publications restent NON traitées.');
                }
                continue;
              }
              if (foreignModals().length && !reactionDialog()) item.rejectAfterForeignDialog=true;
              throw error;
            }
          }
          // Seconde lecture du total « NRéactions » : à l'arrivée sur la page
          // Statistiques il n'est parfois pas encore affiché (~1 s mesuré).
          if (state.onPageDetour && item.statsReactionTotal==null) {
            try { item.statsReactionTotal=statsPageReactionTotal(); } catch { /* affichage seulement */ }
          }
          let outcome=await processList(id);
          // Une reprise (plafond, pause) relance processList sur la même
          // liste : on garde le maximum observé, jamais une somme.
          item.reactionsSeen=Math.max(item.reactionsSeen||0,listSeen);
          if (listAnnounced!=null) item.reactionsAnnounced=Math.max(item.reactionsAnnounced||0,listAnnounced);
          if (outcome === 'cancelled' || !(await checkPause(id))) {
            if (state.skipRequested) { await abandonCurrentPostForSkip(id); continue; }
            return;
          }
          if (outcome === 'limit') {
            state.limitReached = true;
            update('done',`Plafond de ${state.limit.toLocaleString('fr-FR')} clics atteint au milieu d’une publication. Clique sur « Reprendre » : la fenêtre actuelle sera terminée avant de passer à la suivante.`);
            return;
          }
          item.phase='closing';
        }
        if (!(await closeReactions(id))) {
          if (state.skipRequested) { await abandonCurrentPostForSkip(id); continue; }
          return;
        }
        if (!(await closePostAway(id))) {
          if (state.skipRequested) { await abandonCurrentPostForSkip(id); continue; }
          return;
        }
        state.posts++;
        try { if (item.feedPost?.isConnected) rememberPost(item.feedPost); } catch { /* facultatif */ }
        state.reactionsSeen+=item.reactionsSeen||0;
        state.reactionsAnnounced+=item.reactionsAnnounced||item.statsReactionTotal||0;
        listSeen=0; listAnnounced=null;
        consecutiveNoDialog=0;
        if (item.stable) await markCompleted(item.stable);
        pendingPost=null;
        update('running',`${state.current} terminée · ${state.posts} publication(s) vérifiée(s) pendant cette session.`);
        continue;
      }
      // Si une autre fenêtre est ouverte, ne pas tenter de cliquer au travers.
      if (foreignModals().length) throw new Error('Une autre fenêtre Facebook est ouverte. Ferme-la, puis reprends.');
      // 3.0.17 — Filet de sécurité : plus aucune publication en cours mais
      // toujours sur une page ouverte par l'extension (Statistiques) → revenir
      // au fil AVANT de chercher la suivante, sinon le fil paraît vide et le
      // parcours se déclare terminé à tort.
      if (state.onPageDetour) {
        logDiagnosis('detour_return','', 'retour_au_fil_sans_publication_en_cours','filet_de_securite');
        if (!(await closePostAway(id, true))) { if (state.skipRequested) continue; return; }
        continue;
      }
      if (/^\/content\/insights\b/.test(location.pathname)) {
        throw new Error('L’onglet est resté sur une page Statistiques alors que le parcours cherchait la publication suivante. Reviens sur le fil de la Page, puis clique sur Reprendre.');
      }
      const posts = collectPosts().filter(p => {
        // 3.0.33 — Preuve en direct (The Queen Is Dead Records) : l'en-tête de
        // la Page (« Music Producer », « Creator Dashboard ») et la colonne
        // latérale (« Ad Choices », « Cookies », grille de photos) étaient pris
        // pour des publications sans position. Ils ne s'ouvraient pas
        // (2 anomalies) et, surtout, leurs liens de photos — les mêmes que
        // ceux des publications récentes — faisaient croire que les
        // publications 1 à 5 étaient déjà traitées : publication sautée sans
        // signalement. Quand le fil numérote ses cartes, seule une carte
        // numérotée est une publication.
        if (postPosition(p)) return true;
        const main=document.querySelector('main,[role="main"]');
        return !(main||document).querySelector('[aria-posinset]');
      });
      // 3.0.22 — Filet de sécurité « zéro publication sautée » : toute carte
      // du fil [aria-posinset] située AVANT la dernière position traitée (ou
      // juste après), affichée, avec sa propre barre d'action, et jamais mise
      // en file, est reprise en priorité, même si la reconnaissance
      // habituelle l'a écartée. Chaque rattrapage est noté dans le rapport.
      if (maxQueuedPos > 0) {
        for (const card of document.querySelectorAll('[aria-posinset]')) {
          const pos = Number(card.getAttribute('aria-posinset'));
          if (!pos || pos > maxQueuedPos + 1 || queuedPositions.has(pos)) continue;
          if (posts.some(p => p === card || card.contains(p) || p.contains(card))) continue;
          const r = rect(card);
          if (!r || r.height < 115 || r.width < 250 || card.closest('[role="dialog"],[aria-modal="true"]')) continue;
          if (!hasOwnEngagementBar(card) || seenPosts.has(postHandle(card)) || alreadyTaken(card)) continue;
          logDiagnosis('position_rescued', postHandle(card), 'carte_du_fil_non_reconnue', 'reprise_prioritaire', {position: pos, indicateurs: postIndicators(card)});
          posts.unshift(card);
        }
      }
      // Amorçage : le fil peut être très loin sous la couverture, les photos
      // et les encarts. Ne pas échouer après un ou deux défilements.
      if (!posts.length && state.opens === 0 && state.skipped === 0 && state.inaccessible === 0) {
        if (bootstrapThisRun >= 15) {
          throw new Error('Aucune publication reconnue après 15 défilements sur la Page, sans rechargement. '+diagnostics()+
            ' Facebook ne présente pas de fil exploitable sur cette vue. Reprendre continue à la position actuelle.');
        }
        logBootstrapScan(bootstrapThisRun+1);
        update('running',`Recherche des publications sous les encarts : défilement ${bootstrapThisRun+1}/15…`);
        const moved = await scrollFeed(id);
        if (!(await checkPause(id))) { if (state.skipRequested) continue; return; }
        if (!document.hidden) { state.bootstrapScrolls++; bootstrapThisRun++; }
        if (!moved && state.bootstrapScrolls >= 3) {
          throw new Error('Fin de page sans publication reconnue. '+diagnostics()+
            ' Reprendre ne renverra pas en haut.');
        }
        continue;
      }
      let chosen = null;
      for (const post of posts) {
        const key = postHandle(post);
        if (seenPosts.has(key)) continue;
        // 3.0.40 — Relevé en direct (Radionysos) : la carte n° 1, redessinée
        // par Facebook après le retour des Statistiques, avait une nouvelle
        // identité et a été traitée une seconde fois. Une position déjà prise
        // en charge n'est jamais reprise (sauf réessai de fin de fil prévu).
        { const hp=postPosition(post); if (hp && handledPositions.has(hp) && !retryingPositions.has(hp)) { seenPosts.add(key); continue; } }
        if (alreadyTaken(post)) {
          // 3.0.33 — Une ressemblance d'identité ne suffit plus à déclarer
          // traitée une position jamais mise en file : seule la file fait foi.
          const ap=postPosition(post);
          if (!ap || handledPositions.has(ap)) { seenPosts.add(key); if (ap) handledPositions.add(ap); continue; }
          logDiagnosis('position_reprise', key, 'identite_commune_position_jamais_traitee', 'traitee_quand_meme', {position: ap});
        }
        chosen = {post,key,stable:extractPostKey(post)};
        break;
      }
      // 3.0.26 — ORDRE STRICT DES POSITIONS. Preuve (rapport 3.0.23, fenêtre
      // étroite, onglet masqué) : positions 2 à 5 puis 7 à 10 jamais mises en
      // file, le parcours ne regardant que les cartes affichées sous ses yeux.
      // Désormais, aucune publication de position N n'est prise tant que
      // toutes les positions 1…N-1 n'ont pas été prises en charge. La position
      // attendue est recherchée (recentrage, défilement vers le haut si
      // besoin) ; introuvable après ~12 essais : ANOMALIE signalée, jamais un
      // saut silencieux.
      {
        let expected=1; while (handledPositions.has(expected)) expected++;
        const present=[...document.querySelectorAll('[aria-posinset]')].map(c=>Number(c.getAttribute('aria-posinset'))).filter(Boolean);
        const chosenPos = chosen ? postPosition(chosen.post) : null;
        const later = present.some(n=>n>expected) || (chosenPos && chosenPos>expected);
        if (later && (!chosen || (chosenPos && chosenPos>expected))) {
          if (seqPos!==expected) { seqPos=expected; seqTries=0; }
          const card=document.querySelector(`[aria-posinset="${expected}"]`);
          const match=posts.find(p=>postPosition(p)===expected) || null;
          if (match) {
            const mk=postHandle(match);
            const retrying=retryingPositions.has(expected);   // 3.0.27 — réessai : déjà vue, reprise volontaire
            // 3.0.33 — Position jamais mise en file : elle est traitée, même si
            // une autre carte partage ses liens (jamais de saut silencieux).
            if (!retrying && handledPositions.has(expected) && (seenPosts.has(mk) || alreadyTaken(match))) { seenPosts.add(mk); handledPositions.add(expected); continue; }
            if (!retrying && !handledPositions.has(expected) && (seenPosts.has(mk) || alreadyTaken(match)))
              logDiagnosis('position_reprise', mk, 'identite_commune_position_jamais_traitee', 'traitee_quand_meme', {position: expected});
            chosen={post:match,key:mk,stable:extractPostKey(match)};
          } else if (seqTries < 12) {
            seqTries++;
            update('running',`Recherche de la publication n° ${expected} (pour n’en sauter aucune)… essai ${seqTries}/12`);
            if (card) card.scrollIntoView({block:'center',inline:'nearest'});
            else {
              const el=findFeedScroller();
              const step=Math.max(390, Math.floor(innerHeight*.74));
              const minPresent=present.length ? Math.min(...present) : 0;
              el.scrollTop = (minPresent && minPresent>expected) ? Math.max(0, el.scrollTop-step) : el.scrollTop+step;
              el.dispatchEvent(new Event('scroll',{bubbles:true}));
            }
            if (!(await wait(id,600))) { if (state.skipRequested) continue; return; }
            continue;
          } else if (card && rect(card) && rect(card).height>=115 && hasOwnEngagementBar(card)
                     && (retryingPositions.has(expected) || (!seenPosts.has(postHandle(card)) && !alreadyTaken(card)))) {
            logDiagnosis('position_rescued', postHandle(card), 'carte_du_fil_non_reconnue', 'reprise_prioritaire', {position: expected, indicateurs: postIndicators(card)});
            chosen={post:card,key:postHandle(card),stable:extractPostKey(card)};
          } else {
            state.failures++;
            recordForRetry(expected, '', 'failures');
            logDiagnosis('position_introuvable','', 'position_du_fil_non_traitee', 'aucun_clic',
              {position: expected, carte_presente: !!card, hauteur: card && rect(card) ? Math.round(rect(card).height) : null});
            handledPositions.add(expected);
            update('running',`Publication n° ${expected} introuvable après 12 essais : signalée en anomalie (${anomalyCount()}).`);
            continue;
          }
        }
      }
      if (chosen) {
        idle = 0;
        const {post,key,stable} = chosen;
        seenPosts.add(key);
        rememberPost(post);
        // Une publication terminée précédemment n'est PAS définitive : de
        // nouvelles personnes peuvent réagir depuis le dernier passage.
        // La mémoire seenPosts empêche les doublons DANS cette session ;
        // l'historique persistent sert uniquement à compter les recontrôles.
        state.current = `Publication ${state.posts+state.inaccessible+state.pollsSkipped+state.failures+1}`;
        lastClickInfo = null;   // 2.26.0 : le dernier clic d'une publication précédente ne doit pas figurer dans le rapport de celle-ci
        if (stable && historyPosts.has(stable)) {
          state.skipped++;
          scrollsSinceOpen=0;
          update('running',`${state.current} : déjà visitée dans le passé, mais réexaminée intégralement (${state.skipped} recontrôle(s)).`);
        }
        // 3.0 : Facebook a déplacé le bouton « Voir qui a réagi » du fil vers
        // la vue détaillée sur une partie des publications (mais pas toutes :
        // certaines l'exposent encore directement). Chaque publication
        // non-sondage est donc mise en file ; le bloc d'ouverture choisit la
        // bonne stratégie (directe ou vue détaillée) avant tout clic.
        clickedElements = new WeakSet();
        // On ne retire cet élément qu'APRES fermeture et traitement. Ainsi,
        // « Reprendre » ne le saute pas si la détection de la fenêtre échoue.
        pendingPost={post,feedPost:post,key,stable,phase:'opening',link:postLink(post),snippet:clean(post.querySelector('[data-ad-preview="message"],[data-ad-comet-preview="message"]')?.innerText || '').slice(0,70)};
        const queuedPos = postPosition(post);
        pendingPost.pos = queuedPos;
        const isRetry = !!queuedPos && retryingPositions.has(queuedPos);
        if (isRetry) failedPosts.delete(key);
        if (queuedPos) {
          // Trou dans les positions : noté pour diagnostic (le filet ci-dessus
          // le rattrape au tour suivant s'il est encore affiché).
          if (!isRetry && maxQueuedPos && queuedPos > maxQueuedPos + 1) {
            const missing = []; for (let m = maxQueuedPos + 1; m < queuedPos && missing.length < 10; m++) if (!queuedPositions.has(m)) missing.push(m);
            if (missing.length) logDiagnosis('position_gap','', 'positions_non_mises_en_file', '', {manquantes: missing, suivante: queuedPos});
          }
          queuedPositions.add(queuedPos); handledPositions.add(queuedPos); maxQueuedPos = Math.max(maxQueuedPos, queuedPos);
        }
        hiddenAutoRetries = 0;
        logDiagnosis('post_start',key,isRetry?'reessai_fin_de_fil':'publication_en_file',stable?'cle_stable':(postIdentities(post).size?'identite_secondaire':'cle_provisoire'),{position:queuedPos});
        missesSinceOpen=0;scrollsSinceOpen=0;
        continue;
      }
      update('running',`Recherche de publications plus anciennes… ${state.posts} terminée(s), ${state.skipped} recontrôlée(s).`);
      logFeedScan(posts);
      const moved = await scrollFeed(id);
      if (!(await checkPause(id))) { if (state.skipRequested) continue; return; }
      // 3.0.18 — Onglet masqué : le fil ne se charge pas ; ne pas compter
      // ces défilements comme des échecs (pas de faux « fin du fil »).
      if (!document.hidden) {
        // 3.0.27 — Seuls les défilements qui font AVANCER le fil comptent
        // comme « défilements sans ouverture » ; une attente en bas du fil
        // n'est jamais une erreur.
        if (moved) { idle = 0; scrollsSinceOpen++; }
        else idle++;
      }
      if (moved && feedEndSince) {
        logDiagnosis('feed_end_resumed','', 'chargement_repris','',{attente_s:Math.round((Date.now()-feedEndSince)/1000)});
        feedEndSince = 0;
      }
      // En l'absence de réactions reconnues malgré des publications, conserver
      // un plafond de défilements, sans rejeter les zones d'en-tête de la Page.
      if (state.opens === 0 && state.posts === 0 && state.skipped === 0 && scrollsSinceOpen >= 8) {
        throw new Error('Publications présentes, mais aucune réaction ouverte après 8 défilements. '+diagnostics());
      }
      if (scrollsSinceOpen >= 12) {
        throw new Error('Douze défilements consécutifs sans ouverture de réactions : parcours arrêté.');
      }
      if (idle >= 6) {
        if (state.posts+state.skipped+state.inaccessible+state.pollsSkipped+state.failures === 0) {
          throw new Error('Aucune publication détectée. Ouvre la section Publications de ta Page, puis reprends.');
        }
        // 3.0.27 — Réessai, une seule fois, de chaque publication mise de
        // côté (anomalie) : on remonte jusqu'à elle grâce à l'ordre strict
        // des positions. Réussie, son anomalie disparaît ; échouée de
        // nouveau, l'anomalie reste.
        const toRetry = retryRecords.filter(r=>!r.retried);
        if (toRetry.length) {
          for (const r of toRetry) {
            r.retried = true;
            handledPositions.delete(r.pos);
            retryingPositions.add(r.pos);
            if (r.key) failedPosts.delete(r.key);
            if (r.counter==='inaccessible') state.inaccessible=Math.max(0,state.inaccessible-1);
            else state.failures=Math.max(0,state.failures-1);
          }
          logDiagnosis('retry_start','', 'reessai_des_anomalies','',{positions:toRetry.map(r=>r.pos)});
          update('running',`Bas du fil : nouvel essai de ${toRetry.length} publication(s) mise(s) de côté (positions ${toRetry.map(r=>r.pos).join(', ')})…`);
          idle = 0; scrollsSinceOpen = 0;
          continue;
        }
        // 3.0.27 — Plus de « Parcours terminé » automatique : une fin déclarée
        // trop tôt (chargement lent, souci réseau) passerait pour un succès.
        // On indique la position la plus ancienne atteinte et on réessaie de
        // charger la suite, sans limite et sans se bloquer.
        let lastPos = 0; for (const n of handledPositions) lastPos = Math.max(lastPos, n);
        if (!feedEndSince) {
          feedEndSince = Date.now();
          logDiagnosis('feed_end_wait','', 'plus_de_publication_chargee','',{derniere_position:lastPos||null, anomalies:anomalyCount()});
        }
        const waited = Math.round((Date.now()-feedEndSince)/1000);
        update('running',`Publication la plus ancienne atteinte pour l’instant : n° ${lastPos||'?'}. Facebook ne charge rien de plus ancien : nouvel essai toutes les 10 s (attente ${waited} s). ${state.posts} publication(s) achevée(s), ${anomalyCount()} anomalie(s), ${state.reactionsSeen.toLocaleString('fr-FR')} réaction(s) analysée(s). Tu peux arrêter à tout moment.`);
        const el = findFeedScroller();
        el.scrollTop = Math.max(0, el.scrollTop - Math.floor(innerHeight*.6));
        el.dispatchEvent(new Event('scroll',{bubbles:true}));
        if (!(await wait(id,900))) { if (state.skipRequested) continue; return; }
        el.scrollTop = el.scrollHeight;
        el.dispatchEvent(new Event('scroll',{bubbles:true}));
        if (!(await wait(id,9000))) { if (state.skipRequested) continue; return; }
        idle = 5;
        continue;
      }
    }
  }
  async function runManual(id) {
    const outcome = await processList(id);
    if (outcome === 'cancelled' || !(await checkPause(id))) return;
    if (outcome === 'limit') update('done',`Maximum de ${state.limit} clic(s) atteint.`);
    else update('done', `Liste entièrement parcourue : ${listSeen.toLocaleString('fr-FR')} réaction(s) analysée(s).`);
  }
  // Affichage seulement : explication claire + action suivante.
  // state.pauseReason conserve le message technique d'origine (certains tests de texte en dépendent).
  const PAUSE_HELP = [
    [/Zone de défilement des réactions perdue/i, 'La liste des réactions n’est plus détectée (Facebook a probablement rechargé la fenêtre).', 'Vérifie qu’elle est toujours ouverte, puis clique sur Reprendre.'],
    [/Fenêtre de réactions introuvable/i, 'La fenêtre des réactions n’est pas ouverte.', 'Ouvre-la en cliquant sur un emoji de réaction, puis clique sur Reprendre.'],
    [/impossible de confirmer que toutes les réactions/i, 'La fenêtre est ouverte, mais l’onglet « Toutes » n’est pas confirmé.', 'Sélectionne « Toutes » toi-même, puis clique sur Reprendre.'],
    [/Fenêtre non reconnue après sélection/i, 'La fenêtre a changé après la sélection de « Toutes ».', 'Vérifie son contenu, puis clique sur Reprendre.'],
    [/trop d’itérations/i, 'Arrêt de sécurité : trop d’étapes sur une même liste.', 'Clique sur Arrêter, puis relance un parcours.'],
    [/Fenêtre de réactions non visible pendant le traitement/i, 'La fenêtre des réactions a disparu pendant le traitement.', 'Rouvre-la, puis clique sur Reprendre.'],
    [/(?:semble limiter les invitations|Restriction Facebook)/i, 'Facebook semble limiter les invitations.', 'Vérifie l’écran Facebook et patiente avant de reprendre : insister peut prolonger la restriction.'],
    [/Trois clics sans confirmation visuelle/i, 'Trois invitations de suite n’ont pas été confirmées visuellement.', 'Vérifie la liste (connexion lente ? limite Facebook ?), puis clique sur Reprendre ou Arrêter.'],
    [/fenêtre de badges/i, 'Une fenêtre de badges s’est ouverte à la place des réactions.', 'Ferme-la, vérifie l’emoji calibré, puis clique sur Reprendre.'],
    [/Aucune fenêtre de réactions après/i, 'Aucune fenêtre ne s’est ouverte après le clic sur l’emoji.', 'Vérifie le calibrage, puis clique sur Reprendre.'],
    [/contenu n’a pas été reconnu après 30 s/i, 'La fenêtre s’est ouverte, mais son contenu n’est pas reconnu.', 'Ferme-la si besoin, puis clique sur Reprendre.'],
    [/(?:fenêtre Facebook étrangère|Ferme d’abord la fenêtre|Une autre fenêtre Facebook est ouverte)/i, 'Une autre fenêtre Facebook est ouverte.', 'Ferme-la avec sa croix, puis clique sur Reprendre.'],
    [/La Page Facebook a changé/i, 'Tu as quitté la Page de départ.', 'Reviens sur cette Page, puis clique sur Reprendre.'],
    [/Calibrage nécessaire/i, 'Ancien message de calibrage.', 'Clique sur « Lancer les invitations sur la Page » : aucun calibrage n’est plus nécessaire.'],
    [/Trois publications successives dont les réactions/i, 'Plusieurs publications de suite n’ont pas pu ouvrir leurs réactions.', 'Vérifie le calibrage, puis clique sur Reprendre ou Arrêter.'],
    [/(?:12 publications reconnues|18 publications successives|aucune réaction ouverte après|Douze défilements|Aucune publication détectée|Aucune publication reconnue|Fin de page sans publication)/i, 'Aucune liste de réactions n’a pu être ouverte.', 'Vérifie le calibrage et la section Publications de ta Page, puis relance.'],
    [/(?:toujours visible après deux tentatives|bouton Fermer introuvable|encore visible, mais son contenu|Fermeture refusée|a disparu, mais une autre)/i, 'La fenêtre des réactions ne se ferme pas correctement.', 'Ferme-la avec sa croix, puis clique sur Reprendre.']
  ];
  function explainPause(message) {
    const text = String(message || '');
    for (const [pattern, what, next] of PAUSE_HELP) if (pattern.test(text)) return `${what} ${next}`;
    return `${text} Vérifie l’écran Facebook, puis clique sur Reprendre ou Arrêter.`;
  }
  let hiddenAutoRetries = 0;   // 3.0.23 — remis à zéro à chaque nouvelle publication
  function launchWorker(id) {
    if (state.workerActive) { pendingRunId = id; return; }
    pendingRunId = 0;
    state.workerActive = true;
    (state.mode === 'page' ? runPage(id) : runManual(id)).catch(error => {
      if (id === state.runId && !state.cancel) {
        const reason = error.message || String(error);
        // 3.0.23 — Preuve (rapport 3.0.22) : une fenêtre (Claude) posée sur
        // Chrome a mis le parcours en pause. Windows signale alors la page
        // comme masquée ; Facebook n'y affiche plus rien de neuf et une étape
        // échoue. Toute pause de sécurité est désormais journalisée avec sa
        // cause. Si l'échec survient page masquée (ou juste au retour), on
        // n'interrompt PAS le parcours : il reprend seul, sur la même
        // publication, dès que la page est de nouveau visible (3 fois au plus
        // par publication). Les vraies alertes restent des pauses.
        const hiddenRelated = document.hidden || Date.now() - lastHiddenChange < 6000;
        const realAlert = /(?:semble limiter|Restriction Facebook|Trois clics sans confirmation|fenêtre Facebook étrangère|Ferme d’abord la fenêtre|autre fenêtre Facebook|La Page Facebook a changé|trop d’itérations)/i.test(reason);
        logDiagnosis('safety_pause', pendingPost?.key || '', 'pause_de_securite', hiddenRelated ? 'page_masquee' : 'page_visible', {raison: reason.slice(0,180), reprise_auto: hiddenRelated && !realAlert && hiddenAutoRetries < 3});
        if (state.mode === 'page' && hiddenRelated && !realAlert && hiddenAutoRetries < 3) {
          hiddenAutoRetries++;
          update('running', 'Page masquée par une autre fenêtre : reprise automatique dès qu’elle est de nouveau visible…');
          (async () => {
            while (document.hidden && id === state.runId && !state.cancel) await sleep(500);
            await sleep(1200);
            if (id === state.runId && !state.cancel && state.phase === 'running' && !state.workerActive) launchWorker(id);
          })();
          return;
        }
        state.paused = true; state.pauseReason = reason;
        update('paused',`Pause de sécurité : ${explainPause(state.pauseReason)}`);
      }
    }).finally(() => {
      state.workerActive = false;
      if (pendingRunId === state.runId && state.phase === 'running') launchWorker(pendingRunId);
    });
  }
  async function start(mode,options) {
    if (['running','paused','calibrating'].includes(state.phase)) return own();
    if (!['manual','page'].includes(mode) || !options || !Number.isInteger(options.delay) || options.delay < 1000 || options.delay > 30000) {
      update('error','Délai ou mode invalide.'); return own();
    }
    const limit = mode === 'page' ? options.pageLimit : options.limit;
    if (!Number.isInteger(limit) || limit < 0 || limit > 100000) {
      update('error','Plafond invalide.'); return own();
    }
    const pageKey = mode === 'page' ? pageKeyFromLocation() : '';
    if (mode === 'page' && !pageKey) {
      update('error','Ouvre la chronologie d’une Page Facebook, pas le fil d’actualité ni Business Suite.'); return own();
    }
    // Le calibrage est un PREALABLE, jamais une exception qui bloque
    // le traitement dans un état « paused » impossible à débloquer.
    if (mode==='page') {
      const ready=await loadCalibration(pageKey);
      if (options.forceCalibration === true) {
        state.mode='page'; state.pageKey=pageKey; state.limit=limit;
        return startCalibration({autoStartOptions:{...options,forceCalibration:false}});
      }
      // 2.24.9 : plus de calibrage obligatoire. Détection automatique du bouton de réactions.
      if (!ready) scanCalibration={rightGap:0,tag:null,auto:true};
    }
    state.mode = mode; state.attempts=0; state.confirmed=0; state.verifying=false; state.scrolls=0;
    state.posts=0; state.skipped=0; state.pollsSkipped=0; state.securitySkipped=0; state.inaccessible=0; state.visibleUnrecognized=0; state.noReactionEvidence=0; state.zeroReactions=0; state.reactionsSeen=0; state.reactionsAnnounced=0; state.hiddenMs=0; shortfallPosts=0; skippedPosts.length=0; state.failures=0; state.opens=0; state.feedScrolls=0; state.current=''; state.manualSkips=0; state.skipRequested=false;
    diagnosisLog=[]; snapshotsTaken=0; lastClickInfo=null; feedScansLogged=0;
    state.historyCount=0; state.delay=options.delay; state.limit=limit;
    state.batchLimit=mode === 'page' ? limit : 0; state.limitReached=false;
    state.pageKey=pageKey; state.pageInitialized=false; state.bootstrapScrolls=0;
    state.cancel=false; state.paused=false; state.pauseReason='';
    clickedElements=new WeakSet(); seenPosts=new Set(); seenIdentities=new Set(); handledPositions=new Set(); seqPos=0; seqTries=0; retryRecords=[]; retryingPositions=new Set(); feedEndSince=0; historyPosts=new Set();
    initialPageAnchor=mode==='page' ? (options.startAnchor || null) : null;
    temporaryHandles=new WeakMap(); nextTemporaryHandle=0;
    lastReactionDialog=null; pendingPost=null; failedPosts=new Set(); lastFailedReason='';
    const id=++state.runId;
    installOverlay();
    update('running',mode === 'page' ? 'Repérage des publications de la Page…' : 'Recherche de la fenêtre des réactions…');
    launchWorker(id);
    return own();
  }
  async function resetHistory() {
    if (state.phase === 'running' || state.phase === 'paused') throw new Error('Arrête le traitement avant de réinitialiser l’historique.');
    const pageKey = pageKeyFromLocation();
    if (!pageKey) throw new Error('Ouvre la Page Facebook concernée.');
    await chrome.storage.local.remove(historyStoreKey(pageKey));
    if (pageKey === state.pageKey) { historyPosts.clear(); state.historyCount=0; }
    return {cleared:true};
  }
  // 3.0.30 — Pilotage automatisé pour les tests. DÉSACTIVÉ par défaut : il ne
  // répond que si l'utilisateur a coché « Autoriser le pilotage automatisé »
  // dans la fenêtre de l'extension (valable 2 h). Commandes reçues par
  // window.postMessage depuis la page elle-même ; plafond forcé de 1 à 10
  // invitations par lancement ; aucune autre action que celles de la fenêtre.
  const AUTOMATION_KEY='tqAutomationUntil';
  window.addEventListener('message', async ev => {
    if (ev.source!==window) return;
    const m=ev.data;
    if (!m || m.tqidr!=='cmd' || typeof m.cmd!=='string') return;
    const reply=payload => { try { window.postMessage({tqidr:'reply', id:m.id, ...payload}, location.origin); } catch { /* sans effet */ } };
    let until=0;
    try { until=Number((await chrome.storage.local.get(AUTOMATION_KEY))[AUTOMATION_KEY])||0; } catch { until=0; }
    if (!(until>Date.now())) { reply({error:'pilotage_desactive'}); return; }
    try {
      switch(m.cmd) {
        case 'status': reply({status:own()}); break;
        case 'diag': reply({diag:safeDiagnosisReport()}); break;
        case 'start': {
          const mode=m.mode==='page' ? 'page' : 'manual';
          const limit=Number.isInteger(m.limit) && m.limit>=1 && m.limit<=10 ? m.limit : 1;
          reply({status:await start(mode,{delay:2500, limit, pageLimit:limit})});
          break;
        }
        case 'stop': reply({status:stop()}); break;
        case 'skip': skipButton?.click(); reply({status:own()}); break;
        case 'lang':
          if (window.TQ_I18N?.languages?.includes(m.lang)) await window.TQ_I18N.save(m.lang);
          reply({lang:window.TQ_I18N?.lang||'fr'});
          break;
        default: reply({error:'commande_inconnue'});
      }
    } catch(e) { reply({error:String(e?.message||e)}); }
  });
  chrome.runtime.onMessage.addListener((message,_sender,sendResponse) => {
    switch(message?.type) {
      case 'PING': case 'GET_STATUS': sendResponse(own()); break;
      case 'GET_DIAGNOSTICS': sendResponse(safeDiagnosisReport()); break;
      case 'START': start(message.mode || 'manual',message.options).then(sendResponse).catch(e=>sendResponse({error:e.message})); return true;
      case 'PAUSE': sendResponse(pause()); break;
      case 'RESUME': sendResponse(resume()); break;
      case 'CONTINUE_LIMIT': sendResponse(continueAfterLimit()); break;
      case 'STOP': sendResponse(stop()); break;
      case 'CALIBRATE': sendResponse(startCalibration()); break;
      case 'RESET_HISTORY': resetHistory().then(sendResponse).catch(e=>sendResponse({error:e.message})); return true;
      default: sendResponse(own());
    }
    return false;
  });
})();
