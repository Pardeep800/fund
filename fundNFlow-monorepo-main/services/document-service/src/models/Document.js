const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");
const { v4: uuidv4 } = require("uuid");

const documentSchema = new mongoose.Schema(
  {
    documentId: {
      type: String,
      default: uuidv4,
      unique: true,
      index: true,
    },
    filename: {
      type: String,
      required: [true, "Filename is required"],
      trim: true,
    },
    originalName: {
      type: String,
      required: [true, "Original filename is required"],
      trim: true,
    },
    mimeType: {
      type: String,
      required: [true, "MIME type is required"],
    },
    size: {
      type: Number,
      required: [true, "File size is required"],
    },
    fileHash: {
      type: String,
      index: true,
    },
    path: {
      type: String,
      required: true,
    },
    url: {
      type: String,
    },
    uploadedBy: {
      type: String,
      required: [true, "Uploader ID is required"],
    },
    status: {
      type: String,
      enum: [
        "uploaded",
        "processing",
        "processed",
        "verified",
        "rejected",
        "archived",
        "deleted",
      ],
      default: "uploaded",
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

documentSchema.index({ uploadedBy: 1, createdAt: -1 });
documentSchema.index({ fileHash: 1 });
documentSchema.index({ status: 1, createdAt: -1 });

documentSchema.plugin(mongoosePaginate);

module.exports = mongoose.model("Document", documentSchema);
