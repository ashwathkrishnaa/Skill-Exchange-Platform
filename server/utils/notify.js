const User = require('../models/User');

const MAX_NOTIFICATIONS = 100;

async function pushNotif(userId, type, message, relatedId) {
  await User.findByIdAndUpdate(userId, {
    $push: {
      notifications: {
        $each:  [{ type, message, relatedId, read: false, createdAt: new Date() }],
        $sort:  { createdAt: -1 },
        $slice: MAX_NOTIFICATIONS,
      },
    },
  });
}

module.exports = { pushNotif };
