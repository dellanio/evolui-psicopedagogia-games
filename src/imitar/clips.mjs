const gestures = ['ClapSlow', 'TouchNose', 'RaiseArms', 'StompFoot', 'PickUpToy'];

export function clipFor(step) {
  if (step === 'complete') return 'Celebrate';
  if (step === 'incomplete') return 'Goodbye';
  return gestures[step];
}
