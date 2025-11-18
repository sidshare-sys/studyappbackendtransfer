const { GraphQLString } = require('graphql');

function formatUTC12(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  let hour = date.getUTCHours();
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  if (hour === 0) hour = 12; // 0 becomes 12 in 12-hour format
  const hh = String(hour).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  const ss = String(date.getUTCSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hh}:${mm}:${ss} ${ampm} UTC`;
}

// Returns the server's current time in UTC 12-hour format
const serverTime = {
  type: GraphQLString,
  resolve: () => formatUTC12(new Date()),
};

module.exports = { serverTime };