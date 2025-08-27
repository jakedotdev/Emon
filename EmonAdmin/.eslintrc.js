module.exports = {
  root: true,
  extends: '@react-native',
  // Ignore config files that shouldn't be linted with the Babel parser
  // to avoid errors like: "No Babel config file detected for babel.config.js"
  ignorePatterns: [
    'babel.config.js',
    'metro.config.js',
    'jest.config.js',
  ],
  // Ensure the Babel ESLint parser doesn't try to resolve a Babel config
  // when parsing non-source files (like this config) in editors
  parserOptions: {
    requireConfigFile: false,
    babelOptions: {
      presets: ['module:@react-native/babel-preset'],
    },
  },
};
