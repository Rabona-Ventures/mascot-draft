window.App = window.App || {};

App.content = {
  // "I have solar" check: points = signs of trouble (0 = healthy).
  health: [
    { k: 'monitoring', q: 'Is your app showing production?', a: [['Yes', 0], ['No', 2], ['Not sure', 1]] },
    { k: 'drop', q: 'Has production dropped?', a: [['Yes', 2], ['No', 0], ['Not sure', 1]] },
    { k: 'installer', q: 'Is your installer still around?', a: [['Yes', 0], ['No', 1], ['Not sure', 1]] }
  ],

  // "Thinking about it" quiz: points = how good a fit (max 8).
  quiz: [
    { k: 'own', q: 'Do you own your home?', a: [['Yes', 2], ['No', -9]] },
    { k: 'bill', q: 'Your monthly electric bill?', a: [['Under $100', 0], ['$100–250', 1], ['Over $250', 2]] },
    { k: 'shade', q: 'Shade on your roof?', a: [['Little', 2], ['Some', 1], ['A lot', 0]] },
    { k: 'roof', q: 'Roof age?', a: [['Under 10 yrs', 2], ['10–20 yrs', 1], ['20+ yrs', 0]] }
  ]
};
