/*
 * @Author: zhuhh zhuhh@nengfeng.com.cn
 * @Date: 2024-12-18 11:20:01
 * @LastEditors: zhuhh zhuhh@nengfeng.com.cn
 * @LastEditTime: 2024-12-18 14:51:46
 * @FilePath: \weChatBot\app\controller\chatRedis.js
 * @Description:
 */
// controller/chat.js
const Controller = require("egg").Controller;

class chatRedis extends Controller {
  async reply() {
    const { ctx, service } = this;
    const { userId, message } = ctx.request.query;
    if (!userId || !message) {
      ctx.throw(400, "userId 和 message 是必需的");
    }
    // 添加消息
    await service.chatRedis.addMessage(userId, message);
    // 获取历史消息
    const history = await service.chatRedis.getMessages(userId);

    // 模拟回复
    const reply = `您发送的最新消息是: ${message}`;
    ctx.body = {
      reply,
      history, // 返回一小时内的消息记录
    };
  }

  async getMsg() {
    const { ctx, service } = this;
    const { userId } = ctx.request.query;
    // 获取历史消息
    const history = await service.chatRedis.getMessages(userId);
    ctx.body = {
      history, // 返回一小时内的消息记录
    };
  }

  async clearMsg() {
    const { ctx, service } = this;
    const { userId } = ctx.request.query;
    // 清除历史消息
    await service.chatRedis.clearMessages(userId);
    ctx.body = {
      msg: "OK",
    };
  }
}

module.exports = chatRedis;
