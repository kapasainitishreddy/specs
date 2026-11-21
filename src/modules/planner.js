export const MODULES = [
  { id: 'communicate', label: 'Communicate', short: 'COMM', icon: '◌', description: 'Captions, speech and accessible communication.' },
  { id: 'repair', label: 'Repair', short: 'FIX', icon: '⌁', description: 'Bounded, safety-first repair guidance.' },
  { id: 'everyday', label: 'Everyday', short: 'DAY', icon: '⌂', description: 'Household tasks and practical routines.' },
  { id: 'companion', label: 'Companion', short: 'CARE', icon: '♡', description: 'Pet-care routines and escalation cues.' },
  { id: 'inspect', label: 'Inspect', short: 'LOOK', icon: '⌖', description: 'Document what you see without overclaiming.' },
  { id: 'learn', label: 'Learn', short: 'LAB', icon: '✳', description: 'Explore causes, forces and systems.' }
];

const SCENARIOS = {
  'tire-change': {
    id: 'tire-change', moduleId: 'repair', title: 'Change a flat tire',
    subtitle: 'A bounded checklist for a safe, stationary tire change.',
    duration: '20–40 min', difficulty: 'Careful',
    notice: 'Only continue in a safe, level location away from moving traffic. If the vehicle is unstable or the location is unsafe, call roadside assistance.',
    steps: [
      { title: 'Get to a safe place', detail: 'Move completely away from traffic if it is safe to do so. Choose firm, level ground. Turn on hazard lights. Do not attempt a roadside change on a narrow shoulder or in moving traffic.', check: 'The vehicle is stationary on firm, level ground and away from traffic.' },
      { title: 'Secure the vehicle', detail: 'Shift an automatic vehicle into Park (or the appropriate gear for a manual), apply the parking brake, and use wheel chocks if available. Keep passengers away from the work area.', check: 'The vehicle is secured and cannot roll.' },
      { title: 'Gather the correct equipment', detail: 'Use the spare, jack and lug wrench specified for this vehicle. Read the owner’s manual for the exact jack point. Do not guess a lifting point.', check: 'The manual, correct jack, wrench and spare are available.' },
      { title: 'Loosen the wheel fasteners', detail: 'Before lifting, loosen the fasteners slightly while the tire is still on the ground. Do not remove them yet. If a fastener will not move, do not use an unstable extension or improvised tool.', check: 'Fasteners are loosened slightly without removing them.' },
      { title: 'Lift only at the specified jack point', detail: 'Position the jack exactly as the owner’s manual shows and raise only enough to clear the tire. Never put any part of your body under a vehicle supported only by a jack. If the jack tilts or the vehicle shifts, stop and move clear.', check: 'The vehicle is stable and the flat tire is just clear of the ground.' },
      { title: 'Fit the spare and hand-start fasteners', detail: 'Remove the flat wheel, fit the spare, and hand-start every fastener. Tighten in the sequence specified by the vehicle maker. Lower the vehicle carefully.', check: 'The spare is seated and all fasteners are hand-started.' },
      { title: 'Torque and arrange inspection', detail: 'Use a calibrated torque wrench and the manufacturer’s exact torque specification. If you do not have the correct specification or tool, arrange professional tightening before normal driving. Follow the manual’s spare-tire speed and distance limits.', check: 'Fasteners are torqued to the vehicle specification and the flat tire is scheduled for repair/replacement.' }
    ]
  },
  'laundry-sort': {
    id: 'laundry-sort', moduleId: 'everyday', title: 'Sort and start a laundry load',
    subtitle: 'A simple sequence that protects clothes and the machine.',
    duration: '5–10 min setup', difficulty: 'Easy',
    notice: 'Garment care labels and your machine manual take priority over generic advice.',
    steps: [
      { title: 'Read care labels', detail: 'Check each garment for wash temperature, hand-wash, dry-clean and drying restrictions. Set aside anything that requires special care.', check: 'Special-care items are separated.' },
      { title: 'Separate the load', detail: 'Separate whites, darks and strongly dyed items. Keep lint-producing towels away from lint-sensitive fabrics. Do not overload the drum.', check: 'The load is grouped by color and fabric needs.' },
      { title: 'Prepare garments', detail: 'Empty pockets, close zippers, fasten hooks and turn delicate or printed garments inside out when the care label allows.', check: 'Pockets are empty and fasteners are secured.' },
      { title: 'Choose the cycle', detail: 'Select the temperature and cycle that match the care labels and machine guidance. When unsure, choose the gentler compatible option.', check: 'Cycle and temperature match the garment labels.' },
      { title: 'Dose detergent', detail: 'Use the detergent label and machine guidance for the load size and soil level. Do not assume more detergent cleans better.', check: 'The correct detergent amount is added.' },
      { title: 'Start and finish safely', detail: 'Start the cycle. When finished, remove items promptly, dry according to labels, and clean the lint filter before using a dryer.', check: 'The cycle is running and the next safe step is clear.' }
    ]
  },
  'bicycle-chain': {
    id: 'bicycle-chain', moduleId: 'repair', title: 'Reseat a slipped bicycle chain',
    subtitle: 'A stationary-bike checklist for a simple chain slip.',
    duration: '5–15 min', difficulty: 'Careful',
    notice: 'Work with the bicycle stationary and stable. Keep fingers clear of chainrings, sprockets and pinch points. Do not ride until the chain runs smoothly and the brakes and wheels are checked.',
    steps: [
      { title: 'Stabilize the bicycle', detail: 'Move away from traffic. Use a repair stand if available, or position the bicycle securely so it cannot roll or fall. Do not work while riding or while another person pedals.', check: 'The bicycle is stationary and stable.' },
      { title: 'Inspect before touching', detail: 'Look for a bent link, damaged tooth, twisted derailleur or trapped clothing. If a link is bent, a component is cracked, or the chain is jammed hard, stop and visit a bike mechanic.', check: 'No visibly damaged or jammed component is present.' },
      { title: 'Reduce drivetrain tension', detail: 'If the bicycle has a rear derailleur, gently move the derailleur cage forward to create slack. Keep fingers away from the chainring teeth and sprocket gaps.', check: 'There is enough slack to guide the chain without forcing it.' },
      { title: 'Guide the chain back', detail: 'With the bicycle still stationary, guide the chain onto the smallest rear sprocket and the front chainring. Rotate the crank slowly by hand only if your fingers are clear of all pinch points. Stop if it binds.', check: 'The chain sits on the teeth without binding.' },
      { title: 'Check alignment and shifting', detail: 'Turn the crank slowly by hand through a few rotations. Check that the chain tracks straight and shifts without skipping. Do not put weight on the pedals during this check.', check: 'The chain moves smoothly and does not jump or derail.' },
      { title: 'Recheck before riding', detail: 'Check the wheel is secure, the brakes work, and there is no damaged chain link. If the chain slips again, skips under light load, or any part looks damaged, do not ride; get a mechanic to inspect it.', check: 'The bicycle passes a stationary check or is referred for service.' }
    ]
  },
  'kitchen-reset': {
    id: 'kitchen-reset', moduleId: 'everyday', title: 'Reset the kitchen in 10 minutes',
    subtitle: 'A small, repeatable household reset with safe stopping points.',
    duration: '10 min', difficulty: 'Easy',
    notice: 'Do not mix cleaning products. Follow product labels, ventilate as directed, and leave unknown chemicals or broken glass for a safe, appropriate cleanup.',
    steps: [
      { title: 'Clear food and check hazards', detail: 'Put perishable food away, discard spoiled food safely, and keep knives, hot pans and sharp items out of the sink where they may be hidden.', check: 'Food is stored and obvious hazards are separated.' },
      { title: 'Load dishes', detail: 'Scrape food into the appropriate waste, group dishes safely, and load the dishwasher or wash by hand. Keep sharp knives separate and handle them by the handle.', check: 'Dishes are safely grouped for washing.' },
      { title: 'Wipe counters', detail: 'Use a cleaner suitable for the surface and follow its label. Never combine bleach, ammonia, acids or other cleaning products.', check: 'Food-preparation surfaces are wiped with one suitable product.' },
      { title: 'Reset the sink and floor', detail: 'Clear the sink, rinse it, and pick up ordinary debris. If there is broken glass, use a safe cleanup method and do not use bare hands.', check: 'The sink and walking path are clear.' },
      { title: 'Close the loop', detail: 'Take out waste if needed, return supplies to storage, wash hands, and note anything that needs a deeper clean later.', check: 'The kitchen is reset and follow-up tasks are noted.' }
    ]
  },
  'cat-routine': {
    id: 'cat-routine', moduleId: 'companion', title: 'Daily cat-care check-in',
    subtitle: 'A simple routine for ordinary daily care.',
    duration: '10–20 min', difficulty: 'Easy',
    notice: 'This checklist is not veterinary advice. Follow your veterinarian’s feeding and medication plan. Sudden or severe symptoms require veterinary care.',
    steps: [
      { title: 'Refresh water', detail: 'Provide clean water and wash the bowl regularly. Keep water separate from litter and, if practical, away from food.', check: 'Fresh water is available.' },
      { title: 'Follow the feeding plan', detail: 'Use the food, portion and schedule appropriate for this cat. Do not make abrupt diet changes or give human medication.', check: 'The planned meal is served.' },
      { title: 'Scoop and check the litter area', detail: 'Scoop waste, keep the box accessible, and note unusual changes in frequency or appearance without trying to diagnose the cause.', check: 'The litter area is clean and unusual changes are noted.' },
      { title: 'Offer play and enrichment', detail: 'Offer a short play session, scratching surface or safe enrichment suited to the cat. Let the cat disengage when it wants.', check: 'The cat has access to suitable enrichment.' },
      { title: 'Observe without diagnosing', detail: 'Notice changes in appetite, drinking, breathing, movement, grooming or behavior. Contact a veterinarian about concerning changes; breathing difficulty, collapse or seizures need emergency care.', check: 'Any concerning observation is recorded for a veterinarian.' },
      { title: 'Confirm the next care action', detail: 'Check the next feeding, prescribed medication reminder, grooming task or veterinary appointment on the owner’s routine.', check: 'The next care action is clear.' }
    ]
  },
  'pet-routine': {
    id: 'pet-routine', moduleId: 'companion', title: 'Daily dog-care check-in',
    subtitle: 'A repeatable routine for ordinary daily care.',
    duration: '10–20 min', difficulty: 'Easy',
    notice: 'This is a routine checklist, not veterinary advice. Sudden or severe symptoms need a veterinarian.',
    steps: [
      { title: 'Refresh water', detail: 'Provide clean, fresh water and wash the bowl regularly.', check: 'Fresh water is available.' },
      { title: 'Follow the feeding plan', detail: 'Use the food, portion and schedule recommended for this pet. Avoid introducing new foods without checking whether they are safe.', check: 'The planned meal is served.' },
      { title: 'Check the environment', detail: 'Remove small objects, medications, chemicals, unsafe foods and damaged toys from reach.', check: 'The immediate area is clear of obvious hazards.' },
      { title: 'Exercise and enrichment', detail: 'Offer age- and ability-appropriate movement, play, sniffing or enrichment. Avoid forcing activity if the pet seems unwell.', check: 'A suitable activity is completed.' },
      { title: 'Observe without diagnosing', detail: 'Notice changes in appetite, drinking, mobility, breathing, behavior or elimination. Record observations and contact a veterinarian when something changes.', check: 'Any unusual observations are recorded for a vet if needed.' },
      { title: 'Close the loop', detail: 'Confirm the next meal, walk, medication reminder (only as prescribed), or appointment is on the owner’s routine.', check: 'The next care action is clear.' }
    ]
  },
  'document-issue': {
    id: 'document-issue', moduleId: 'inspect', title: 'Document a visible issue',
    subtitle: 'Create a useful observation record without pretending to certify safety.',
    duration: '3–5 min', difficulty: 'Easy',
    notice: 'A photo and checklist cannot determine structural safety. If you see movement, sagging, widening cracks, water intrusion or other concerning changes, keep clear and contact a qualified professional.',
    steps: [
      { title: 'Make the area safe', detail: 'Do not touch unstable materials or enter a potentially unsafe area. If there is immediate danger, leave and contact the appropriate emergency service.', check: 'You can observe from a safe position.' },
      { title: 'Capture context', detail: 'Take a wide photo that shows where the issue is, then a closer photo if safe. Avoid including people, addresses or private documents unless necessary.', check: 'A wide context photo is available.' },
      { title: 'Record neutral observations', detail: 'Write what is directly visible: location, approximate length/width if measurable, date, weather or recent event. Separate observations from guesses about cause.', check: 'Observations are separated from assumptions.' },
      { title: 'Compare only with reliable history', detail: 'If you have earlier photos from the same angle, compare them. Do not infer structural stability from a single image.', check: 'Any comparison uses dated, comparable evidence.' },
      { title: 'Escalate appropriately', detail: 'Share the record with the property owner, maintenance team or qualified professional. For possible load-bearing damage or rapid change, seek prompt professional assessment.', check: 'The right person has been notified.' }
    ]
  }
};

