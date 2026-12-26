/**
 * Testing the account route
 * Created by christian on 24.02.17.
 */
const expect   = require('expect.js');
const httpClient = require('../../fixtures/httpClient');
const settings = require('../../fixtures/settings');
const logout   = require('../../routes/logout');
const debug    = require('../../routes/debug');

describe('/account route test', function () {
  before(function (done) {
    debug(__filename, () => {
      logout(done);
    });
  });

  after(done => {
    logout(done);
  });

  it('should not work without being logged in', done => {
    httpClient.get(settings.host.url + '/account', {}, (err, response) => {
      if (err) {
        return done(err);
      }
      // Not logged in: forwarding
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

  it('should  work after being logged in', done => {
    require('../../routes/login')((err, session) => {
      if (err) {
        return done(err);
      }
      httpClient.get(settings.host.url + '/account', {cookies: session.cookies}, (err, response) => {
        if (err) {
          return done(err);
        }
        expect(response.status).to.be(200);
        done(err);
      });
    });
  });

});