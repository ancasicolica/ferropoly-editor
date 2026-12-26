/**
 * Gameplay sequences
 * Created by christian on 23.02.17.
 */

const httpClient = require('../fixtures/httpClient');
const _        = require('lodash');
const assert   = require('assert');
const moment   = require('moment');
const settings = require('../fixtures/settings');

module.exports = {
  /**
   * Returns the games of the user
   * @param session
   * @param options (optional)
   * @param callback
   */
  getMyGames: function (session, options, callback) {
    if (_.isFunction(options)) {
      callback = options;
      options  = {};
    }
    httpClient.get(settings.host.url + '/gameplay/mygames', session, (error, response) => {
      if (error) {
        return callback(error);
      }
      assert.equal(response.status, _.get(options, 'expectedStatusCode', 200));
      callback(null, response.data);
    });
  },

  createNew: function (session, options, callback) {
    httpClient.post(settings.host.url + '/gameplay/createnew', {
      authToken: _.get(session, 'authToken', undefined),
      map      : _.get(options, 'map', 'sbb'),
      gamename : _.get(options, 'gamename', 'integration-test'),
      gamedate : _.get(options, 'gamedate', moment().add(10, 'd').toISOString()),
      random   : _.get(options, 'random', 80),
      gameId   : _.get(options, 'gameId', undefined),
      debug    : options.debug || 'Integration Test: creating new Game'
    }, session, (error, response) => {
      if (error) {
        return callback(error);
      }
      assert.equal(response.status, _.get(options, 'expectedStatusCode', 200));
      callback(null, response.data);
    });
  },

  /**
   * Finalizing a game
   * @param session
   * @param options
   * @param callback
   */
  finalize: function (session, options, callback) {
    console.log('finalize game...');
    httpClient.post(settings.host.url + '/gameplay/finalize', {
        authToken: session.authToken,
        gameId   : options.gameId,
        debug    : options.debug || 'Integration Test: Finalizing Game'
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

  /**
   * Checks if the id of a game already exists
   * @param session
   * @param options
   * @param callback
   */
  checkId: function (session, options, callback) {
    console.log('check gameId...');
    httpClient.post(settings.host.url + '/gameplay/checkid', {
        authToken: _.get(session, 'authToken', undefined),
        gameId   : options.gameId,
        debug    : options.debug || 'Integration Test: Check Game-ID'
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

  /**
   * Delete a game
   * @param session
   * @param options
   * @param callback
   */
  delete: function (session, options, callback) {
    let gameId = _.get(options, 'gameId', 'none');
    console.log('Deleting game: ' + gameId);
    httpClient.delete(settings.host.url + '/gameplay/' + gameId,
      null,
      session,
      (error, response) => {
        if (error) {
          return callback(error);
        }
        assert.equal(response.status, _.get(options, 'expectedStatusCode', 200));
        callback(null);
      });
  }
};