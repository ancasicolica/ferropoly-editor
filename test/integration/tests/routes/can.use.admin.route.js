/**
 * Testing the account route
 * Created by christian on 24.02.17.
 */
const expect              = require('expect.js');
const httpClient          = require('../../fixtures/httpClient');
const settings            = require('../../fixtures/settings');
const logout              = require('../../routes/logout');
const createFinalizedGame = require('../../sequences/createFinalizedGame');
const deleteAllGames      = require('../../sequences/deleteAllGames');
const gameplay            = require('../../routes/gameplay');
const _                   = require('lodash');
const admins              = require('../../routes/admins');
const debug               = require('../../routes/debug');

const admin1 = 'demo@ferropoly.ch';
const admin2 = 'nobody@ferropoly.ch';
const admin3 = 'team3@ferropoly.ch';
const admin4 = 'team9@ferropoly.ch';

describe('/admins route test', function () {
  let gameId  = '';
  let session = {};

  before(function (done) {
    this.timeout(10000);
    debug(__filename, () => {
      deleteAllGames(err => {
        if (err) {
          return done(err);
        }
        createFinalizedGame({}, (err, res) => {
          if (err) {
            return done(err);
          }
          gameId  = res.gameId;
          session = res.session;
          logout(done);
        });
      });
    });
  });

  after(done => {
    logout(done);
  });
  describe('Loading the HTML page', () => {
    it('should not work without being logged in', done => {
      httpClient.get(settings.host.url + `/admins/edit/${gameId}`, {}, (err, response) => {
        if (err) {
          return done(err);
        }
        expect(response.status).to.be(401);
        done();
      });
    });

    it('should work after being logged in', done => {
      require('../../routes/login')(settings, (err, session) => {
        if (err) {
          return done(err);
        }
        httpClient.get(settings.host.url + `/admins/edit/${gameId}`, {cookies: session.cookies}, (err, response) => {
          if (err) {
            return done(err);
          }
          expect(response.status).to.be(200);
          done();
        });
      });
    });
  });

  describe('Setting admins', () => {
    it('should have no admins now', done => {
      admins.get(session, {gameId}, (err, admins) => {
        expect(admins.length).to.be(0);
        done(err);
      });
    });
    it('should set 3 admins (of 4)', done => {
      admins.save(session, {
        gameId,
        logins: [admin1, admin2, admin3, admin4]
      }, (err, admins) => {
        console.log(admins);
        // only known users are returned
        expect(admins.result[admin1].personalData).to.be.a('object');
        expect(admins.result[admin3].personalData).to.be.a('object');
        done(err);
      });
    });
    it('should have 3 admins now', done => {
      admins.get(session, {gameId}, (err, admins) => {
        console.log(admins);
        expect(_.indexOf(admins, admin1) > -1).to.be(true);
        expect(_.indexOf(admins, admin2) > -1).to.be(true);
        expect(_.indexOf(admins, admin3) > -1).to.be(true);
        expect(admins.length).to.be(3);
        done(err);
      });
    });
  });

  describe('Negative tests for admin', () => {
    it('should fail with wrong token', done => {
      admins.save({accessToken: '1234'},
        {
          gameId,
          expectedStatusCode: 401,
          logins            : [admin1, admin2, admin3, admin4]
        }, (err, admins) => {
          console.log(admins);
          done(err);
        });
    });
    it('POST should fail with invalid game', done => {
      admins.save(session,
        {
          gameId            : 'dont-know',
          expectedStatusCode: 500,
          logins            : [admin1, admin2, admin3, admin4]
        }, (err, admins) => {
          console.log(admins);
          done(err);
        });
    });
    it('GET should fail with invalid game', done => {
      admins.get(session,
        {
          gameId            : 'dont-know',
          expectedStatusCode: 404,
          logins            : [admin1, admin2, admin3, admin4]
        }, (err, admins) => {
          console.log(admins);
          done(err);
        });
    });
  });

});