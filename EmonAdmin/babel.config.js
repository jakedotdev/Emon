module.exports = {
  presets: ['module:@react-native/babel-preset'],
  // IMPORTANT: Reanimated plugin must be listed last.
  plugins: [
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        blocklist: null,
        allowlist: null,
        safe: false,
        allowUndefined: false,
      },
    ],
    'react-native-reanimated/plugin',
  ],
};
