const fs = require('fs');
const { JSDOM } = require('jsdom');

// read JS sources (HTML not required for tests)
const storeSrc = fs.readFileSync('assets/js/store.js', 'utf-8');
const authSrc = fs.readFileSync('assets/js/auth.js', 'utf-8');

async function run() {
  console.log('starting loginTest');
  // create DOM environment with base URL (no HTML needed)
  const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', { runScripts: 'dangerously', resources: 'usable', url: 'http://localhost/' });
  const window = dom.window;
  const document = window.document;

  // Provide a simple in-memory localStorage implementation
  window.localStorage = {
    _data: {},
    getItem(key) { return this._data[key] || null; },
    setItem(key, value) { this._data[key] = value; },
    removeItem(key) { delete this._data[key]; }
  };


  // polyfill localStorage if needed (jsdom provides)
  // execute store and auth sources directly in window context, then expose constructors
  window.eval(storeSrc + '\nwindow.Store = Store;');
  window.eval(authSrc + '\nwindow.Auth = Auth;');

  // manually instantiate since eval-created consts don't attach to window
  window.store = new window.Store();
  window.auth = new window.Auth();

  const auth = window.auth;
  const store = window.store;

  const tests = [
    { role: 'SUPER_ADMIN', shopId: null, pin: '0000' },
    { role: 'ADMIN', shopId: 'shop_1', pin: '1234' },
    { role: 'MOTEL_CASHIER', shopId: 'shop_1', pin: '2345' },
    { role: 'RESTAURANT_CASHIER', shopId: 'shop_1', pin: '3456' },
  ];

  const results = [];

  for (const t of tests) {
    const res = auth.login(t.shopId, t.pin, t.role);
    const redirect = res.success ? auth.getDashboardUrl(res.user.role) : null;
    results.push({ test: t, result: res, redirect });
    // clear session for next
    auth.logout();
  }

  console.log('Login test results:');
  console.log(JSON.stringify(results, null, 2));

  // negative test: wrong role selection
  const neg = auth.login('shop_1', '1234', 'MOTEL_CASHIER');
  console.log('Negative test:', neg);
}

run().catch(err => console.error(err));
