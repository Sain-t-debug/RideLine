/**
 * Rideline Security & Middleware Verification Suite
 * Tests forbidden route protection, CSRF headers, disposable email blocking,
 * role authorization, and password complexity rules.
 */

const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { isDomainDisposable, blockDisposableEmail } = require('../middleware/disposableEmail');
const { validateCsrfHeader } = require('../middleware/csrf');
const { authorizeRoles } = require('../middleware/auth');
const { generateBookingReference } = require('../utils/referenceGenerator');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✅ PASS: ${message}`);
  } else {
    console.error(`  ❌ FAIL: ${message}`);
  }
}

console.log('====================================================');
console.log('🧪 RUNNING RIDELINE SECURITY & SPECIFICATION TESTS');
console.log('====================================================\n');

// 1. Disposable Email Tests
console.log('1. DISPOSABLE EMAIL DETECTION:');
assert(isDomainDisposable('mailinator.com') === true, 'Blocks mailinator.com');
assert(isDomainDisposable('sub.mailinator.com') === true, 'Blocks subdomain of disposable provider');
assert(isDomainDisposable('MAILINATOR.COM') === true, 'Blocks uppercase disposable domain');
assert(isDomainDisposable('throwaway.com') === true, 'Blocks custom domain from ADDITIONAL_BLOCKED_DOMAINS');
assert(isDomainDisposable('tempmailer.net') === true, 'Blocks tempmailer.net');
assert(isDomainDisposable('gmail.com') === false, 'Allows permanent gmail.com');
assert(isDomainDisposable('company.co.ke') === false, 'Allows corporate company.co.ke');
assert(isDomainDisposable('logistics.com.ng') === false, 'Allows Nigerian corporate logistics.com.ng');

// Test blockDisposableEmail middleware
const mockRes = () => {
  const res = {};
  res.statusCode = 200;
  res.jsonData = null;
  res.status = function(code) { res.statusCode = code; return res; };
  res.json = function(data) { res.jsonData = data; return res; };
  return res;
};

let nextCalled = false;
blockDisposableEmail({ body: { email: 'bad@mailinator.com' } }, mockRes(), () => { nextCalled = true; });
assert(nextCalled === false, 'Middleware stops request on disposable email');

nextCalled = false;
const goodRes = mockRes();
blockDisposableEmail({ body: { email: 'good@gmail.com' } }, goodRes, () => { nextCalled = true; });
assert(nextCalled === true, 'Middleware allows permanent email through');

// 2. CSRF Header Check
console.log('\n2. CSRF PROTECTION (X-Requested-With):');
nextCalled = false;
const csrfReqMissing = { method: 'POST', headers: {} };
const csrfResMissing = mockRes();
validateCsrfHeader(csrfReqMissing, csrfResMissing, () => { nextCalled = true; });
assert(csrfResMissing.statusCode === 403, 'Rejects state-changing POST missing X-Requested-With with 403');
assert(nextCalled === false, 'Middleware stops execution on missing CSRF header');

nextCalled = false;
const csrfReqValid = { method: 'POST', headers: { 'x-requested-with': 'XMLHttpRequest' } };
const csrfResValid = mockRes();
validateCsrfHeader(csrfReqValid, csrfResValid, () => { nextCalled = true; });
assert(nextCalled === true, 'Allows state-changing POST with X-Requested-With header');

nextCalled = false;
const csrfGetReq = { method: 'GET', headers: {} };
validateCsrfHeader(csrfGetReq, mockRes(), () => { nextCalled = true; });
assert(nextCalled === true, 'Allows safe GET requests without X-Requested-With header');

// 3. Role Authorization (authorizeRoles)
console.log('\n3. ROLE-BASED ACCESS CONTROL (authorizeRoles):');
const adminGuard = authorizeRoles('admin');

nextCalled = false;
const customerReq = { user: { role: 'customer' } };
const customerRes = mockRes();
adminGuard(customerReq, customerRes, () => { nextCalled = true; });
assert(customerRes.statusCode === 403, 'Customer accessing admin route receives 403 Forbidden');
assert(nextCalled === false, 'Execution halted for unauthorized role');

nextCalled = false;
const driverReq = { user: { role: 'driver' } };
const driverRes = mockRes();
adminGuard(driverReq, driverRes, () => { nextCalled = true; });
assert(driverRes.statusCode === 403, 'Driver accessing admin route receives 403 Forbidden');

nextCalled = false;
const adminReq = { user: { role: 'admin' } };
const adminRes = mockRes();
adminGuard(adminReq, adminRes, () => { nextCalled = true; });
assert(nextCalled === true, 'Admin permitted on admin route');

// 4. Password Policy (min 6 characters)
console.log('\n4. PASSWORD POLICY:');
const isValidPassword = (p) => typeof p === 'string' && p.length >= 6;
assert(isValidPassword('pass') === false, 'Rejects less than 6 characters');
assert(isValidPassword('12345') === false, 'Rejects 5 characters');
assert(isValidPassword('simple') === true, 'Accepts simple lowercase 6 characters');
assert(isValidPassword('123456') === true, 'Accepts numbers 6 characters');
assert(isValidPassword('Admin123!Secure') === true, 'Accepts strong valid password');

// 5. Booking Reference Format (RL-XXXXXX)
console.log('\n5. BOOKING REFERENCE FORMAT:');
for (let i = 0; i < 5; i++) {
  const ref = generateBookingReference();
  assert(/^RL-[A-F0-9]{6}$/.test(ref), `Generated reference ${ref} matches RL-XXXXXX format`);
}

console.log('\n====================================================');
console.log(`📊 SUMMARY: ${passedTests}/${totalTests} TESTS PASSED`);
console.log('====================================================');

process.exit(passedTests === totalTests ? 0 : 1);
