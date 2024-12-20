const Controller = require("egg").Controller;

class apiTool extends Controller {
  async tianqi() {
    const { ctx, service } = this;
    const { city } = ctx.request.query;
    if (!city) {
      ctx.throw(400, "city是必需的");
    }
    const data = await service.apiTool.tianqi(city);
    let msg = `城市：${data.province}-${data.city}\n更新时间：${data.update_time}\n天气：${data.weather}\n当前温度：${data.temp}°C\n今日温度：${data.min_temp}°C-${data.max_temp}°C\n日出时间：${data.sunrise}\n日落时间：${data.sunset}\n出行提示：${data.aqi.air_tips}\n小时预报:\n`;
    for (let i = 0; i < data.hour.length; i++) {
      msg += `${data.hour[i].time} ${data.hour[i].wea} ${data.hour[i].temp}°C ${data.hour[i].wind} ${data.hour[i].wind_level}\n`;
    }
    ctx.body = { code: 200, msg: "success", str: msg, data: data };
  }
  async tianqiSeven() {
    const { ctx, service } = this;
    const { city } = ctx.request.query;
    if (!city) {
      ctx.throw(400, "city是必需的");
    }
    const data = await service.apiTool.tianqiSeven(city);
    let msg = `城市：${data[0].province}-${data[0].city}\n`;
    data.forEach((city) => {
      msg += `日期：${city.date}\n  白天：${city.wea_day} ${city.temp_day}°C ${city.wind_day} ${city.wind_day_level}\n  夜晚：${city.wea_night} ${city.temp_night}°C ${city.wind_night} ${city.wind_night_level}\n  日出时间：${city.sunrise}\n  日落时间：${city.sunset}\n`;
    });
    ctx.body = { code: 200, msg: "success", str: msg, data: data };
  }
  async zaobao() {
    const { ctx, service } = this;
    const data = await service.apiTool.zaobao();
    ctx.body = { code: 200, msg: "success", data: data };
  }

  async dog() {
    const { ctx, service } = this;
    const data = await service.apiTool.dog();
    ctx.body = { code: 200, msg: "success", data: data };
  }

  async wbHot() {
    const { ctx, service } = this;
    const data = await service.apiTool.wbHot();
    ctx.body = { code: 200, msg: "success", data: data };
  }
}

module.exports = apiTool;
