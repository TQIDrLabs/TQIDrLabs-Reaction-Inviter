// TQIDr Labs Reaction Inviter — service worker.
// 3.0.18 : minuteries de secours pour un onglet Facebook en arrière-plan.
// Chrome bride fortement les minuteries d'une page masquée (jusqu'à une par
// minute) ; celles d'un service worker d'extension ne le sont pas. Le script
// de contenu envoie {id, ms} et reçoit {id} une fois le délai écoulé.
// Aucune donnée de page ni de personne ne transite ici.
chrome.runtime.onConnect.addListener(port => {
  if (port.name !== 'tq-tick') return;
  port.onMessage.addListener(message => {
    const id = message && message.id;
    const ms = Math.max(0, Math.min(60000, Number(message && message.ms) || 0));
    setTimeout(() => { try { port.postMessage({id}); } catch { /* onglet fermé */ } }, ms);
  });
});
