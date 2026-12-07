import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: [
      'dist/**/*',
      'quiz-arena/**/*',
      'quiz-arena-src/**/*',
      'server/**/*',
      'js/**/*',
      'scripts/**/*',
      'functions/**/*',
      'node_modules/**/*'
    ]
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
