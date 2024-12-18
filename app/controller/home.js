const { Controller } = require("egg");

class HomeController extends Controller {
  async index() {
    const { ctx } = this;
    ctx.body = "hi, egg";
  }
  async getMsg() {
    const { ctx } = this;
    try {
      let msgRecord = [
        {
          role: "system",
          content:
            "你是xgs,一个智能助手，请根据用户的问题，提供简洁、准确的答案.",
        },
        {
          role: "user",
          content: "你好",
        },
      ];
      let res = await ctx.service.ai.sendMsg(msgRecord);
      if (res) {
        if (res.error_code) {
          ctx.body = JSON.stringify(res);
          console.log(`报错: ${JSON.stringify(res)}`);
        } else {
          if (res.result) {
            ctx.body = res.result;
            console.log(`回复: ${res.result}`);
          }
        }
      }
    } catch (error) {
      console.log(error);
      ctx.body = "没有发送请求";
    }
  }
  async sendChatCompletion() {
    const { ctx } = this;
    const url = "https://api.x.ai/v1/chat/completions";
    const headers = {
      "Content-Type": "application/json",
      Authorization:
        "Bearer xai-wL0lTdBZopwKsZA70KUE4ALuNLcMQj0PKdAmS1RZj5FkwQ7GZmPiV6WvhAGkL3C5fqAKfZ8DVfpvS225",
    };
    const data = {
      messages: [
        {
          role: "system",
          content: "You are a test assistant.",
        },
        {
          role: "user",
          content: "Testing. Just say hi and hello world and nothing else.",
        },
      ],
      model: "grok-beta",
      stream: false,
      temperature: 0,
    };

    try {
      const res = await ctx.curl(url, {
        method: "POST",
        data: JSON.stringify(data),
        headers: headers,
        timeout: 30000,
        dataType: "json",
      });
      // 处理响应
      ctx.body = res.data;
    } catch (error) {
      // 处理错误
      ctx.status = 500;
      ctx.body = {
        error: "Failed to send chat completion request",
        details: error.message,
      };
    }
  }
  // async getMoyuMessage() {
  //   const { ctx } = this;
  //   let res = await ctx.service.wechat.moyuban();
  //   ctx.body = res;
  // }
}

module.exports = HomeController;
