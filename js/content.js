window.App = window.App || {};

App.content = {
  // "I have solar" path: higher points = more problems.
  health: [
    {
      k: 'monitoring', q: 'Does your monitoring app show production data?',
      a: [['Yes', 0], ['No, it shows zero or nothing', 2], ['Not sure', 1]]
    },
    {
      k: 'drop', q: 'Has your production dropped lately?',
      a: [['No', 0], ['A little', 1], ['A lot', 2], ["I don't know", 1]]
    },
    {
      k: 'installer', q: 'Is your original installer still in business?',
      a: [['Yes', 0], ['No, they closed', 1], ['Not sure', 1]]
    }
  ],

  // "I'm thinking about it" path: higher points = better fit.
  quiz: [
    {
      k: 'own', q: 'Do you own your home?',
      a: [['Yes', 2], ['No, I rent', -9]]
    },
    {
      k: 'bill', q: 'About how much is your monthly electric bill?',
      a: [['Under $100', 0], ['$100 – $250', 1], ['Over $250', 2]]
    },
    {
      k: 'shade', q: 'How much shade does your roof get?',
      a: [['Little or none', 2], ['Some', 1], ['A lot', 0]]
    },
    {
      k: 'roof', q: 'How old is your roof?',
      a: [['Under 10 years', 2], ['10 – 20 years', 1], ['Over 20 years', 0], ['Not sure', 1]]
    }
  ],

  // Labels used when summarizing answers for the hand-off.
  answerLabels: {
    own: 'Owns home',
    bill: 'Monthly bill',
    shade: 'Roof shade',
    roof: 'Roof age',
    monitoring: 'Monitoring data',
    drop: 'Production drop',
    installer: 'Original installer'
  }
};
