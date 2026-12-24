'use strict';

const readline = require('readline');
const { VendingMachine } = require('./machine');
const { formatChange, formatMoney } = require('./money');

/** 构建命令行交互界面 */
function createCli() {
  const machine = new VendingMachine();
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  function showProducts() {
    console.log('\n========== 商品列表 ==========');
    for (const p of machine.inventory.list()) {
      console.log(`  ${p.code}  ${p.name}  ${formatMoney(p.price)}  库存 ${p.stock}`);
    }
    console.log('==============================');
  }

  function showMenu() {
    console.log('\n可用操作：[1] 投币  [2] 选购商品  [3] 退余额  [4] 销售记录  [0] 退出');
  }

  function ask(question) {
    return new Promise((resolve) => rl.question(question, resolve));
  }

  async function loop() {
    showMenu();
    const choice = (await ask('请输入操作编号：')).trim();

    switch (choice) {
      case '1': {
        const amount = parseInt((await ask('请投入面额（1 / 5 / 10 / 20 元）：')).trim(), 10);
        const res = machine.insertMoney(amount);
        console.log(res.message);
        break;
      }
      case '2': {
        const code = (await ask('请输入商品编号：')).trim();
        const res = machine.buy(code);
        console.log(res.message);
        if (res.success && res.changeAmount > 0) {
          console.log(`找零明细：${formatChange(res.change)}`);
        }
        break;
      }
      case '3': {
        const res = machine.refund();
        console.log(res.message);
        if (res.success && res.changeAmount > 0) {
          console.log(`找零明细：${formatChange(res.change)}`);
        }
        break;
      }
      case '4': {
        const records = machine.salesRecord();
        if (!records.length) {
          console.log('暂无销售记录');
        } else {
          records.forEach((s, i) => {
            console.log(`  ${i + 1}. ${s.at}  ${s.code} ${s.name} ${s.price}元`);
          });
        }
        break;
      }
      case '0': {
        console.log('感谢使用，再见！');
        rl.close();
        return;
      }
      default:
        console.log('无效操作，请重新选择');
    }

    showProducts();
    console.log(`当前余额：${machine.getBalance()} 元`);
    loop();
  }

  return { run: loop, rl };
}

module.exports = { createCli };
