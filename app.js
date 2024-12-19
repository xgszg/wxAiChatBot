/*
 * @Author: zhuhh zhuhh@nengfeng.com.cn
 * @Date: 2024-12-10 16:29:51
 * @LastEditors: zhuhh zhuhh@nengfeng.com.cn
 * @LastEditTime: 2024-12-19 14:40:56
 * @FilePath: \weChatBot\app.js
 * @Description: 
 */
module.exports = app => {
 
	app.beforeStart(async () => {
		// 应用会等待这个函数执行完成才启动
	});
 
	app.ready(async () => {
		let ctx = app.createAnonymousContext();
        // await ctx.service.wechat.startBot(); //初始化BOT
	})
 
	app.beforeClose(async () => {
	})
};