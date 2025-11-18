const { GraphQLNonNull, GraphQLInt } = require('graphql');
const { DateTime } = require('luxon');
const db = require('../models');
const ServerTimeZoneDiffType = require('../types/ServerTimeZoneDiffType');

function formatUTC12(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  let hour = date.getUTCHours();
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  if (hour === 0) hour = 12;
  const hh = String(hour).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hh}:${mm}:${ss} ${ampm} UTC`;
}

function format12(dt) {
  const hh = String(((dt.hour % 12) || 12)).padStart(2, '0');
  const mm = String(dt.minute).padStart(2, '0');
  const ss = String(dt.second).padStart(2, '0');
  const ampm = dt.hour >= 12 ? 'PM' : 'AM';
  return `${dt.toFormat('yyyy-MM-dd')} ${hh}:${mm}:${ss} ${ampm} ${dt.zoneName}`;
}

const serverTimeWithZone = {
  type: ServerTimeZoneDiffType,
  args: {
    timezoneId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  resolve: async (_, { timezoneId }) => {
    try {
      const tz = await db.Timezone.findByPk(timezoneId);
      if (!tz) {
        return { success: false, message: 'Timezone not found', timezoneId };
      }

      const nowUtc = DateTime.utc();
      const zoneTime = nowUtc.setZone(tz.name);
      if (!zoneTime.isValid) {
        return { success: false, message: `Invalid IANA zone: ${tz.name}`, timezoneId, timezoneName: tz.name, timezoneLabel: tz.label };
      }

      const diffMinutes = zoneTime.offset; // minutes offset from UTC
      const sign = diffMinutes >= 0 ? '+' : '-';
      const absMin = Math.abs(diffMinutes);
      const hours = Math.floor(absMin / 60);
      const minutes = absMin % 60;
      const diffHuman = `${sign}${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;

      return {
        success: true,
        message: 'OK',
        serverUtc12: formatUTC12(new Date()),
        serverIsoUtc: nowUtc.toISO(),
        timezoneId: tz.id,
        timezoneName: tz.name,
        timezoneLabel: tz.label || null,
        zoneLocal12: format12(zoneTime),
        zoneIso: zoneTime.toISO(),
        diffMinutesFromUTC: diffMinutes,
        diffHuman,
      };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }
};

module.exports = { serverTimeWithZone };