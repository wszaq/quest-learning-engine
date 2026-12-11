// Original demo content. All places, people, and events below are fictional.
export const lesson = {
  id: 'bell-at-bracken-harbor',
  title: 'The bell at Bracken Harbor',
  intro: 'Read an invented harbor record and use its clues to put four events in order.',
  paragraphs: [
    'In Bracken Harbor, boat crews used a bell on the east pier to signal that the channel was clear. In Spring 24, carpenter Iona Reed built the pier. The crews still used flags while she worked.',
    'In Summer 24, the harbor council installed a bronze bell. The keeper rang it twice before a boat entered the channel. A written harbor record gives the bell’s first ringing as the first day of autumn.',
    'A winter storm bent the bell frame. In Spring 25, the council moved the bell to a stone tower near the old pier. The same two-ring signal stayed in use.'
  ],
  timeline: [
    ['Spring 24', 'The east pier was built.'],
    ['Summer 24', 'The council installed the bell.'],
    ['Autumn 24', 'The keeper first rang the bell.'],
    ['Spring 25', 'The bell moved to the stone tower.']
  ],
  cards: [
    { key: 'builder', prompt: 'Who built the east pier?', answer: 'Iona Reed' },
    { key: 'material', prompt: 'What was the bell made from?', answer: 'Bronze' },
    { key: 'first-ring', prompt: 'When did the keeper first ring the bell?', answer: 'Autumn 24' },
    { key: 'signal', prompt: 'How many rings signaled a clear channel?', answer: 'Two rings' }
  ],
  questions: [
    {
      prompt: 'Which event came first?',
      answer: 'The east pier was built.',
      wrong: ['The council installed the bell.', 'The bell moved to the stone tower.'],
      explanation: 'Iona built the east pier in Spring 24. The council installed the bell in Summer 24.'
    },
    {
      prompt: 'What did two rings mean?',
      answer: 'The channel was clear.',
      wrong: ['A storm was approaching.', 'The keeper was closing the harbor.'],
      explanation: 'The keeper rang twice before a boat entered the channel.'
    },
    {
      prompt: 'Why did the council move the bell?',
      answer: 'A storm bent its frame.',
      wrong: ['A boat hit the pier.', 'The crews switched back to flags.'],
      explanation: 'A winter storm bent the frame. The council moved the bell the next spring.'
    },
    {
      prompt: 'Which event followed the first ringing?',
      answer: 'The bell moved to the stone tower.',
      wrong: ['The east pier was built.', 'The council installed the bell.'],
      explanation: 'The first ringing happened in Autumn 24. The move took place in Spring 25.'
    }
  ]
};
