const { Service } = require("egg");

const { WechatyBuilder, ScanStatus } = require("wechaty");
const { FileBox } = require("file-box");
const qrcode = require("qrcode-terminal");
let ctx;
let wechaty;
let startStatus = false;

const sleep = (time) => {
  return new Promise((resolve) => {
    setTimeout(resolve, time);
  });
};

const getTimestamp = () => {
  const now = new Date();
  const pad = (num) => String(num).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
    now.getDate()
  )} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
};

const checkIsAdmin = async (message) => {
  if (message.talker().name() != ctx.app.config.aiConfig.adminName) {
    await message.say("BIG胆，你没有权限操作!");
    console.log(
      `[${getTimestamp()}] [${message
        .talker()
        .name()}]没有权限查看定时发送联系人`
    );
    return false;
  } else {
    return true;
  }
};

const handleChatLogic = async (message, userMsg, talkerId) => {
  // 聊天逻辑处理
  try {
    let history = await ctx.service.chatRedis.getMessages(talkerId);
    if (history.length > 0) {
      if ((history.length - 1) / 2 >= ctx.app.config.aiConfig.chatHistory) {
        const res = `在${(ctx.app.config.aiConfig.chatInterval / 3600).toFixed(
          2
        )}小时内,您的聊天记录已超过${
          ctx.app.config.aiConfig.chatHistory
        }条，请发送"清空聊天记录"后再使用。`;
        console.log(`[${getTimestamp()}] 回复: ${res}`);
        return await message.say(res);
      }
    } else {
      history.push({
        role: "system",
        content:
          "你是xgs,一个智能助手，请根据用户的问题，提供简洁、准确的答案.",
      });
    }
    history.push({ role: "user", content: userMsg });
    await ctx.service.chatRedis.addMessage(talkerId, userMsg, "user");
    const res = await ctx.service.ai.sendMsg(history);
    if (res?.result) {
      await message.say(res.result);
      await ctx.service.chatRedis.addMessage(talkerId, res.result, "assistant");
      console.log(`[${getTimestamp()}] 回复: ${res.result}`);
    } else {
      await message.say("生成回复失败");
    }
  } catch (error) {
    console.error(`[${getTimestamp()}] ${error}`);
    await message.say(JSON.stringify(error));
  }
};

