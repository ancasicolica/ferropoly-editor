/**
 * Login into Ferropoly
 * Created by christian on 23.02.17.
 */

const httpClient = require('../fixtures/httpClient');
const _        = require('lodash');
const assert   = require('assert');
const settings = require('../fixtures/settings');

module.exports = function (options, callback) {
  if (_.isFunction(options)) {
    callback = options;
    options  = {};
  }
  // Login
  console.log('logging in... /login');
  httpClient.post(settings.host.url + '/login',
    {
      username: _.get(options, 'login.user', _.get(settings, 'login.user', 'team16@ferropoly.ch')),
      password: _.get(options, 'login.password', _.get(settings, 'login.password', '12345678')),
      debug   : options.debug || 'Integration Test Login'
    },
    function (error, response) {
      if (error) {
        return callback(error);
      }
      assert.equal(response.status, 200);
      assert.notEqual(response.headers.location, '/login');

      let cookies = response.cookies;

      // Get the authToken
      httpClient.get(settings.host.url + '/authtoken', {cookies: cookies}, (tokenError, tokenResponse) => {
        if (tokenError) {
          return callback(tokenError);
        }
        assert.ok(tokenResponse.data.authToken);

        // Returning the session: authtoken and cookies
        callback(null, {authToken: _.get(tokenResponse, 'data.authToken'), cookies: cookies});
      });
    });
};
