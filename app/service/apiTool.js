/*
 * @Author: zhuhh zhuhh@nengfeng.com.cn
 * @Date: 2024-12-19 14:42:10
 * @LastEditors: zhuhh zhuhh@nengfeng.com.cn
 * @LastEditTime: 2024-12-20 09:22:22
 * @FilePath: \weChatBot\app\service\apiTool.js
 * @Description: API工具
 */
const Service = require("egg").Service;

class apiTool extends Service {
  baseUrl = this.ctx.app.config.toolConfig.baseURL;
  token = this.ctx.app.config.toolConfig.token;

  /**
   * 天气查询接口
   * @param {*} city 查询城市
   * @returns
   */
  async tianqi(city) {
    const { ctx } = this;
    const { data } = await ctx.curl(
      `${this.baseUrl}/api/tianqi?token=${this.token}&city=${city}`,
      {
        method: "GET",
        timeout: 30000,
        dataType: "json",
      }
    );
    return data.data;
  }
  /**
   * 7天天气预报
   * @param {*} city 查询城市
   * @returns
   */
  async tianqiSeven(city) {
    const { ctx } = this;
    const { data } = await ctx.curl(
      `${this.baseUrl}/api/tianqi/seven?token=${this.token}&city=${city}`,
      {
        method: "GET",
        timeout: 30000,
        dataType: "json",
      }
    );
    return data.data;
  }
  /**
   * 早报信息获取接口
   * @returns {Promise<Object>} 返回早报信息的Promise
   */
  async zaobao() {
    const { ctx } = this;
    const { data } = await ctx.curl(
      `${this.baseUrl}/api/zaobao?token=${this.token}`,
      {
        method: "GET",
        timeout: 30000,
        dataType: "json",
      }
    );
    return data.data;
  }

  /**
   * 随机获取舔狗消息
   * @returns {Promise<Object>} 返回舔狗消息的Promise
   */
  async dog() {
    const { ctx } = this;
    const { data } = await ctx.curl(
      `${this.baseUrl}/api/dog?token=${this.token}`,
      {
        method: "GET",
        timeout: 30000,
        dataType: "json",
      }
    );
    return data.data;
  }
  /**
   * 获取微博热榜
   * @returns {Promise<Object>}
   */
  async wbHot() {
    const { ctx } = this;
    const { data } = await ctx.curl(
      `https://api.vvhan.com/api/hotlist/wbHot?time=${Date.now()}`,
      {
        method: "GET",
        timeout: 30000,
        dataType: "json",
      }
    );
    return {
      update_time: data.update_time,
      list: data.data,
    };
  }
}

module.exports = apiTool;
