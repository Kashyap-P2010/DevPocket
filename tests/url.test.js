import test from 'node:test';
import assert from 'node:assert/strict';
import { parseUrlDetails, buildUrlWithParams, inspectCidr, ipv4ToInt, intToIpv4 } from '../src/core/url.js';


test('parseUrlDetails extracts protocol, path, and repeated query pairs', () => {
  const parsed = parseUrlDetails('https://api.example.com:8443/v1/keys?tag=a&tag=b#top');
  assert.equal(parsed.protocol, 'https');
  assert.equal(parsed.host, 'api.example.com');
  assert.equal(parsed.port, '8443');
  assert.deepEqual(parsed.params, [{ key: 'tag', value: 'a' }, { key: 'tag', value: 'b' }]);
  assert.throws(() => parseUrlDetails(''), /empty/);
  assert.equal(intToIpv4(ipv4ToInt('172.16.254.1')), '172.16.254.1');
});

test('buildUrlWithParams appends and replaces query values safely', () => {
  const built = buildUrlWithParams('https://devpocket.local/check?page=1', [
    { key: 'page', value: '2' },
    { key: 'mode', value: 'offline' }
  ]);
  assert.equal(built, 'https://devpocket.local/check?page=2&mode=offline');
});

test('inspectCidr calculates network, broadcast, and host bounds', () => {
  const c24 = inspectCidr('192.168.10.42/24');
  assert.equal(c24.network, '192.168.10.0');
  assert.equal(c24.broadcast, '192.168.10.255');
  assert.equal(c24.netmask, '255.255.255.0');
  assert.equal(c24.firstHost, '192.168.10.1');
  assert.equal(c24.lastHost, '192.168.10.254');
  assert.equal(c24.usableHosts, 254);

  const c31 = inspectCidr('10.8.0.1/31');
  assert.equal(c31.usableHosts, 2);
  assert.equal(c31.firstHost, '10.8.0.0');
  assert.equal(c31.lastHost, '10.8.0.1');

  const c32 = inspectCidr('127.0.0.1/32');
  assert.equal(c32.usableHosts, 1);
  assert.throws(() => inspectCidr('999.1.1.1/24'), /out of range/);
});

test('inspectCidr handles /0 prefix without JS 32-bit shift wraparound', () => {
  const all = inspectCidr('0.0.0.0/0');
  assert.equal(all.netmask, '0.0.0.0');
  assert.equal(all.broadcast, '255.255.255.255');
  assert.equal(all.totalHosts, 4294967296);
});
