/**
 * Axios HTTP client for ferropoly-editor integration tests.
 * Created: 26.12.2026
 * Copyright (c) Ferropoly
 */

const axios = require('axios');

/**
 * Converts cookie values from a response or session into a request header.
 * @param cookies
 * @returns {string}
 */
function makeCookieHeader(cookies) {
  if (!cookies) {
    return '';
  }
  if (typeof cookies === 'string') {
    return cookies;
  }
  const cookieValues = Array.isArray(cookies) ? cookies : Object.entries(cookies).map(([name, value]) => `${name}=${value}`);
  return cookieValues.map(cookie => String(cookie).split(';', 1)[0]).join('; ');
}

/**
 * Extracts cookie name/value pairs from an Axios response.
 * @param response
 * @returns {Object}
 */
function getCookies(response) {
  const cookies = {};
  const setCookieHeader = response.headers['set-cookie'];
  const setCookies = Array.isArray(setCookieHeader) ? setCookieHeader : setCookieHeader ? [setCookieHeader] : [];
  for (const setCookie of setCookies) {
    const cookie = setCookie.split(';', 1)[0];
    const separator = cookie.indexOf('=');
    if (separator > 0) {
      cookies[cookie.slice(0, separator)] = cookie.slice(separator + 1);
    }
  }
  return cookies;
}

/**
 * Serialises simple form fields and leaves structured payloads to JSON requests.
 * @param data
 * @returns {URLSearchParams}
 */
function makeFormData(data) {
  const formData = new URLSearchParams();
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null) {
      continue;
    }
    if (Array.isArray(value)) {
      value.forEach(item => formData.append(key, item));
    } else {
      formData.set(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
    }
  }
  return formData;
}

/**
 * Sends an Axios request without following redirects and returns responses for all HTTP statuses.
 * @param method
 * @param url
 * @param data
 * @param options
 * @param callback
 */
function request(method, url, data, options, callback) {
  if (typeof options === 'function') {
    callback = options;
    options = {};
  }
  options = options || {};

  const headers = {};
  const cookieHeader = makeCookieHeader(options.cookies);
  if (cookieHeader) {
    headers.Cookie = cookieHeader;
  }

  let requestData = data;
  if (data !== undefined && data !== null) {
    if (options.json) {
      headers['Content-Type'] = 'application/json';
    } else if (!(data instanceof URLSearchParams) && typeof data !== 'string' && !Buffer.isBuffer(data)) {
      requestData = makeFormData(data);
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }
  }

  const config = {
    method,
    url,
    headers,
    maxRedirects: 0,
    validateStatus: () => true
  };
  if (requestData !== undefined && requestData !== null) {
    config.data = requestData;
  }

  axios(config).then(response => {
    response.cookies = getCookies(response);
    if (callback) {
      callback(null, response);
    }
  }, error => {
    if (callback) {
      callback(error, error.response);
    }
  });
}

/**
 * Sends a GET request through the shared Axios client.
 * @param url
 * @param options
 * @param callback
 */
function get(url, options, callback) {
  request('get', url, undefined, options, callback);
}

/**
 * Sends a POST request through the shared Axios client.
 * @param url
 * @param data
 * @param options
 * @param callback
 */
function post(url, data, options, callback) {
  request('post', url, data, options, callback);
}

/**
 * Sends a DELETE request through the shared Axios client.
 * @param url
 * @param data
 * @param options
 * @param callback
 */
function deleteRequest(url, data, options, callback) {
  request('delete', url, data, options, callback);
}

module.exports = {get, post, delete: deleteRequest};