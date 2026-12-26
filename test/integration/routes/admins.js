/**
 * Admins route interface
 *
 * Created by christian on 24.02.17.
 */

const httpClient = require('../fixtures/httpClient');
const _        = require('lodash');
const assert   = require('assert');
const settings = require('../fixtures/settings');

module.exports = {
  getPage: function (session, options, callback) {
    httpClient.get(settings.host.url + `/admins/edit/${options.gameId}`, {cookies: session.cookies}, (error, response) => {
      if (error) {
        return callback(error);
      }
      if (response.status !== 200) {
        return callback(new Error('Status code was not ok: ' + response.status));
      }
      callback(null);
    });
  },
  save   : function (session, options, callback) {
    console.log(`POST /admins/${options.gameId}`);
    httpClient.post(settings.host.url + `/admins/${options.gameId}`, {
        authToken: session.authToken,
        logins   : options.logins,
        debug    : options.debug || 'Integration Test'
      },
      {cookies: session.cookies, json: true},
      (error, response) => {
        if (error) {
          return callback(error);
        }
        assert.equal(response.status, _.get(options, 'expectedStatusCode', 200));
        callback(null, response.data);
      });
  },
  get    : function (session, options, callback) {
    console.log(`GET /admins/${options.gameId}`);
    httpClient.get(settings.host.url + `/admins/${options.gameId}`,
      session,
      (error, response) => {
        if (error) {
          return callback(error);
        }
        assert.equal(response.status, _.get(options, 'expectedStatusCode', 200));
        callback(null, response.data);
      });
  }
};