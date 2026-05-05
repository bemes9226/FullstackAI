import mongoose from 'mongoose'

const ChatSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: '', trim: true, maxlength: 120 },
    lastMessageAt: { type: Date, default: null },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

ChatSchema.index({ userId: 1, updatedAt: -1 })

export const Chat = mongoose.model('Chat', ChatSchema)

