import mongoose from 'mongoose';

const repoQualitySchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true
    },
    repoUrl: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        index: true
    },
    repoName: {
        type: String,
        required: true
    },
    githubMeta: {
        type: Object,
        default: null
    },
    overallScore: {
        type: Number,
        required: true
    },
    grade: {
        type: String,
        required: true
    },
    technicalDebtIndex: {
        type: String,
        default: 'Moderate'
    },
    pillars: [{
        id: String,
        title: String,
        score: Number,
        weight: Number,
        summary: String,
        items: [{
            label: String,
            status: {
                type: String,
                enum: ['pass', 'warn', 'fail']
            },
            note: String
        }]
    }],
    aiReview: {
        overallInsight: String,
        technicalDebtIndex: String,
        strengths: [String],
        criticalRisks: [String],
        actionableRefactorings: [{
            title: String,
            impact: String,
            effort: String,
            description: String
        }],
        architecturalSummary: String
    },
    hotspots: [{
        filePath: String,
        lines: Number,
        reason: String
    }],
    totalFiles: {
        type: Number,
        default: 0
    },
    sourceFiles: {
        type: Number,
        default: 0
    },
    analyzedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

// Compound index for fast lookup per user and repository
repoQualitySchema.index({ userId: 1, repoUrl: 1 }, { unique: true });

export default mongoose.model('RepoQuality', repoQualitySchema);