export function getModule(moduleId) {
  return MODULES.find((item) => item.id === moduleId) ?? MODULES[0];
}

export function getScenario(scenarioId) {
  const scenario = SCENARIOS[scenarioId];
  if (!scenario) return null;
  return {
    ...scenario,
    steps: scenario.steps.map((step) => ({ ...step, done: false }))
  };
}

export function listScenariosForModule(moduleId) {
  return Object.values(SCENARIOS).filter((scenario) => scenario.moduleId === moduleId);
}

export function inferScenario(prompt, selectedModule = 'repair') {
  const text = String(prompt ?? '').toLowerCase();
  const rules = [
    { id: 'tire-change', pattern: /\\b(flat tire|change (a )?tire|spare tire|puncture|tyre|wheel change)\\b/ },
    { id: 'laundry-sort', pattern: /\\b(laundry|wash clothes|washing machine|sort (my )?(clothes|laundry)|detergent)\\b/ },
    { id: 'pet-routine', pattern: /\\b(dog care|pet care|feed my dog|dog routine|pet routine|walk my dog)\\b/ },
    { id: 'document-issue', pattern: /\\b(document (a )?(crack|issue)|wall crack|crack in (the )?(wall|ceiling)|inspect (this|a) (crack|damage))\\b/ },
    { id: 'bicycle-chain', pattern: /\\b(bicycle|bike) (chain|drivetrain)|slipped chain|chain came off\\b/ },
    { id: 'kitchen-reset', pattern: /\\b(kitchen reset|reset the kitchen|clean the kitchen|tidy the kitchen|kitchen chores)\\b/ },
    { id: 'cat-routine', pattern: /\\b(cat care|care for my cat|feed my cat|cat routine)\\b/ }
  ];
  const match = rules.find((rule) => rule.pattern.test(text));
  if (match) return getScenario(match.id);
  const defaults = {
    repair: 'tire-change', everyday: 'laundry-sort', companion: 'pet-routine', inspect: 'document-issue'
  };
  if (!text.trim() && defaults[selectedModule]) return getScenario(defaults[selectedModule]);
  return null;
}

