/*
 * @Author: zhuhh zhuhh@nengfeng.com.cn
 * @Date: 2024-12-16 15:38:22
 * @LastEditors: zhuhh zhuhh@nengfeng.com.cn
 * @LastEditTime: 2024-12-19 11:07:02
 * @FilePath: \weChatBot\app\schedule\task.js
 * @Description: 定时任务js
 */
module.exports = {
  schedule: {
    cron: '0 0 8 ? * *',
    type: "all", // 指定所有的 worker 都需要执行
    immediate: false, //是否项目启动就执行一次定时任务
  },
  async task(ctx) {
    // 函数名task不能改
    // let people = ctx.app.config.aiConfig.taskUserList;
    let people = await ctx.service.redisTool.getList("taskUserList");
    let msg = await ctx.service.wechat.moyuban();
    await ctx.service.wechat.sendMsg(people, msg); //发送消息
  },
};
