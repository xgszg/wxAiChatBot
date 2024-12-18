module.exports = {
  schedule: {
    cron: '0 0 8 ? * *',
    // innterval: "1d", // 1天执行一次
    type: "all", // 指定所有的 worker 都需要执行
    immediate: false, //是否项目启动就执行一次定时任务
  },
  async task(ctx) {
    // 函数名task不能改
    let people = ctx.app.config.aiConfig.taskUserList;
    let msg = await ctx.service.wechat.moyuban();
    await ctx.service.wechat.sendMsg(people, msg); //检查AccessToken
  },
};
