const { test } = require('node:test');
const assert = require('node:assert');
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
