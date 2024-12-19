const Service = require("egg").Service;

class redisTool extends Service {
  /**
   * 设置值
   * @param {string} key - key
   * @param {*} value - value
   * @param {number} [seconds=0] - 过期时间，以秒为单位。0表示没有过期时间
   * @returns {Promise<void>}
   */
  async set(key, value, seconds = 0) {
    if (seconds > 0) {
      await this.app.redis.set(key, value, "EX", seconds);
    } else {
      await this.app.redis.set(key, value);
    }
  }

  async rpush(key, value, seconds = 0) {
    await this.app.redis.rpush(key, value);
    if (seconds > 0) {
      await this.app.redis.expire(key, seconds);
    } else {
      await this.app.redis.persist(key);
    }
  }

  /**
   * 从列表中移除指定数量的元素
   * @param {string} key - 列表的键
   * @param {number} count - 要移除的元素数量
   * @param {*} value - 要移除的元素值
   * @returns {Promise<number>} - 返回被移除的元素数量
   */
  async lrem(key, count, value) {
    return await this.app.redis.lrem(key, count, value);
  }

  /**
   * 获取指定键的值
   * @param {string} key - 要获取值的键
   * @returns {Promise<*>} - 返回解析后的值
   */
  async get(key) {
    return await this.app.redis.get(key);
  }
  /**
   * 获取List
   * @param {string} key - 要获取值的键
   * @returns {Promise<Array<*> >} - 返回解析后的列表
   */
  async getList(key) {
    const data = await this.app.redis.lrange(key, 0, -1);
    return data;
  }

  /**
   * 清除指定键的值
   * @param {string} key - 要清除的键
   * @returns {Promise<void>}
   */
  async clear(key) {
    await this.app.redis.del(key);
  }
}

module.exports = redisTool;
