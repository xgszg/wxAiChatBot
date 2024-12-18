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
};
