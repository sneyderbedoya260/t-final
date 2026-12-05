const { test } = require('node:test');
const assert = require('node:assert');
const { EventEmitter } = require('node:events');
const path = require('node:path');
const tls = require('node:tls');
const Connection = require(path.join(path.dirname(require.resolve('pg')), 'connection.js'));
const { crearConfiguracionSsl } = require('../src/utils/databaseSsl');

test('strips a DNS trailing dot from the TLS server name', () => {
  assert.deepStrictEqual(
    crearConfiguracionSsl('aws-0-us-west-2.pooler.supabase.com.', ''),
    {
      servername: 'aws-0-us-west-2.pooler.supabase.com',
      rejectUnauthorized: true
    }
  );
});

test('uses the configured CA while keeping certificate verification enabled', () => {
  const certificate = '  -----BEGIN CERTIFICATE-----\nca-data\n-----END CERTIFICATE-----  ';
  assert.deepStrictEqual(
    crearConfiguracionSsl('aws-0-us-west-2.pooler.supabase.com', certificate),
    {
      ca: '-----BEGIN CERTIFICATE-----\nca-data\n-----END CERTIFICATE-----',
      servername: 'aws-0-us-west-2.pooler.supabase.com',
      rejectUnauthorized: true
    }
  );
});

test('pg preserves the normalized TLS server name when DB_HOST ends with a dot', () => {
  const connectTls = tls.connect;
  const stream = new EventEmitter();
  const secureStream = new EventEmitter();
  let tlsOptions;

  stream.setNoDelay = () => {};
  stream.connect = () => {};
  tls.connect = (options) => {
    tlsOptions = options;
    return secureStream;
  };

  try {
    const connection = new Connection({
      stream,
      ssl: {
        servername: 'aws-0-us-west-2.pooler.supabase.com',
        rejectUnauthorized: true
      }
    });

    connection.connect(5432, 'aws-0-us-west-2.pooler.supabase.com.');
    stream.emit('data', Buffer.from('S'));

    assert.equal(tlsOptions.servername, 'aws-0-us-west-2.pooler.supabase.com');
  } finally {
    tls.connect = connectTls;
  }
});
