// config.cjs

require('dotenv').config(); // 🚀 إضافة dotenv

module.exports = {
  claude: {
    apiKey: process.env.CLAUDE_API_KEY,  // ⚠️ استخدم env
    model: 'claude-3-7-sonnet-20241022',
    baseUrl: 'https://api.anthropic.com/v1'
  },
  minimax: {
    apiKey: process.env.MINIMAX_API_KEY, // ⚠️ استخدم env
    groupId: process.env.MINIMAX_GROUP_ID, // ⚠️ استخدم env
    baseUrl: 'https://api.minimaxi.chat/v1/chat'
  }
};
