module.exports = app => {
 
	app.beforeStart(async () => {
		// 应用会等待这个函数执行完成才启动
	});
 
	app.ready(async () => {
		let ctx = app.createAnonymousContext();
        await ctx.service.wechat.startBot(); //初始化BOT
	})
 
	app.beforeClose(async () => {
	})
};