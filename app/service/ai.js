const { OpenAI } = require("openai");
const { Service } = require("egg");

class AiService extends Service {
  openai = new OpenAI({
    apiKey: this.ctx.app.config.aiConfig.apikey, // 这是默认配置，可以省略
    baseURL: this.ctx.app.config.aiConfig.baseURL,
  });
  async sendMsg(msg) {
    const { ctx } = this;
    const url = `${
      this.ctx.app.config.aiConfig.baseURL || "https://api.x.ai/v1"
    }/chat/completions`;
    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${this.ctx.app.config.aiConfig.apikey}`,
    };
    const data = {
      messages: msg,
      model: this.ctx.app.config.aiConfig.module || "grok-beta",
      stream: false,
      temperature: 0,
    };
    console.log("要发送的数据", data.messages);
    try {
      const res = await ctx.curl(url, {
        method: "POST",
        data: JSON.stringify(data),
        headers: headers,
        timeout: 30000,
        dataType: "json",
      });
      // 处理响应
      const msg = {
        result: res.data.choices[0].message.content,
        data: res.data,
      };
      return msg;
    } catch (error) {
      const msg = {
        error_code: "500",
        message: error.message,
      };
      return msg;
    }
  }
}

module.exports = AiService;
