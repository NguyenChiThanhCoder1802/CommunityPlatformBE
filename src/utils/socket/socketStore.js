
export const getUserSocketIds = (onlineUsers, userId) => {
  if (!onlineUsers || !userId) return [];
  const userSockets = onlineUsers.get(userId.toString());
  return userSockets ? Array.from(userSockets) : [];
};