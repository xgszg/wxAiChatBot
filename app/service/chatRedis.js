/*
 * @Author: zhuhh zhuhh@nengfeng.com.cn
 * @Date: 2024-12-18 10:42:27
 * @LastEditors: zhuhh zhuhh@nengfeng.com.cn
 * @LastEditTime: 2024-12-18 14:45:45
 * @FilePath: \weChatBot\app\service\chatRedis.js
 * @Description: 
 */
const Service = require('egg').Service;

class chatRedis extends Service {
  // 添加消息
  async addMessage(userId, message, role = 'user') {
    const redisKey = `chat:${userId}`;
    // 添加消息到 Redis 列表
    await this.app.redis.rpush(redisKey, JSON.stringify({ 
      role: role,
      content: message,
    }));
    // 设置过期时间
    await this.app.redis.expire(redisKey, this.ctx.app.config.aiConfig.chatInterval);
  }
  // 获取规定时间内的消息
  async getMessages(userId) {
    const redisKey = `chat:${userId}`;
    const data = await this.app.redis.lrange(redisKey, 0, -1);
    return data.map((item) => JSON.parse(item));
  }
  async clearMessages(userId) {
    const redisKey = `chat:${userId}`;
    await this.app.redis.del(redisKey);
  }
}

module.exports = chatRedis;
