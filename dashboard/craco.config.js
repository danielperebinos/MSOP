const webpack = require('webpack');

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.resolve.fallback = {
        ...webpackConfig.resolve.fallback,
        stream: require.resolve('stream-browserify'),
        util: require.resolve('util/'),
        os: require.resolve('os-browserify/browser'),
        path: require.resolve('path-browserify'),
        assert: require.resolve('assert/'),
        child_process: false, // child_process is a Node.js specific module
        fs: false, // fs is usually not polyfilled in the browser
        'process/browser': require.resolve('process/browser'),
      };
      webpackConfig.plugins = [
        ...(webpackConfig.plugins || []),
        new webpack.ProvidePlugin({
          process: 'process/browser',
          Buffer: ['buffer', 'Buffer'],
        }),
      ];
      return webpackConfig;
    },
  },
};
