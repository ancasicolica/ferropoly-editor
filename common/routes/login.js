/**
 * The common login route: login into the website, redirect to login if not logged in
 *
 * Created by kc on 16.04.15.
 */
const express  = require('express');
const passport = require('passport');
const router   = express.Router();
const _        = require('lodash');
const logger   = require('../lib/logger').getLogger('login');
const path     = require('path');
let settings   = {};

/**
 * Get the login page
 */
router.get('/', function (req, res) {
  let appPath = _.get(settings, 'appPath', 'none');
  res.sendFile(path.join(__dirname, '..', '..', appPath, 'public', 'html', 'login.html'));
});

/**
 * Showing this page if it fails
 */
router.get('/fail', (req, res) => {
  req.session.targetUrl = '/';
  res.status(401).render('error/401-login.pug');
});

/**
 * The login post route
 */
router.post('/', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    // Error handling
    if (err) {
      return next(err);
    }
    if (!user) {
      // In case authtentication failed: no user is returned
      return res.status(401).json({
        success: false,
        message: _.get(info,'message', 'Ungültige Anmeldedaten')
      });
    }

    // Do this before calling login! login deletes some of the session data
    const redirectUri = req.session.targetUrl || '/';

    // Login into the session
    req.login(user, (err) => {
      if (err) {
        return next(err);
      }

      // Sucessfully logged in
      logger.info(`User ${_.get(user, 'personalData.email')} logged in, redirectUri = ${redirectUri}`, req.session);

      res
        .status(200)
        .set('Location', redirectUri) // Location-Header setzen
        .json({
          success:     true,
          message:     'Erfolgreich angemeldet',
          redirectUrl: redirectUri,
        });
    });
  })(req, res, next);
});

/**
 * The exports: an init function only
 * @type {{init: Function}}
 */
module.exports = {
  init: function (app, _settings) {

    settings = _settings;

    // The login page
    app.use('/login', router);

    // Logging out
    app.get('/logout', function (req, res) {
      req.session.targetUrl = undefined;
      req.logout(err => {
        if (err) {
          logger.error(err);
        }
        res.redirect('/login');
      });
    });
    app.post('/logout', function (req, res) {
      req.session.targetUrl = undefined;
      req.logout(err => {
        if (err) {
          logger.error(err);
        }
        res.send({goodbye: 'mate'});
      });
    });

    // Filter for get, redirect to login page if not logged out
    app.get('*name', function (req, res, next) {
      let uri;
      try {
        const host = req.get('host') || 'localhost';
        uri = new URL(req.originalUrl, `${req.protocol}://${host}`).pathname;
      } catch {
        // Invalid URL / manipulated Request ->  return status 400
        return res.status(400).send('Bad Request');
      }

      if (_.startsWith(uri, '/signup')) {
        logger.info('Signup !');
        return next();
      }
      if (_.endsWith(uri, 'jpg')) {
        return next();
      }
      if (_.endsWith(uri, 'ico')) {
        return next();
      }
      if (_.endsWith(uri, 'png')) {
        return next();
      }
      if (_.startsWith(uri, '/info')) {
        return next();
      }
      if (!req.session.passport || !req.session.passport.user) {
        // valid user in session
        if (uri === '/') {
          logger.info(uri + ' redirected to login');
          res.redirect('/login');
        } else {
          logger.info(`${uri} is not allowed (401)`);
          req.session.targetUrl = req.url;
          res.status(401);

          res.render('error/401', {
            message: 'Zugriff nicht erlaubt',
            target: uri,
            error:   {status: 401, stack: {}}
          });
        }

      } else {
        return next();
      }
    });
    settings = _settings;
  }
};

