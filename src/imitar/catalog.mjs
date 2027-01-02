// The standalone HTML export omits the public directory containing the model and narration.
export function imitarLink() {
  return location.protocol === 'file:' || document.body.hasAttribute('data-pacote') ? '' : '<a class="imitar-link" href="?jogo=mestre-mandou">Mestre Mandou</a>';
}
