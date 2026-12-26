/**
 * Write a debug message
 * Created by christian on 2.8.17.
 */

const httpClient = require('../fixtures/httpClient');
const settings = require('../fixtures/settings');
const _        = require('lodash');

module.exports = function (options, callback) {

  let debugText = '';
  if (_.isString(options)) {
    debugText = options;
  }
  else {
    debugText = options.debug || 'Integration Test Start'
  }
  httpClient.post(settings.host.url + '/debug',
    {
      key  : settings.debug.key,
      debug: debugText
    },
    function (error, response) {
      if (error) {
        console.error(error);
        if (callback) {
          return callback(error);
        }
        return;
      }
      if (response.status !== 400) {
        console.log('debug route returned status ' + response.status);
      }
      if (callback) {
        return callback(null);
      }
    });
};
