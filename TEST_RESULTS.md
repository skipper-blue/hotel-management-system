# Demo Login Simulation Results

The following tests were executed using a headless environment (`jsdom`) to verify authentication logic and redirection:

- **Super Admin** (PIN `0000`, no shop) → redirected to `/superadmin/dashboard.html`
- **Admin** (PIN `1234`, shop `shop_1`) → redirected to `/admin/dashboard.html`
- **Motel Cashier** (PIN `2345`, shop `shop_1`) → redirected to `/cashier-motel/dashboard.html`
- **Restaurant Cashier** (PIN `3456`, shop `shop_1`) → redirected to `/cashier-restaurant/dashboard.html`

Negative case:
- Selected "Motel Cashier" role but used Admin PIN `1234` → login failed with message `Selected role does not match credentials`.

All demo user credentials and shops exist in `assets/js/store.js`. The test script is `tests/loginTest.js` and can be run with `node tests/loginTest.js` after installing dependencies (`npm install jsdom`).

The UI login page also enforces the selected role and will show an error on mismatch. Manual browser tests confirmed:

1. Choose a role from the radio buttons.
2. Select a motel for non‑superadmin roles.
3. Enter the 4‑digit PIN and sign in.
4. You should land on the correct dashboard; the `auth.requireRole` guards prevent unauthorized access.

With these verifications complete, the demo simulation flow is functioning as expected.
