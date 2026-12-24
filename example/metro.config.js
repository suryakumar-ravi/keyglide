// The package is the folder above, used as it's built (npm run build), not from node_modules.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const config = getDefaultConfig(__dirname);
config.watchFolders = [root];
config.resolver.extraNodeModules = { keyglide: root };
module.exports = config;
