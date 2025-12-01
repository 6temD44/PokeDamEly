module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          alias: {
            // 🚨 CECI EST ESSENTIEL POUR LES ICONES SUR LE WEB
            '@expo/vector-icons': '@expo/vector-icons', 
          },
        },
      ],
      // Assurez-vous que l'ancien plugin 'expo-router/babel' a bien été retiré
    ],
  };
};