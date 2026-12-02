const Groq = require("groq-sdk");

const groqAI = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

module.exports = groqAI;
