'use strict';

const test = require('node:test');
const assert = require('node:assert');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function makeProduct(stock, reserved) {
  return {
    id: 7,
    sku: 'TEST-007',
    name: 'Test item',
    hsn: '1234',
    price: 10,
    stock,
    reserved
  };
}

test('CURRENT BEHAVIOUR: check accepts qty equal to one sellable unit', function () {
  const products = [makeProduct(1, 0)];

  assert.deepStrictEqual(inventory.check(products, [{ id: 7, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects qty greater than one sellable unit', function () {
  const products = [makeProduct(1, 0)];

  assert.deepStrictEqual(inventory.check(products, [{ id: 7, qty: 2 }]), {
    ok: false,
    msg: 'Test item is out of stock (1 sellable available)'
  });
});

test('CURRENT BEHAVIOUR: check accepts qty zero when sellable stock is one', function () {
  const products = [makeProduct(1, 0)];

  assert.deepStrictEqual(inventory.check(products, [{ id: 7, qty: 0 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: stock 4 reserved 3 gives one sellable unit, which check accepts', function () {
  const products = [makeProduct(4, 3)];

  assert.deepStrictEqual(inventory.check(products, [{ id: 7, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: reserve then cancel of pending order restores stock', function () {
  const product = makeProduct(4, 3);
  // Match routes/orders.js line-item shape: id, sku, name, hsn, price, qty.
  const items = [{
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 1
  }];
  const db = {
    products: [product],
    orders: [{
      id: 1001,
      status: 'pending',
      paymentMode: 'cash',
      customerId: null,
      items: items,
      total: 10
    }]
  };

  const beforeOrder = { stock: product.stock, reserved: product.reserved };
  inventory.reserve(db.products, items);
  const afterReserve = { stock: product.stock, reserved: product.reserved };
  const result = orders.cancel(db, 1001, 'characterization');
  const afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepStrictEqual(beforeOrder, { stock: 4, reserved: 3 });
  assert.deepStrictEqual(afterReserve, { stock: 3, reserved: 3 });
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.order.status, 'cancelled');
  assert.deepStrictEqual(afterCancel, { stock: 4, reserved: 3 });
});

test('CORRECT BEHAVIOUR: prevent oversell and restore stock once on cancel', function () {
  const product = makeProduct(2, 1);
  const items = [{
    id: product.id,
    sku: product.sku,
    name: product.name,
    hsn: product.hsn,
    price: product.price,
    qty: 1
  }];
  const db = {
    products: [product],
    orders: [{
      id: 1002,
      status: 'pending',
      paymentMode: 'cash',
      customerId: null,
      items: items,
      total: 10
    }]
  };

  const beforeOrder = { stock: product.stock, reserved: product.reserved };
  const checkResult = inventory.check(db.products, items);
  const duplicateLineCheck = inventory.check(db.products, [items[0], items[0]]);
  inventory.reserve(db.products, items);
  const afterReserve = { stock: product.stock, reserved: product.reserved };
  const firstCancel = orders.cancel(db, 1002, 'characterization');
  const afterFirstCancel = { stock: product.stock, reserved: product.reserved };
  const secondCancel = orders.cancel(db, 1002, 'duplicate cancellation');
  const afterSecondCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepStrictEqual({
    checkResult,
    duplicateLineCheck,
    beforeOrder,
    afterReserve,
    firstCancelOk: firstCancel.ok,
    afterFirstCancel,
    secondCancelOk: secondCancel.ok,
    afterSecondCancel
  }, {
    checkResult: { ok: true },
    duplicateLineCheck: {
      ok: false,
      msg: 'Test item is out of stock (1 sellable available)'
    },
    beforeOrder: { stock: 2, reserved: 1 },
    afterReserve: { stock: 1, reserved: 1 },
    firstCancelOk: true,
    afterFirstCancel: { stock: 2, reserved: 1 },
    secondCancelOk: false,
    afterSecondCancel: { stock: 2, reserved: 1 }
  });
});
