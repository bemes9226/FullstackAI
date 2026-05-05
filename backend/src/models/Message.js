import mongoose from 'mongoose'

const UsageSchema = new mongoose.Schema(
  {
    promptTokens: { type: Number, default: 0 },
    completionTokens: { type: Number, default: 0 },
    totalTokens: { type: Number, default: 0 },
    model: { type: String, default: '' },
  },
  { _id: false },
)

const MessageSchema = new mongoose.Schema(
  {
    chatId: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['system', 'user', 'assistant'], required: true },
    content: { type: String, required: true, default: '' },
    editedAt: { type: Date, default: null },
    regeneratedFromMessageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', default: null },
    usage: { type: UsageSchema, default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

MessageSchema.index({ chatId: 1, createdAt: 1 })

export const Message = mongoose.model('Message', MessageSchema)

