'use strict';
const { handle } = require('../server');

module.exports = async function handler(req, res) {
  try {
    await handle(req, res);
  } catch (error) {
    console.error('API request failed:', error);
    if (!res.headersSent) {
      res.writeHead(500, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end('{"error":"server_error"}');
    } else {
      res.end();
    }
  }
};
