'use strict';

/* 初始商品清单，与 src/inventory.js 保持一致 */
const PRODUCTS = [
  { code: 'A1', name: '可乐', price: 3, stock: 10 },
  { code: 'A2', name: '雪碧', price: 3, stock: 10 },
  { code: 'A3', name: '矿泉水', price: 2, stock: 15 },
  { code: 'B1', name: '薯片', price: 6, stock: 8 },
  { code: 'B2', name: '巧克力', price: 8, stock: 6 },
  { code: 'C1', name: '咖啡', price: 5, stock: 10 },
];

const ACCEPTED = [1, 5, 10, 20];
const CHANGE_DENOMS = [20, 10, 5, 1];

let products = PRODUCTS.map((p) => ({ ...p }));
let balance = 0;
let sales = [];

/* ---------- 金额 / 找零 ---------- */

function makeChange(amount) {
  if (!Number.isInteger(amount) || amount < 0) return null;
  const change = {};
  let remaining = amount;
  for (const denom of CHANGE_DENOMS) {
    if (remaining >= denom) {
      const count = Math.floor(remaining / denom);
      change[denom] = count;
      remaining -= count * denom;
    }
  }
  return remaining === 0 ? change : null;
}

function formatChange(change) {
  if (!change) return '';
  return CHANGE_DENOMS.filter((d) => change[d])
    .map((d) => `${change[d]}×${d}元`)
    .join(' + ');
}

/* ---------- DOM 引用 ---------- */

const gridEl = document.getElementById('grid');
const balanceEl = document.getElementById('balance');
const messageEl = document.getElementById('message');
const recordsEl = document.getElementById('records');
const coinsEl = document.getElementById('coins');

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = 'message' + (type ? ` ${type}` : '');
}

/* ---------- 业务操作 ---------- */

function insertMoney(amount) {
  if (!ACCEPTED.includes(amount)) {
    showMessage('仅接受面额：1、5、10、20 元', 'error');
    return;
  }
  balance += amount;
  showMessage(`已投入 ${amount} 元，当前余额 ${balance} 元`, 'success');
  render();
}

function buy(code) {
  const product = products.find((p) => p.code === code);

  if (!product) return showMessage('商品编号不存在，请重新选择', 'error');
  if (product.stock <= 0) return showMessage(`「${product.name}」已售罄`, 'error');
  if (balance < product.price) {
    return showMessage(`余额不足：需 ${product.price} 元，当前余额 ${balance} 元，请继续投币`, 'error');
  }

  const changeAmount = balance - product.price;
  const change = makeChange(changeAmount);

  product.stock -= 1;
  sales.push({
    code: product.code,
    name: product.name,
    price: product.price,
    at: new Date().toLocaleString(),
  });
  balance = 0;

  const detail = changeAmount > 0 ? `，找零 ${changeAmount} 元（${formatChange(change)}）` : '';
  showMessage(`购买成功：「${product.name}」，请取走商品${detail}`, 'success');
  render();
}

function refund() {
  if (balance <= 0) return showMessage('当前没有可退余额', 'error');
  const amount = balance;
  balance = 0;
  showMessage(`已退余额 ${amount} 元`, 'success');
  render();
}

/* ---------- 渲染 ---------- */

function render() {
  balanceEl.textContent = `${balance} 元`;

  gridEl.innerHTML = '';
  products.forEach((p) => {
    const card = document.createElement('div');
    card.className = 'product-card' + (p.stock <= 0 ? ' soldout' : '');
    card.innerHTML = `
      <span class="product-code">${p.code}</span>
      <span class="product-name">${p.name}</span>
      <span class="product-price">${p.price} 元</span>
      <span class="product-stock">库存 ${p.stock}</span>
      <button class="btn btn-primary" ${p.stock <= 0 ? 'disabled' : ''} data-buy="${p.code}">购买</button>
    `;
    gridEl.appendChild(card);
  });

  recordsEl.innerHTML = sales.length
    ? sales
        .map(
          (s, i) =>
            `<li>${i + 1}. ${s.at}　${s.code} ${s.name}　${s.price} 元</li>`
        )
        .join('')
    : '<li class="empty">暂无记录</li>';
}

/* ---------- 事件绑定 ---------- */

ACCEPTED.forEach((amount) => {
  const coin = document.createElement('button');
  coin.className = 'coin';
  coin.textContent = `${amount} 元`;
  coin.addEventListener('click', () => insertMoney(amount));
  coinsEl.appendChild(coin);
});

gridEl.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-buy]');
  if (btn) buy(btn.dataset.buy);
});

document.getElementById('refund').addEventListener('click', refund);

render();
