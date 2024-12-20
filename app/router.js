/*
 * @Author: zhuhh zhuhh@nengfeng.com.cn
 * @Date: 2024-12-10 10:58:33
 * @LastEditors: zhuhh zhuhh@nengfeng.com.cn
 * @LastEditTime: 2024-12-20 15:41:37
 * @FilePath: \weChatBot\app\router.js
 * @Description: 
 */
/**
 * @param {Egg.Application} app - egg application
 */
module.exports = app => {
  const { router, controller } = app;
  router.get('/', controller.home.index);
  router.get('/getMsg', controller.home.getMsg);
  router.get('/test', controller.home.sendChatCompletion);
  router.get('/chatRedis', controller.chatRedis.reply);
  router.get('/getmessage', controller.chatRedis.getMsg);
  router.get('/clearmessage', controller.chatRedis.clearMsg);
  router.get('/apiTool/tianqi', controller.apiTool.tianqi);
  router.get('/apiTool/tianqiSeven', controller.apiTool.tianqiSeven);
  router.get('/apiTool/zaobao', controller.apiTool.zaobao);
  router.get('/apiTool/dog', controller.apiTool.dog);
  router.get('/apiTool/wbHot', controller.apiTool.wbHot);
};
