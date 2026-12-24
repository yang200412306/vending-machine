'use strict';

/** 机器接受的投币面额（单位：元）：1 元硬币，5 / 10 / 20 元纸币 */
const ACCEPTED_DENOMINATIONS = [1, 5, 10, 20];

/** 找零使用的面额（单位：元），由大到小用于贪心找零 */
const CHANGE_DENOMINATIONS = [20, 10, 5, 1];

/** 判断投入金额是否为机器接受的合法面额 */
function isAcceptedAmount(amount) {
  return Number.isInteger(amount) && ACCEPTED_DENOMINATIONS.includes(amount);
}

/**
 * 贪心找零：把指定金额拆成面额组合。
 * @param {number} amount 待找零金额（整数元）
 * @returns {Object|null} 形如 { 20: 1, 1: 3 }；金额非法或无法找零时返回 null
 */
function makeChange(amount) {
  if (!Number.isInteger(amount) || amount < 0) return null;

  const change = {};
  let remaining = amount;

  for (const denom of CHANGE_DENOMINATIONS) {
    if (remaining >= denom) {
      const count = Math.floor(remaining / denom);
      change[denom] = count;
      remaining -= count * denom;
    }
  }

  if (remaining !== 0) return null;
  return change;
}

/** 将找零明细格式化为可读字符串，例如 "1×10元 + 3×1元" */
function formatChange(change) {
  if (!change) return '';
  return Object.entries(change)
    .map(([denom, count]) => `${count}×${denom}元`)
    .join(' + ');
}

/** 金额格式化：统一输出为 “x元” */
function formatMoney(n) {
  return `${Number(n).toFixed(0)}元`;
}

module.exports = {
  ACCEPTED_DENOMINATIONS,
  CHANGE_DENOMINATIONS,
  isAcceptedAmount,
  makeChange,
  formatChange,
  formatMoney,
};
