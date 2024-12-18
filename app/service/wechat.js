const { Service } = require("egg");

const { WechatyBuilder, ScanStatus } = require("wechaty");
const qrcode = require("qrcode-terminal");

let ctx;
let wechaty;
let startStatus = false;

const onMessage = async (message) => {
  const getTimestamp = () => {
    const now = new Date();
    const pad = (num) => String(num).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  };

  if (message.self()) {
    return;
  }

  console.log(`[${getTimestamp()}] 收到消息: ${message}`);
  if (message.type() === wechaty.Message.Type.Text) {
    const userMsg = await message.text();
    if (userMsg == "摸鱼") {
      let msg = await ctx.service.wechat.moyuban();
      message.say(msg);
    } else if (userMsg == "清空聊天记录") {
      await ctx.service.chatRedis.clearMessages(message.talker().id);
      message.say("记忆已清空");
    } else {
      try {
        let msgRecord = [];
        let history = await ctx.service.chatRedis.getMessages(
          message.talker().id
        );
        if (history.length > 0) {
          msgRecord = history;
          if ((history.length - 1) / 2 >= ctx.app.config.aiConfig.chatHistory) {
            let res = `在${(
              ctx.app.config.aiConfig.chatInterval / 3600
            ).toFixed(2)}小时内,您的聊天记录已超过${
              ctx.app.config.aiConfig.chatHistory
            }条，请发送"清空聊天记录"后再使用。`;
            console.log(`[${getTimestamp()}] 回复: ${res}`);
            message.say(res);
            return;
          }
        } else {
          msgRecord.push({
            role: "system",
            content:
              "你是xgs,一个智能助手，请根据用户的问题，提供简洁、准确的答案.",
          });
          await ctx.service.chatRedis.addMessage(
            message.talker().id,
            "你是xgs,一个智能助手，请根据用户的问题，提供简洁、准确的答案.",
            "system"
          );
        }
        msgRecord.push({
          role: "user",
          content: userMsg,
        });
        await ctx.service.chatRedis.addMessage(
          message.talker().id,
          userMsg,
          "user"
        );
        let res = await ctx.service.ai.sendMsg(msgRecord);
        if (res) {
          if (res.error_code) {
            message.say(JSON.stringify(res));
            console.log(`[${getTimestamp()}] 报错: ${JSON.stringify(res)}`);
          } else {
            if (res.result) {
              message.say(res.result);
              await ctx.service.chatRedis.addMessage(
                message.talker().id,
                res.result,
                "assistant"
              );
              console.log(`[${getTimestamp()}] 回复: ${res.result}`);
            }
          }
        } else {
          message.say("生成回复失败");
        }
      } catch (error) {
        console.log(`[${getTimestamp()}] ${error}`);
        message.say(JSON.stringify(error));
      }
    }
  }
};

const onLogout = (user) => {
  console.log(`用户 ${user} 退出成功`);
};
const onLogin = async (user) => {
  console.log(`机器人${user}登录成功`);
  await sayToAdmin(`机器人${user}启动成功`);
};
const onError = console.error;
const onScan = (code, status) => {
  // status: 2代表链接等待调用，3代表链接已打开，这个链接实际上是提供一个登录的二维码供扫描
  if (status === ScanStatus.Waiting) {
    // status: 2代表等待，3代表扫码完成
    qrcode.generate(
      code,
      {
        small: true,
      },
      console.log
    );
  }
};

const sayToAdmin = async (message) => {
  let adminName = ctx.app.config.aiConfig.adminName;
  if (!adminName) return;
  try {
    wechaty.Contact.find(adminName).then(async (contact) => {
      await contact.say(message);
    });
  } catch (err) {
    console.log(`发送信息:${message}，失败`);
  }
};

const sayToPeopel = async (peoples, message) => {
  if (!peoples) return;
  try {
    wechaty.Contact.find(peoples).then(async (contact) => {
      await contact?.say(message);
    });
  } catch (err) {
    console.log(`发送信息:${message}，失败`);
  }
};

const friendship = async (friendship) => {
  let isAutoAccept = ctx.app.config.isAutoAcceptFriendship || false;
  try {
    if (friendship.type() === FriendshipType.Receive && isAutoAccept) {
      await friendship.accept();
      await sayToAdmin(
        `自动通过好友申请,验证消息：${friendship?.payload?.hello}`
      );
    }
  } catch (err) {
    console.log(err);
    await sayToAdmin(`自动同意添加好友失败！`);
  }
};

class WechatService extends Service {
  async startBot() {
    ctx = this.ctx;
    if (startStatus && wechaty) {
      if (wechaty.isLoggedIn) {
        await wechaty.logout();
      }
      await wechaty.stop();
      startStatus = false;
      wechaty = null;
    }
    wechaty = await WechatyBuilder.build({ name: "xgs" });
    wechaty
      .on("scan", onScan)
      .on("login", onLogin)
      .on("logout", onLogout)
      .on("error", onError)
      .on("message", onMessage)
      .on("friendship", friendship);
    await wechaty.start();
    startStatus = true;
  }

  async moyuban() {
    let res = await ctx.curl("https://moyu.awsl.icu/api/moyu_json?day=10", {
      method: "GET",
      timeout: 30000,
      dataType: "json",
    });
    return res.data;
  }

  async sendMsg(peoples, message) {
    if (!peoples) return;
    if (Array.isArray(peoples)) {
      peoples.forEach(async (people) => {
        await sayToPeopel(people, message);
      });
    } else {
      await sayToPeopel(peoples, message);
    }
  }
}

module.exports = WechatService;
