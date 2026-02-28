const fs = require('fs');
const { JSDOM } = require('jsdom');

const html = fs.readFileSync('cashier-motel/dashboard.html', 'utf-8');
// strip external resources
const sanitized = html.replace(/<link[^>]*>/g, '').replace(/<script[^>]*src="[^"]+"[^>]*><\/script>/g, '');

async function run() {
  const dom = new JSDOM(sanitized, { runScripts: 'dangerously', resources: 'usable', url: 'http://localhost/' });
  const window = dom.window;
  // stub localStorage
  window.localStorage = { _data: {}, getItem(k){return this._data[k]||null}, setItem(k,v){this._data[k]=v}, removeItem(k){delete this._data[k]} };
  // execute scripts manually
  const script1 = fs.readFileSync('assets/js/store.js','utf-8');
  const script2 = fs.readFileSync('assets/js/auth.js','utf-8');
  const script3 = fs.readFileSync('assets/js/app.js','utf-8');
  const script4 = fs.readFileSync('assets/js/ui.js','utf-8');
  const script5 = fs.readFileSync('assets/js/motel.js','utf-8');
  window.eval(script1+'\nwindow.Store=Store;');
  window.eval(script2+'\nwindow.Auth=Auth;');
  window.eval(script3);
  window.eval(script4+'\nwindow.UI=UI;');
  window.eval(script5+'\nwindow.MotelService=MotelService;');
  // instantiate
  window.store=new window.Store();
  window.auth=new window.Auth();
  // create demo data via store defaults
  // simulate login user to set shop context
  const admin = window.store.getUsers().find(u=>u.role==='ADMIN');
  window.auth.createSession(admin, window.store.getShop(admin.shopId));
  // set currentShopId from session
  const currentShopId = window.auth.getCurrentShop().id;
  window.currentShopId = currentShopId;
  
  // create some rooms to test
  window.store.updateRoom('room_101',{status:'Occupied'});
  window.store.updateRoom('room_102',{status:'Cleaning'});

  window.document.addEventListener('DOMContentLoaded', () => {
    if (window.loadRoomGrid) {
      window.loadRoomGrid();
      console.log('roomGrid innerHTML:', window.document.getElementById('roomGrid').innerHTML);
      console.log('roomStats text:', window.document.getElementById('roomStats').textContent);
    } else {
      console.log('loadRoomGrid not defined');
    }
  });
}

run().catch(e=>console.error(e));
