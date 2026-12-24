'use strict';

const { Inventory } = require('./inventory');
const { isAcceptedAmount, makeChange } = require('./money');

/**
 * 自动贩卖机核心逻辑：投币、选购、找零、退余额、销售记录。
 * 与界面（CLI）解耦，可单独在测试或其他界面中复用。
 */
class VendingMachine {
  constructor(inventory) {
    this.inventory = inventory || new Inventory();
    /** 当前已投入但尚未消费的余额（元） */
    this.balance = 0;
    /** 销售记录列表 */
    this.sales = [];
  }

  /** 当前余额 */
  getBalance() {
    return this.balance;
  }

  /**
   * 投币。仅接受 1 / 5 / 10 / 20 元面额。
   * @returns {{ success: boolean, message: string }}
   */
  insertMoney(amount) {
    if (!isAcceptedAmount(amount)) {
      return { success: false, message: '仅接受面额：1、5、10、20 元' };
    }
    this.balance += amount;
    return {
      success: true,
      message: `已投入 ${amount} 元，当前余额 ${this.balance} 元`,
    };
  }

  /**
   * 选购商品：校验编号、库存、余额，通过后扣库存、记账并找零。
   * @returns {{ success: boolean, message: string, product?: object, paid?: number, changeAmount?: number, change?: object }}
   */
  buy(code) {
    const product = this.inventory.find(code);

    if (!product) {
      return { success: false, message: '商品编号不存在，请重新输入' };
    }
    if (product.stock <= 0) {
      return { success: false, message: `「${product.name}」已售罄` };
    }
    if (this.balance < product.price) {
      return {
        success: false,
        message: `余额不足：需 ${product.price} 元，当前余额 ${this.balance} 元，请继续投币`,
      };
    }

    const changeAmount = this.balance - product.price;
    const change = makeChange(changeAmount);
    if (!change) {
      return { success: false, message: '无法找零，请联系管理员' };
    }

    this.inventory.deduct(code);
    this.sales.push({
      code: product.code,
      name: product.name,
      price: product.price,
      at: new Date().toISOString(),
    });
    this.balance = 0;

    return {
      success: true,
      product: { ...product },
      paid: product.price,
      changeAmount,
      change,
      message: `购买成功：「${product.name}」，请取走商品；找零 ${changeAmount} 元`,
    };
  }

  /** 退回当前全部余额 */
  refund() {
    if (this.balance <= 0) {
      return { success: false, message: '当前没有可退余额' };
    }
    const change = makeChange(this.balance);
    const amount = this.balance;
    this.balance = 0;
    return { success: true, changeAmount: amount, change, message: `已退余额 ${amount} 元` };
  }

  /** 返回销售记录的拷贝 */
  salesRecord() {
    return this.sales.slice();
  }
}

module.exports = { VendingMachine };
