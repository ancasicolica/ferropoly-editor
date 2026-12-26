/**
 * Pricelist route interface
 *
 * Created by christian on 24.02.17.
 */


const httpClient = require('../fixtures/httpClient');
const _        = require('lodash');
const assert   = require('assert');
const settings = require('../fixtures/settings');

module.exports = {
  getPage : function (session, options, callback) {
    callback()
  },
  download: function (session, options, callback) {
    callback()
  },
  create  : function (session, options, callback) {
    console.log('crating pricelist...');
    httpClient.post(settings.host.url + '/pricelist/create', {
        authToken: session.authToken,
        gameId   : options.gameId,
        debug    : options.debug || 'Integration Test: Create pricelist'
      },
      session,
      (error, response) => {
        if (error) {
          return callback(error);
        }
        assert.equal(response.status, _.get(options, 'expectedStatusCode', 200));
        callback(null, response.data);
      });
  },
  get     : function (session, options, callback) {
    callback()
  }
};