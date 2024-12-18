/*
 * @Author: zhuhh zhuhh@nengfeng.com.cn
 * @Date: 2024-12-10 10:58:33
 * @LastEditors: zhuhh zhuhh@nengfeng.com.cn
 * @LastEditTime: 2024-12-18 13:49:39
 * @FilePath: \weChatBot\config\config.default.js
 * @Description:
 */
/* eslint valid-jsdoc: "off" */

/**
 * @param {Egg.EggAppInfo} appInfo app info
 */
module.exports = (appInfo) => {
  /**
   * built-in config
   * @type {Egg.EggAppConfig}
   **/
  const config = (exports = {});

  // use for cookie sign key, should change to your own and keep security
  config.keys = appInfo.name + "_1733799505590_1470";

  // add your middleware config here
  config.middleware = [];

  // add your user config here
  const userConfig = {
    // myAppName: 'egg',
  };
  config.redis = {
    client: {
      host: "127.0.0.1",
      port: 6379,
      password: null,
      db: 2,
    },
  };

  // 这里放你的Ai配置
  config.aiConfig = {
    module: "grok-beta",
    baseURL: "https://api.x.ai/v1",
    apikey:
      "xai-wL0lTdBZopwKsZA70KUE4ALuNLcMQj0PKdAmS1RZj5FkwQ7GZmPiV6WvhAGkL3C5fqAKfZ8DVfpvS225", //API Key
    adminName: "小怪兽", // 管理员微信昵称
    isAutoAcceptFriendship: true, // 是否自动通过好友申请
    taskUserList: ["小怪兽"], // 定时任务发送用户微信昵称
    chatInterval: 3600, // 记录多少秒以内的对话（单位：秒）
    chatHistory: 100, // 规定时间内最多对话多少次
  };

  return {
    ...config,
    ...userConfig,
  };
};

exports.mysql = {
  // 单数据库信息配置
  client: {
    // host
    host: "149.104.27.190",
    // 端口号
    port: "3306",
    // 用户名
    user: "wechat",
    // 密码
    password: "root1234",
    // 数据库名
    database: "wechat",
  },
  // 是否加载到 app 上，默认开启
  app: true,
  // 是否加载到 agent 上，默认关闭
  agent: false,
};
