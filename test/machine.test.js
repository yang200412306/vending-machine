'use strict';

const assert = require('assert');
const { VendingMachine } = require('../src/machine');
const { Inventory } = require('../src/inventory');
const { makeChange } = require('../src/money');

function testMakeChange() {
  assert.deepStrictEqual(makeChange(13), { 10: 1, 1: 3 });
  assert.deepStrictEqual(makeChange(20), { 20: 1 });
  assert.deepStrictEqual(makeChange(0), {});
  console.log('✓ makeChange 找零正确');
}

function testBuySuccess() {
  const machine = new VendingMachine(new Inventory());
  machine.insertMoney(10);
  const res = machine.buy('A1');
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.product.name, '可乐');
  assert.strictEqual(res.changeAmount, 7);
  assert.strictEqual(machine.getBalance(), 0);
  console.log('✓ 购买成功并正确找零');
}

function testInsufficientBalance() {
  const machine = new VendingMachine(new Inventory());
  machine.insertMoney(2);
  const res = machine.buy('B1');
  assert.strictEqual(res.success, false);
  assert.ok(/余额不足/.test(res.message));
  console.log('✓ 余额不足时拒绝购买');
}

function testOutOfStock() {
  const inv = new Inventory();
  inv.find('A3').stock = 0;
  const machine = new VendingMachine(inv);
  machine.insertMoney(10);
  const res = machine.buy('A3');
  assert.strictEqual(res.success, false);
  assert.ok(/售罄/.test(res.message));
  console.log('✓ 售罄商品不可购买');
}

function testInvalidMoney() {
  const machine = new VendingMachine(new Inventory());
  const res = machine.insertMoney(7);
  assert.strictEqual(res.success, false);
  console.log('✓ 不接受非法面额');
}

function testRefund() {
  const machine = new VendingMachine(new Inventory());
  machine.insertMoney(20);
  const res = machine.refund();
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.changeAmount, 20);
  assert.strictEqual(machine.getBalance(), 0);
  console.log('✓ 退余额正确');
}

testMakeChange();
testBuySuccess();
testInsufficientBalance();
testOutOfStock();
testInvalidMoney();
testRefund();
console.log('\n全部测试通过 ✔');
