/**
 * Tests the Axios integration-test HTTP client in ferropoly-editor.
 * Created: 26.12.2026
 * Copyright (c) Ferropoly
 */

const assert = require('assert/strict');
const http = require('http');
const httpClient = require('../integration/fixtures/httpClient');

describe('Integration test HTTP client', function () {
  let server;
  let baseUrl;

  before(async function () {
    server = http.createServer((request, response) => {
      const bodyChunks = [];
      request.on('data', chunk => bodyChunks.push(chunk));
      request.on('end', () => {
        const body = Buffer.concat(bodyChunks).toString();
        switch (request.url) {
          case '/login':
            response.setHeader('Set-Cookie', 'session.id=abc123; Path=/; HttpOnly');
            response.setHeader('Content-Type', 'application/json');
            response.end(JSON.stringify({loggedIn: true, body}));
            break;
          case '/token':
            response.setHeader('Content-Type', 'application/json');
            response.end(JSON.stringify({cookie: request.headers.cookie || ''}));
            break;
          case '/json':
            response.setHeader('Content-Type', 'application/json');
            response.end(JSON.stringify({contentType: request.headers['content-type'], body: JSON.parse(body)}));
            break;
          case '/delete':
            response.statusCode = 204;
            response.end();
            break;
          case '/redirect':
            response.statusCode = 302;
            response.setHeader('Location', '/redirect-target');
            response.end();
            break;
          case '/redirect-target':
            response.end('followed');
            break;
          case '/missing':
            response.statusCode = 404;
            response.end('missing');
            break;
          case '/failure':
            response.statusCode = 500;
            response.end('failure');
            break;
          case '/disconnect':
            response.destroy();
            break;
          default:
            response.statusCode = 404;
            response.end('unknown');
        }
      });
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  after(async function () {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  });

  /**
   * Wraps the callback API in a Promise for asynchronous assertions.
   * @param method
   * @param args
   * @returns {Promise}
   */
  function call(method, ...args) {
    return new Promise((resolve, reject) => {
      httpClient[method](...args, (error, response) => error ? reject(error) : resolve(response));
    });
  }

  it('sends form data and reuses only cookie name/value pairs from login', async function () {
    const login = await call('post', `${baseUrl}/login`, {username: 'team user', password: 'a&b'});
    assert.equal(login.status, 200);
    assert.deepEqual(login.data, {loggedIn: true, body: 'username=team+user&password=a%26b'});
    assert.deepEqual(login.cookies, {'session.id': 'abc123'});

    const token = await call('get', `${baseUrl}/token`, {cookies: login.cookies});
    assert.equal(token.data.cookie, 'session.id=abc123');
  });

  it('sends JSON and supports DELETE requests', async function () {
    const json = await call('post', `${baseUrl}/json`, {gameplay: {name: 'Test'}}, {json: true});
    assert.equal(json.data.contentType, 'application/json');
    assert.deepEqual(json.data.body, {gameplay: {name: 'Test'}});

    const deleted = await call('delete', `${baseUrl}/delete`, null, {});
    assert.equal(deleted.status, 204);
  });

  it('returns redirects and HTTP error statuses without following or rejecting them', async function () {
    const redirect = await call('get', `${baseUrl}/redirect`);
    assert.equal(redirect.status, 302);
    assert.equal(redirect.headers.location, '/redirect-target');

    const missing = await call('get', `${baseUrl}/missing`);
    assert.equal(missing.status, 404);
    assert.equal(missing.data, 'missing');

    const failure = await call('get', `${baseUrl}/failure`);
    assert.equal(failure.status, 500);
    assert.equal(failure.data, 'failure');
  });

  it('reports transport errors through the callback', async function () {
    await assert.rejects(call('get', `${baseUrl}/disconnect`));
  });
});