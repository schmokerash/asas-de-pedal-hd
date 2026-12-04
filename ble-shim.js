// Makes the game's navigator.bluetooth calls work inside the Android app
// by routing them to the native Bluetooth LE plugin. The game code is unchanged.
import { BleClient } from '@capacitor-community/bluetooth-le';
import { App } from '@capacitor/app';

// Web Bluetooth lets the game ask for services and characteristics by name; the native plugin needs UUIDs.
const NAMES = {
  cycling_speed_and_cadence: 0x1816, csc_measurement: 0x2a5b, csc_feature: 0x2a5c,
  battery_service: 0x180f, battery_level: 0x2a19, device_information: 0x180a,
  heart_rate: 0x180d, heart_rate_measurement: 0x2a37
};
const full = n => {
  if (typeof n === 'string' && NAMES[n] !== undefined) n = NAMES[n];
  return typeof n === 'number'
    ? '0000' + n.toString(16).padStart(4, '0') + '-0000-1000-8000-00805f9b34fb' : String(n).toLowerCase();
};

class Target { constructor(){ this.h = {}; }
  addEventListener(t, f){ (this.h[t] = this.h[t] || []).push(f); }
  removeEventListener(t, f){ this.h[t] = (this.h[t] || []).filter(x => x !== f); }
  emit(t, ev){ (this.h[t] || []).forEach(f => f(ev)); } }

class Char extends Target {
  constructor(dev, svc, id){ super(); this.dev = dev; this.svc = svc; this.id = id; this.value = null; }
  async startNotifications(){
    await BleClient.startNotifications(this.dev.id, this.svc, this.id, dv => {
      this.value = dv; this.emit('characteristicvaluechanged', { target: this });
    });
    return this;
  }
  async stopNotifications(){ try { await BleClient.stopNotifications(this.dev.id, this.svc, this.id); } catch (e) {} }
}
class Svc { constructor(dev, id){ this.dev = dev; this.id = id; }
  async getCharacteristic(c){ return new Char(this.dev, this.id, full(c)); } }
class Server { constructor(dev){ this.dev = dev; }
  async getPrimaryService(s){ return new Svc(this.dev, full(s)); } }
class Dev extends Target {
  constructor(d){ super(); this.id = d.deviceId; this.name = d.name || 'sensor'; this.connected = false;
    const dev = this;
    this.gatt = { connect: () => dev.connect(), disconnect: () => dev.disconnect(),
      get connected(){ return dev.connected; } }; }
  async connect(){
    await BleClient.connect(this.id, () => { this.connected = false; this.emit('gattserverdisconnected', {}); });
    this.connected = true;
    return new Server(this);
  }
  async disconnect(){ this.connected = false; try { await BleClient.disconnect(this.id); } catch (e) {} }
}

let ready = null;
const init = () => ready || (ready = BleClient.initialize({ androidNeverForLocation: true }));

navigator.bluetooth = {
  async requestDevice(opts){
    await init();
    const services = (opts.filters || []).flatMap(f => f.services || []).concat(opts.optionalServices || []).map(full);
    const req = opts.acceptAllDevices ? { optionalServices: services } : { services };
    try { return new Dev(await BleClient.requestDevice(req)); }
    catch (e){ const err = new Error(String((e && e.message) || e)); err.name = 'NotFoundError'; throw err; }
  }
};
document.documentElement.classList.add('native-app');

// Exit button on the main menu closes the app.
window.nativeExit = () => { try { App.exitApp(); } catch (e) {} };