export function getQuickStarts(moduleId) {
  const starts = {
    communicate: [
      { label: 'I need help', prompt: 'I need help. Please communicate with me clearly.' },
      { label: 'Please slow down', prompt: 'Please speak slowly and use short sentences.' },
      { label: 'Show me in writing', prompt: 'Please write the important instructions down.' },
      { label: 'Find an interpreter', prompt: 'I need a qualified sign-language interpreter.' }
    ],
    repair: [
      { label: 'Change a flat tire', prompt: 'Help me change a flat tire safely.', scenario: 'tire-change' },
      { label: 'Dashboard warning', prompt: 'Help me understand a dashboard warning light.' },
      { label: 'Slipped bike chain', prompt: 'Help me reseat a slipped bicycle chain safely.', scenario: 'bicycle-chain' }
    ],
    everyday: [
      { label: 'Sort laundry', prompt: 'Help me sort and start a laundry load.', scenario: 'laundry-sort' },
      { label: 'Kitchen reset', prompt: 'Help me reset the kitchen in 10 minutes.', scenario: 'kitchen-reset' },
      { label: 'Furniture setup', prompt: 'Help me understand furniture assembly instructions.' }
    ],
    companion: [
      { label: 'Daily dog-care routine', prompt: 'Help me with a daily dog-care routine.', scenario: 'pet-routine' },
      { label: 'Food safety concern', prompt: 'My dog may have eaten something unsafe.' },
      { label: 'Daily cat care', prompt: 'Help me with a daily cat-care routine.', scenario: 'cat-routine' },
      { label: 'Prepare for the vet', prompt: 'Help me organize neutral observations for my veterinarian.' }
    ],
    inspect: [
      { label: 'Document a wall crack', prompt: 'Help me document a visible wall crack safely.', scenario: 'document-issue' },
      { label: 'Possible water leak', prompt: 'Help me document a possible water leak.' },
      { label: 'Create a maintenance note', prompt: 'Help me create a neutral maintenance report.' }
    ],
    learn: [
      { label: 'Explore the flood town', prompt: 'Open the RIPPLE flood-town learning lab.' },
      { label: 'See the cause and effect', prompt: 'Explain how rainfall, drainage and barriers affect flooding.' }
    ]
  };
  return starts[moduleId] ?? [];
}
