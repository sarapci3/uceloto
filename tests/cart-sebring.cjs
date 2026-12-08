/* Local smoke test. Start the preview, install Playwright's Chromium, then run:
 * npm exec --yes --package=playwright@1.56.1 -c 'NODE_PATH=$(dirname $(dirname $(command -v playwright))) node tests/cart-sebring.cjs'
 * Uses order-on-request test lines only. Cleans up ONLY this run's order/cart.
 */
'use strict';
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { chromium } = require('playwright');
require('dotenv/config');
require('tsx/cjs');
const { db, pool } = require('../src/db/index.ts');
const { orders, orderItems, cartItems } = require('../src/db/schema.ts');
const { eq, inArray } = require('drizzle-orm');
const base = 'http://127.0.0.1:3000';
const modelUrl = '/parcalar?brand=chrysler&model=sebring';
const request = async (path, options) => {
  const res = await fetch(base + path, options);
  assert.ok(res.ok, `${path}: ${res.status}`);
  return res.json();
};
const cache = () => JSON.parse(localStorage.getItem('uceloto_cart_v2'));
const sorted = entries => entries.map(x => [x.partId, x.quantity]).sort((a,b) => a[0]-b[0]);

async function check(browser, products, mobile) {
  const name = 'Sepet doğrulama ' + randomUUID();
  const ctx = await browser.newContext({ viewport: mobile ? {width:390,height:844} : {width:1440,height:960}, isMobile:mobile, hasTouch:mobile });
  const sessions = new Set();
  const page = await ctx.newPage();
  const errors=[]; page.on('pageerror', error=> errors.push(error.message));
  if (mobile) {
    // Model an embedded preview that drops BOTH cookies and custom session headers.
    // Actual requests go to the real app; no cart or order responses are mocked.
    await ctx.route(/\/api\/(cart|orders)(?:\?|$)/, async route => {
      const req = route.request();
      const response = await fetch(req.url(), { method: req.method(), headers: {'Content-Type':'application/json'}, body: req.postData() || undefined });
      await route.fulfill({status: response.status, contentType: 'application/json', body: await response.text()});
    });
  }
  const dialog = page.getByRole('dialog', {name:'Alışveriş Sepeti'});
  const add = async (p) => { await page.locator('article').filter({hasText:p.name}).getByRole('button').click(); await dialog.getByText(p.name, {exact:true}).waitFor(); };
  const more = async () => dialog.getByRole('button', {name:'Alışverişe devam et'}).click();
  const verify = async (expected) => {
    const want = sorted(expected);
    await page.waitForFunction(want => {
      const data=JSON.parse(localStorage.getItem('uceloto_cart_v2') || 'null');
      return JSON.stringify(data?.items.map(i=>[i.partId,i.quantity]).sort((a,b)=>a[0]-b[0]))===JSON.stringify(want);
    }, want);
    const data=await page.evaluate(cache); sessions.add(data.sessionId);
    const server=await request('/api/cart',{headers:{'x-cart-session':data.sessionId}});
    assert.deepEqual(sorted(server.items), want);
    assert.equal(server.totalQuantity,expected.reduce((n,i)=>n+i.quantity,0));
    assert.equal(server.subtotalTry, data.items.reduce((n,i)=>n+i.quantity*i.part.priceTry,0));
    assert.equal(await dialog.locator('li').count(),expected.length);
    for(const item of expected){
      const part=products.find(p=>p.id===item.partId);
      await dialog.locator('li').filter({hasText:part.name}).getByText(String(item.quantity),{exact:true}).waitFor();
    }
    return data.sessionId;
  };
  const [a,b,c]=products; const item=(p,q=1)=>({partId:p.id,quantity:q});
  try {
    // Use the real brand/model selector, not just a hardcoded results page.
    await page.goto(base, {waitUntil:'networkidle'});
    await page.getByLabel('Araç markası seçin').selectOption('chrysler');
    await page.getByLabel('Araç modeli seçin').selectOption('sebring');
    await page.getByRole('button',{name:/^Sorgula(?: \(|$)/}).first().click();
    await page.waitForURL(/\/parcalar\?.*model=sebring/);
    await add(a); const sid=await verify([item(a)]); await more();
    // This was the reported regression: A exists locally but the next write
    // can land on an empty server cart. Adding B MUST restore A and add B.
    await request('/api/cart',{method:'DELETE',headers:{'x-cart-session':sid}});
    await add(b); await verify([item(a),item(b)]); await more();
    await page.goto(base+'/parcalar/'+c.slug,{waitUntil:'networkidle'});
    await page.getByRole('button',{name:/Sepete Ekle/}).click();
    await verify([item(a),item(b),item(c)]); await more();
    await page.goto(base+modelUrl,{waitUntil:'networkidle'});
    await add(a); await verify([item(a,2),item(b),item(c)]);
    const row=dialog.locator('li').filter({hasText:b.name});
    await row.getByRole('button',{name:'Artır'}).click();
    await verify([item(a,2),item(b,2),item(c)]);
    await row.getByRole('button',{name:'Ürünü kaldır'}).click();
    await verify([item(a,2),item(c)]);
    await dialog.getByRole('link',{name:'Siparişi Tamamla'}).click();
    await page.waitForURL('**/siparis'); await page.reload({waitUntil:'networkidle'});
    await page.getByRole('heading',{name:'Sipariş Özeti (2 Ürün)'}).waitFor();
    assert.equal(await page.getByText(/Kapıda Kart|Kapıda Nakit|Kapıda Ödeme/i).count(),0);
    assert.equal(await page.getByRole('button',{name:'Mağazada Ödeme'}).count(),0);
    await page.getByRole('button',{name:/Maslak Mağaza/}).click();
    await page.getByRole('button',{name:'Mağazada Ödeme'}).waitFor();
    await page.getByRole('button',{name:/İstanbul Kurye/}).click();
    assert.equal(await page.getByRole('button',{name:'Mağazada Ödeme'}).count(),0);
    await page.getByRole('button',{name:/Maslak Mağaza/}).click();
    await page.getByPlaceholder('Adınız Soyadınız').fill(name);
    await page.getByPlaceholder('0555 555 55 55').fill('0555 000 00 00');
    const submitted=page.waitForResponse(r=>r.url()===base+'/api/orders' && r.request().method()==='POST');
    await page.getByRole('button',{name:/Siparişi Onayla/}).click();
    const res=await submitted; assert.equal(res.status(),201);
    const receipt=await res.json();
    await page.getByRole('heading',{name:'Siparişiniz Alındı!'}).waitFor();
    assert.equal(receipt.order.paymentMethod,'store_payment');
    assert.equal(receipt.order.totalTry,2*a.priceTry+c.priceTry);
    const saved=await db.select().from(orderItems).where(eq(orderItems.orderId,receipt.order.id));
    assert.deepEqual(sorted(saved),sorted([item(a,2),item(c)]));
    await page.reload({waitUntil:'networkidle'});
    await page.getByRole('heading',{name:'Sepetinizde Ürün Bulunmuyor'}).waitFor();
    assert.equal((await page.evaluate(cache)).items.length,0);
    console.log(`${mobile?'Mobile (no cookies/headers)':'Desktop'}: A+B+C → A×2, B×2, C → A×2,C; checkout, price, order lines and clear verified.`);

    // Batch three distinct clicks before the first save response arrives.
    await page.goto(base+modelUrl,{waitUntil:'networkidle'});
    await page.locator('article button').evaluateAll(buttons=>buttons.slice(0,3).forEach(b=>b.click()));
    await verify([item(a),item(b),item(c)]);
    assert.deepEqual(errors,[]);
    console.log('Rapid consecutive adds: all three rows retained.');
  } finally {
    const finalCache=await page.evaluate(cache).catch(()=>null); if(finalCache?.sessionId) sessions.add(finalCache.sessionId);
    await ctx.close();
    // Test orders contain only on-request lines; no stock adjustments are needed.
    await db.delete(orders).where(eq(orders.customerName,name));
    if(sessions.size) await db.delete(cartItems).where(inArray(cartItems.sessionId,Array.from(sessions)));
  }
}

(async()=>{
  let browser;
  try {
    const {items,total}=await request('/api/parts?brand=chrysler&model=sebring&limit=3');
    assert.ok(total>100 && items.length===3); assert.ok(items.every(p=>p.stockQty===0), 'Use this smoke test only with the initial local special-order catalogue');
    for(const [deliveryMethod,paymentMethod] of [['cargo','card_on_delivery'],['store_pickup','card_on_delivery'],['moto_courier','store_payment']]){
      const res=await fetch(base+'/api/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({customerName:'Test',phone:'05550000000',deliveryMethod,paymentMethod,items:[{partId:items[0].id,quantity:1}],address:'Ödeme kuralı testi'})});
      assert.equal(res.status,400);
    }
    browser=await chromium.launch({headless:true});
    await check(browser,items,false); await check(browser,items,true);
  } finally { if(browser) await browser.close(); await pool.end(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
