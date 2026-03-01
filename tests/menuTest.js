const fs = require('fs');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync('admin/menu.html', 'utf-8');
const sanitized = html.replace(/<link[^>]*>/g, '').replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/g, '');

async function run() {
  const dom = new JSDOM(sanitized, { runScripts: 'dangerously', resources: 'usable', url: 'http://localhost/' });
  const window = dom.window;
  window.localStorage = { _data: {}, getItem(k){return this._data[k]||null}, setItem(k,v){this._data[k]=v}, removeItem(k){delete this._data[k]} };
  const scripts = [
    'assets/js/store.js',
    'assets/js/auth.js',
    'assets/js/app.js',
    'assets/js/ui.js',
    'assets/js/admin.js'
  ];
  scripts.forEach(path => {
    const code = fs.readFileSync(path, 'utf-8');
    window.eval(code);
  });
  window.store = new window.Store();
  window.auth = new window.Auth();

  const admin = window.store.getUsers().find(u=>u.role==='ADMIN');
  window.auth.createSession(admin, window.store.getShop(admin.shopId));
  const currentShopId = window.auth.getCurrentShop().id;
  window.currentShopId = currentShopId;

  // add sample categories and items
  const cat1 = window.store.createMenuCategory(currentShopId, {name:'Breakfast'});
  const cat2 = window.store.createMenuCategory(currentShopId, {name:'Main Meals'});
  window.store.createMenuItem(currentShopId, {name:'Tea (Pot)', price:100, categoryId:cat1.id});
  window.store.createMenuItem(currentShopId, {name:'2 Fried Eggs', price:120, categoryId:cat1.id});
  window.store.createMenuItem(currentShopId, {name:'Beef served with rice', price:400, categoryId:cat2.id});

  window.document.addEventListener('DOMContentLoaded', () => {
    if (window.loadItems) {
      window.loadItems();
      const container = window.document.getElementById('itemsTableContainer');
      console.log('rendered HTML:\n', container.innerHTML);
    } else {
      console.log('loadItems not defined');
    }
  });
}

run().catch(e=>console.error(e));
