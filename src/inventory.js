'use strict';

/** 初始商品清单：编号、名称、单价（元）、库存 */
const DEFAULT_PRODUCTS = [
  { code: 'A1', name: '可乐', price: 3, stock: 10 },
  { code: 'A2', name: '雪碧', price: 3, stock: 10 },
  { code: 'A3', name: '矿泉水', price: 2, stock: 15 },
  { code: 'B1', name: '薯片', price: 6, stock: 8 },
  { code: 'B2', name: '巧克力', price: 8, stock: 6 },
  { code: 'C1', name: '咖啡', price: 5, stock: 10 },
];

class Inventory {
  /**
   * @param {Array} [products] 自定义商品清单，缺省使用 DEFAULT_PRODUCTS
   */
  constructor(products = DEFAULT_PRODUCTS) {
    this.products = products.map((p) => ({ ...p }));
  }

  /** 按编号查找商品，编号大小写不敏感；不存在返回 null */
  find(code) {
    const target = String(code || '').trim().toUpperCase();
    return this.products.find((p) => p.code === target) || null;
  }

  /** 返回全部商品的浅拷贝列表 */
  list() {
    return this.products.map((p) => ({ ...p }));
  }

  /** 售出一件商品并扣减库存；商品不存在或已售罄时抛出错误 */
  deduct(code) {
    const product = this.find(code);
    if (!product) throw new Error('商品编号不存在');
    if (product.stock <= 0) throw new Error('该商品已售罄');
    product.stock -= 1;
    return product;
  }

  /** 为指定商品补货 */
  restock(code, qty) {
    const product = this.find(code);
    if (!product) throw new Error('商品编号不存在');
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error('补货数量必须是正整数');
    }
    product.stock += qty;
    return product;
  }
}

module.exports = { Inventory, DEFAULT_PRODUCTS };
