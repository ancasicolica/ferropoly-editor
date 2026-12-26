/**
 * Testing auth-tokens
 * Created by christian on 27.02.17.
 */
const expect              = require('expect.js');
const httpClient          = require('../../fixtures/httpClient');
const settings            = require('../../fixtures/settings');
const logout              = require('../../routes/logout');
const createFinalizedGame = require('../../sequences/createFinalizedGame');
const deleteAllGames      = require('../../sequences/deleteAllGames');
const _                   = require('lodash');
const admins              = require('../../routes/admins');
const debug               = require('../../routes/debug');


describe('/authtoken route test', () => {
  before(function (done) {
    debug(__filename, done);
  });

  after(done => {
    logout(done);
  });

  it('should refuse the token without login', done => {
    httpClient.get(settings.host.url + '/authtoken', {}, (err, response) => {
      if (err) {
        return done(err);
      }
      // Not logged in -> forward to login page
      switch (response.status) {
        case 302:
        case 401:
          break;

        default:
          expect().fail('Invalid status code: ' + response.status);
      }
      done();
    });
  });

  it('should return a valid authtoken', done => {
    // Login
    httpClient.post(settings.host.url + '/login',
      {
        username: _.get(settings, 'login.user', 'team16@ferropoly.ch'),
        password: _.get(settings, 'login.password', '12345678')
      },
      function (err, response) {
        if (err) {
          return done(err);
        }
        expect(response.status).to.be(200);
        expect(response.headers.location).not.to.be('/login');

        let cookies = response.cookies;

        // Get the authToken
        httpClient.get(settings.host.url + '/authtoken', {cookies: cookies}, (tokenError, tokenResponse) => {
          if (tokenError) {
            return done(tokenError);
          }
          expect(tokenResponse.data.authToken.length).to.be(36);

          done();
        });
      });
  });

});