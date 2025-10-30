const mongoose = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");

const analyzeJobSchema = new mongoose.Schema(
    {
        jobId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        applicationId: {
            type: String,
            required: false,
            index: true,
        },
        userId: {
            type: String,
            required: true,
            index: true,
        },
        url: {
            type: String,
            required: false,
        },
        text: {
            type: String,
            required: false,
        },
        files: {
            type: Object,
            required: false,
            default: {},
        },
        stage: {
            type: String,
            default: 'queued',
        },
        subText: {
            type: String,
            default: 'Job queued for processing',
        },
        totalFiles: {
            type: Number,
            default: 0,
        },
        processedFiles: {
            type: Number,
            default: 0,
        },
        currentStep: {
            type: String,
            default: 'Initializing...',
        },
        metadata: {
            type: Object,
            default: {},
        },
        bankCriteria: {
            type: Object,
            default: {},
        },
        status: {
            type: String,
            enum: ["queued", "processing", "completed", "failed", "cancelled"],
            default: "queued",
            index: true,
        },
        progress: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },
        error: {
            type: String,
            default: null,
        },
        results: {
            type: Object,
            default: null,
        },
        startedAt: {
            type: Date,
            default: null,
        },
        completedAt: {
            type: Date,
            default: null,
        },
        processingTime: {
            type: Number,
            default: null,
        },
    },
    {
        timestamps: true,
        collection: "analyze_jobs",
    }
);

analyzeJobSchema.index({ userId: 1, createdAt: -1 });
analyzeJobSchema.index({ status: 1, createdAt: -1 });
analyzeJobSchema.index({ applicationId: 1, createdAt: -1 });

analyzeJobSchema.pre("save", function (next) {
    if (this.status === "processing" && !this.startedAt) {
        this.startedAt = new Date();
    }

    if (
        ["completed", "failed", "cancelled"].includes(this.status) &&
        !this.completedAt
    ) {
        this.completedAt = new Date();

        if (this.startedAt) {
            this.processingTime = Math.floor(
                (this.completedAt - this.startedAt) / 1000
            );
        }
    }

    next();
});

analyzeJobSchema.methods.updateProgress = function (progress) {
    this.progress = Math.max(0, Math.min(100, progress));
    return this.save();
};

analyzeJobSchema.methods.markAsCompleted = function (results) {
    this.status = "completed";
    this.progress = 100;
    this.results = results;
    return this.save();
};

analyzeJobSchema.methods.markAsFailed = function (error) {
    this.status = "failed";
    this.error = error;
    return this.save();
};

analyzeJobSchema.statics.findByApplication = function (
    applicationId,
    options = {}
) {
    const query = { applicationId };
    const {
        status,
        limit = 50,
        skip = 0,
        sortBy = "createdAt",
        sortOrder = -1,
    } = options;

    if (status) {
        query.status = status;
    }

    return this.find(query)
        .sort({ [sortBy]: sortOrder })
        .limit(limit)
        .skip(skip);
};

analyzeJobSchema.statics.findByUser = function (userId, options = {}) {
    const query = { userId };
    const {
        status,
        limit = 50,
        skip = 0,
        sortBy = "createdAt",
        sortOrder = -1,
    } = options;

    if (status) {
        query.status = status;
    }

    return this.find(query)
        .sort({ [sortBy]: sortOrder })
        .limit(limit)
        .skip(skip);
};

analyzeJobSchema.plugin(mongoosePaginate);

module.exports = mongoose.model("AnalyzeJob", analyzeJobSchema);
