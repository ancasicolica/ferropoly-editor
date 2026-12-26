/**
 * Interface for the edit route of the editor
 * Created by christian on 14.06.17.
 */


const httpClient = require('../fixtures/httpClient');
const _        = require('lodash');
const assert   = require('assert');
const moment   = require('moment');
const settings = require('../fixtures/settings');

/**
 * Performs a standard check on the return value
 * @param options
 * @param response
 * @param callback
 * @returns {*}
 */
function statusCodeCheck(options, response, callback) {
  if (!response) {
    return callback(new Error('No response received'));
  }
  let statusCodeOk = false;
  options.statusCodes.forEach(s => {
    if (s === response.status) {
      statusCodeOk = true;
    }
  });
  if (!statusCodeOk) {
    return callback(new Error('Status Code not allowed, was ' + response.status));
  }
  callback(null, response.data);
}

module.exports = {
  /**
   * Returns the edit page
   * @param session
   * @param options
   * @param callback
   * @returns {*}
   */
  getPage                : function (session, options, callback) {
    httpClient.get(`${settings.host.url}/gameplay/edit/${options.gameId}`, session, (error, response) => {
      if (error) {
        return callback(error);
      }
      statusCodeCheck(options, response, callback);
    });
  },
  /**
   * Loads the game data
   * @param session
   * @param options
   * @param callback
   * @returns {*}
   */
  load                   : function (session, options, callback) {
    httpClient.get(`${settings.host.url}/gameplay/load/${options.gameId}`, Object.assign({}, session, {
      authToken: _.get(session, 'authToken', '123')
    }), (error, response) => {
      if (error) {
        return callback(error);
      }
      statusCodeCheck(options, response, callback);
    });
  },
  /**
   * Save the game data
   * @param session
   * @param options
   * @param gameplay
   * @param callback
   */
  save                   : function (session, options, gameplay, callback) {
    httpClient.post(`${settings.host.url}/gameplay/save/${options.gameId}`,
      {
        authToken: session.authToken,
        gameplay
      },
      {cookies: session.cookies, json: true},
      (error, response) => {
        if (error) {
          return callback(error);
        }
        statusCodeCheck(options, response, callback);
      });
  },
  /**
   * Save Property
   * @param session
   * @param options
   * @param property
   * @param callback
   */
  saveProperty           : function (session, options, property, callback) {
    httpClient.post(`${settings.host.url}/gameplay/saveProperty/${options.gameId}`,
      {
        authToken: session.authToken,
        property
      },
      {cookies: session.cookies, json: true},
      (error, response) => {
        if (error) {
          return callback(error);
        }
        statusCodeCheck(options, response, callback);
      });
  },
  /**
   * Marker for a changed game
   * @param session
   * @param options
   * @param callback
   */
  dataChanged            : function (session, options, callback) {
    httpClient.post(`${settings.host.url}/gameplay/dataChanged/${options.gameId}`,
      {
        authToken: session.authToken
      },
      {cookies: session.cookies, json: true},
      (error, response) => {
        if (error) {
          return callback(error);
        }
        statusCodeCheck(options, response, callback);
      });
  },
  /**
   * Save the position of a property in the game
   * @param session
   * @param options
   * @param callback
   */
  savePositionInPricelist: function (session, options, properties, callback) {
    httpClient.post(`${settings.host.url}/gameplay/dataChanged/${options.gameId}`,
      {
        authToken: session.authToken,
        properties
      },
      {cookies: session.cookies, json: true},
      (error, response) => {
        if (error) {
          return callback(error);
        }
        statusCodeCheck(options, response, callback);
      });
  }
};