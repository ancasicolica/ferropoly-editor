const path              = require('path');
const {VueLoaderPlugin} = require('vue-loader');
const Dotenv = require('dotenv-webpack');

const ferropolyApps     = require('./ferropolyApps.js');

module.exports = {
  entry  : function () {
    let retVal = {};
    ferropolyApps.forEach(app => {
      retVal[app.name] = app.entry;
    });
    return retVal;
  },
  output : {
    filename: '[name].js',
    path    : path.resolve(__dirname, '..', 'editor', 'public', 'js', 'test'),
    allowOutside: [path.resolve(__dirname, '..', 'editor', 'public', 'html')]
  },
  target : ['web', 'es2019'],
  mode   : 'development',
  module : {
    rules: [
      {
        test: /\.[cm]?js$/,
        use : {
          loader: 'babel-loader',
          options: {
            presets: [[require.resolve('@babel/preset-env'), {
              targets: {chrome: '70'},
              modules: false
            }]]
          }
        }
      },
      {
        test  : /\.vue$/,
        loader: 'vue-loader'
      },
      {
        test  : /\.pug$/,
        loader: 'pug-plain-loader'
      },
      {
        test: /\.css$/,
        use : ['style-loader', 'css-loader', {
          loader: 'postcss-loader',
          options: {
            postcssOptions: {
              plugins: [
                require('@tailwindcss/postcss'), // Use the main Tailwind CSS package
                require('autoprefixer'), // Autoprefixer for browser compatibility
              ],
            },
          },
        }]
      },
      {
        test: /\.html$/i,
        use : 'raw-loader',
      },
      {
        test: /\.s[ac]ss$/i,
        use : [
          // Creates `style` nodes from JS strings
          'style-loader',
          // Translates CSS into CommonJS
          'css-loader',
          // Compiles Sass to CSS
          'sass-loader',
        ],
      },
    ]
  },
  resolve: {
    alias: {
      vue: 'vue/dist/vue.esm-bundler.js'
    },
  },
  plugins: [
    new VueLoaderPlugin(),
    new Dotenv({
      systemvars: true
    })
  ]
};
