export const sections = {
  about: 'What We Do',
  projects: 'Project Ideas',
  fellowship: 'Fellowship',
  community: 'Community',
  partnerships: 'Partnerships',
}

export const criteria = [
  'I have a clearly defined technical project.',
  'I have strong technical knowledge or a technically capable team.',
  'I have researched existing solutions.',
  'I can explain what makes my project technically distinctive.',
  'I have a realistic execution plan and milestones.',
  'I can justify my funding requirements.',
  'I am committed to building, testing and documenting my project.',
  'I am willing to undergo project evaluation and progress reviews.',
]

export const pillars = [
  ['Connect', 'Find people who’ve tackled a problem like yours.'],
  ['Create', 'Compare sketches, share code and try a different approach.'],
  ['Build', 'Test a prototype and document what you learn.'],
]

export const projects = [
  {
    id: 'arm', name: 'Robotic arm',
    question: 'Can a low-cost robotic arm pick up a tiny component without crushing it?',
    test: 'Try different gripper designs and measure how often each one drops or damages a part.',
  },
  {
    id: 'sensor', name: 'Air sensor',
    question: 'Can a pocket-sized sensor map air pollution on your ride to school?',
    test: 'Compare readings with a local monitoring station, then test how motion and humidity affect them.',
  },
  {
    id: 'satellite', name: 'Mini satellite',
    question: 'How would a tiny satellite keep sending data when its solar panels go dark?',
    test: 'Build a tabletop model and test how long the radio runs on battery power between charges.',
  },
]

export const partnerships = [
  ['Investors', 'Discover and support promising projects.'],
  ['Collaborators', 'Bring your expertise as an engineer, researcher, mentor or technical specialist.'],
  ['Partners', 'Help your organisation support experimentation and innovation.'],
]