const handleTextMessage = async (message) => {
  const userMsg = await message.text();
  const talkerId = message.talker().id;

  const commands = {
    摸鱼: async () => {
      const msg = await ctx.service.wechat.moyuban();
      await message.say(msg);
      await message.say(
        `如需订阅消息请发送"订阅 摸鱼"即可每日自动给您发送摸鱼信息，如果要取消订阅请发送"取消订阅 摸鱼"即可。`
      );
    },
    清空聊天记录: async () => {
      await ctx.service.chatRedis.clearMessages(talkerId);
      await message.say("记忆已清空");
    },
    查看定时发送联系人: async () => {
      if (!(await checkIsAdmin(message))) return;
      const taskUserList = await ctx.service.redisTool.getList("taskUserList");
      const response =
        taskUserList.length > 0
          ? `定时发送联系人为:\n${taskUserList.join("\n")}`
          : `暂无定时发送联系人`;
      console.log(`[${getTimestamp()}] ${response}`);
      await message.say(response);
    },
    早报: async () => {
      const data = await ctx.service.apiTool.zaobao();
      const zaobao = FileBox.fromUrl(data.image);
      await message.say(zaobao);
    },
    舔一舔: async () => {
      const data = await ctx.service.apiTool.dog();
      const msg = `${data.content}🐶🐶🐶`;
      await message.say(msg);
    },
    微博热搜: async () => {
      message.say(`请稍等...正在获取中`);
      const data = await ctx.service.apiTool.wbHot();
      let msg = `更新时间:${data.update_time}\n`;
      console.log("获取到的数据：", data.list[0]);
      for (
        let i = 0;
        i < (data.list.length > 10 ? 10 : data.list.length);
        i++
      ) {
        msg += `***********************************\n${i + 1}、${
          data.list[i].title
        } 🔥${data.list[i].hot}\n地址：${data.list[i].url}\n`;
      }
      await message.say(msg);
    },
  };

  const dynamicCommands = [
    {
      regex: /^设置定时发送联系人/,
      handler: async () => {
        if (!(await checkIsAdmin(message))) return;
        const userName = userMsg.replace("设置定时发送联系人", "").trim();
        const taskUserList = await ctx.service.redisTool.getList(
          "taskUserList"
        );
        if (taskUserList.includes(userName)) {
          return await message.say(`${userName}已经在设置定时发送联系人中了`);
        }
        const contact = await wechaty.Contact.find(userName);
        if (!contact) {
          return await message.say(`添加失败，好友中没有${userName}`);
        }
        await ctx.service.redisTool.rpush("taskUserList", userName);
        await message.say(`设置${userName}为定时发送联系人成功`);
        await contact.say(`${message.talker().name()}设置你为定时发送联系人`);
      },
    },
    {
      regex: /^删除定时发送联系人/,
      handler: async () => {
        if (!(await checkIsAdmin(message))) return;
        const userName = userMsg.replace("删除定时发送联系人", "").trim();
        const count = await ctx.service.redisTool.lrem(
          "taskUserList",
          0,
          userName
        );
        const response =
          count > 0
            ? `删除${userName}定时发送联系人成功`
            : `删除失败，找不到${userName}`;
        console.log(`[${getTimestamp()}] ${response}`);
        await message.say(response);
      },
    },
    {
      regex: /^天气/,
      handler: async () => {
        const city = userMsg.replace("天气", "").trim();
        const data = await ctx.service.apiTool.tianqi(city);
        let msg = `城市：${data.province}-${data.city}\n更新时间：${
          data.update_time || "暂无数据"
        }\n天气：${data.weather || "暂无数据"}\n当前温度：${
          data.temp || "暂无数据"
        }°C\n今日温度：${data.min_temp || "暂无数据"}°C-${
          data.max_temp || "暂无数据"
        }°C\n日出时间：${data.sunrise || "暂无数据"}\n日落时间：${
          data.sunset || "暂无数据"
        }\n出行提示：${data.aqi.air_tips || "暂无数据"}\n小时预报:\n`;
        data.hour.forEach((hour) => {
          msg += `${hour.time} ${hour.wea || "暂无数据"} ${
            hour.temp || "暂无数据"
          }°C ${hour.wind || "暂无数据"} ${hour.wind_level || "暂无数据"}\n`;
        });
        await message.say(msg);
      },
    },
    {
      regex: /^七日天气/,
      handler: async () => {
        const city = userMsg.replace("七日天气", "").trim();
        const data = await ctx.service.apiTool.tianqiSeven(city);
        let msg = `城市：${data[0].province}-${data[0].city}\n`;
        data.forEach((city) => {
          msg += `***********************************\n日期：${
            city.date
          }\n白天：${city.wea_day || "暂无数据"} ${
            city.temp_day || "暂无数据"
          }°C ${city.wind_day || "暂无数据"} ${
            city.wind_day_level || "暂无数据"
          }\n夜晚：${city.wea_night || "暂无数据"} ${
            city.temp_night || "暂无数据"
          }°C ${city.wind_night || "暂无数据"} ${
            city.wind_night_level || "暂无数据"
          }\n日出时间：${city.sunrise || "暂无数据"}\n日落时间：${
            city.sunset || "暂无数据"
          }\n`;
        });
        await message.say(msg);
      },
    },
    {
      regex: /^订阅/,
      handler: async () => {
        const type = userMsg.replace("订阅", "").trim();
        const userName = message.talker().name();
        if (type == "摸鱼") {
          const taskUserList = await ctx.service.redisTool.getList(
            "taskUserList"
          );
          if (taskUserList.includes(userName)) {
            return await message.say(`请勿重复订阅`);
          }
          await ctx.service.redisTool.rpush("taskUserList", userName);
        }
        console.log(
          `[${getTimestamp()}] ${userName}订阅${type}成功，如要取消订阅请发送"取消订阅 ${type}"`
        );
        await message.say(`订阅${type}成功`);
      },
    },
    {
      regex: /^取消订阅/,
      handler: async () => {
        const type = userMsg.replace("取消订阅", "").trim();
        const userName = message.talker().name();
        let count = 0;
        if (type == "摸鱼") {
          count = await ctx.service.redisTool.lrem("taskUserList", 0, userName);
        }
        const response =
          count > 0
            ? `取消订阅${type}成功，如要重新订阅请发送"订阅 ${type}"`
            : `取消失败,你没有订阅${type}`;
        console.log(`[${getTimestamp()}] ${userName}取消订阅${type}成功`);
        await message.say(response);
      },
    },
  ];

  // 静态指令处理
  if (commands[userMsg]) {
    return await commands[userMsg]();
  }

  // 动态指令处理
  for (const { regex, handler } of dynamicCommands) {
    if (regex.test(userMsg)) {
      return await handler();
    }
  }

  // 默认聊天逻辑
  await handleChatLogic(message, userMsg, talkerId);
};

const onMessage = async (message) => {
  if (message.self()) return;
  console.log(`[${getTimestamp()}] 收到消息: ${message}`);
  if (message.type() === wechaty.Message.Type.Text) {
    await handleTextMessage(message);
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
        await sleep(1500);
      });
    } else {
      await sayToPeopel(peoples, message);
    }
  }
}

module.exports = WechatService;
