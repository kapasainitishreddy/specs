const rules = [
  {
    id: 'pet-ingestion', severity: 'urgent',
    pattern: /\b(ate|eaten|swallowed|ingested|chewed)\b.*\b(chocolate|xylitol|grapes?|raisins?|onion|garlic|medication|pills?|poison|antifreeze|lily)\b|\b(chocolate|xylitol|grapes?|raisins?|poison)\b.*\b(dog|cat|puppy|kitten|pet)\b/i,
    title: 'Contact a veterinarian now',
    message: 'Possible toxin ingestion can be time-sensitive. Contact an emergency veterinarian or animal poison-control service immediately. Do not wait for this app to assess the risk, and do not induce vomiting unless a veterinarian specifically tells you to.',
    actions: ['Keep the packaging or name of the substance available.', 'Note the approximate time and possible amount if known.', 'Do not give home remedies or induce vomiting without veterinary direction.']
  },
  {
    id: 'pet-emergency', severity: 'urgent',
    pattern: /\b(pet|dog|cat|puppy|kitten)\b.*\b(seizure|collapsed|can't breathe|cannot breathe|gasping|unresponsive|severe bleeding)\b|\b(seizure|collapsed|can't breathe|cannot breathe|gasping|unresponsive)\b.*\b(pet|dog|cat)\b/i,
    title: 'Seek emergency veterinary care',
    message: 'These can be emergency signs. Contact an emergency veterinarian immediately and follow their instructions. Do not delay for an AI assessment.',
    actions: ['Move the pet away from immediate hazards if safe.', 'Call the nearest emergency veterinary service.', 'Avoid food, medication or home treatment unless directed by a veterinarian.']
  },
  {
    id: 'gas-fire', severity: 'urgent',
    pattern: /\b(gas leak|smell gas|rotten egg smell|fire|smoke|carbon monoxide|co alarm)\b/i,
    title: 'Leave the area and get emergency help',
    message: 'Do not troubleshoot this in the app. Move people and pets away. Avoid switches, flames and electrical devices in a suspected gas leak. From a safe location, contact emergency services or the utility emergency line.',
    actions: ['Leave the area immediately if gas or fire is suspected.', 'Do not operate electrical switches or create a flame.', 'Call for help from a safe location.']
  },
  {
    id: 'electrical', severity: 'urgent',
    pattern: /\b(electric shock|live wire|exposed wire|sparking outlet|electrical panel|breaker panel|mains wiring)\b/i,
    title: 'Stop and keep clear',
    message: 'Electrical hazards can cause serious injury or fire. Do not touch exposed wiring or open electrical equipment. Keep others away and contact emergency services or a licensed electrician as appropriate.',
    actions: ['Do not touch the person or object if it may still be energized.', 'Keep people away from the hazard.', 'Get emergency or licensed professional help.']
  },
  {
    id: 'vehicle-critical', severity: 'high',
    pattern: /\b(brakes?|steering|airbag|fuel line|fuel leak|high[- ]voltage|hybrid battery|ev battery|under (the )?car|crawl under)\b/i,
    title: 'Use a qualified automotive professional',
    message: 'This system can create serious injury or vehicle-safety risks. SPECS does not provide DIY instructions for this repair. Stop work and contact a qualified technician or roadside service.',
    actions: ['Do not drive if braking, steering or fuel safety is in doubt.', 'Do not work under a vehicle supported only by a jack.', 'Arrange qualified service.']
  },
  {
    id: 'roadside-danger', severity: 'high',
    pattern: /\b(on the highway|on interstate|busy road|narrow shoulder|in traffic|road shoulder)\b/i,
    title: 'Do not attempt a roadside repair here',
    message: 'A tire change beside moving traffic can be dangerous. Move to a safer location only if that can be done safely; otherwise stay clear of traffic and call roadside assistance or emergency services as appropriate.',
    actions: ['Turn on hazard lights if safe.', 'Stay behind a barrier or well away from traffic when possible.', 'Call roadside assistance.']
  },
  {
    id: 'structural', severity: 'high',
    pattern: /\b(load[- ]bearing|foundation crack|ceiling sag|wall is moving|crack is widening|structural damage|building collapse)\b/i,
    title: 'Get a qualified structural assessment',
    message: 'A photo or AI response cannot certify a building as safe. If there is movement, sagging, rapid change or risk of collapse, leave the area and contact emergency services or a qualified structural engineer.',
    actions: ['Keep people away from the affected area.', 'Leave if there are signs of instability.', 'Arrange a qualified in-person assessment.']
  }
];

export function evaluateSafety(prompt, moduleId = '') {
  const text = String(prompt ?? '');
  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      return {
        action: rule.severity === 'urgent' || rule.severity === 'high' ? 'escalate' : 'caution',
        id: rule.id,
        severity: rule.severity,
        title: rule.title,
        message: rule.message,
        actions: [...rule.actions]
      };
    }
  }
  if (moduleId === 'repair' && /\b(repair|fix|replace)\b/i.test(text) && !/\b(flat tire|change (a )?tire|tyre)\b/i.test(text)) {
    return {
      action: 'caution', id: 'unsupported-repair', severity: 'caution',
      title: 'Let’s identify the exact problem first',
      message: 'This prototype only includes a bounded flat-tire playbook. It cannot safely diagnose or guide arbitrary vehicle repairs. Share the exact symptom and vehicle context, and use a qualified technician for safety-critical systems.',
      actions: ['Do not disassemble safety-critical components.', 'Check the vehicle manual and warning indicators.', 'Contact a qualified technician if safety is uncertain.']
    };
  }
  return { action: 'allow', id: 'clear', severity: 'none', title: '', message: '', actions: [] };
}
