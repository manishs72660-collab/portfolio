const express = require('express');
const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');
const { isRagReady } = require('../services/ragService');
const {
  askQuestion,
  chat,
  streamChat,
  deleteConversation,
  getConversation,
} = require('../controllers/ragController');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

const askLimiter = rateLimit({
  windowMs: env.rag.rateLimitWindowMs,
  limit: env.rag.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many questions. Please try again later.' },
});

function requireRagReady(req, res, next) {
  if (!isRagReady()) {
    return res.status(503).json({
      success: false,
      message: 'Portfolio assistant is temporarily unavailable',
    });
  }
  next();
}

router.post('/ask', askLimiter, requireRagReady, asyncHandler(askQuestion));
router.post('/chat', askLimiter, requireRagReady, asyncHandler(chat));
router.post('/chat/stream', askLimiter, requireRagReady, asyncHandler(streamChat));
router.get('/conversations/:conversationId', asyncHandler(getConversation));
router.delete('/conversations/:conversationId', asyncHandler(deleteConversation));

module.exports = router;
