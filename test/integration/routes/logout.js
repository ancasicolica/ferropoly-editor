/**
 * Logout from Ferropoly
 * Created by christian on 24.02.17.
 */

const httpClient = require('../fixtures/httpClient');
const assert   = require('assert');
const settings = require('../fixtures/settings');

module.exports = function (callback) {

  // Logout
  httpClient.post(settings.host.url + '/logout',
    {
      debug: 'Integration Test: logout'
    },
    function (error, response) {
      if (error) {
        return callback(error);
      }
      assert.equal(response.status, 200);
      callback(null);
    });
};
