import mongoose from 'mongoose';

const repoOverviewSchema = new mongoose.Schema({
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
    techStack: [{
        type: String
    }],
    languageStats: [{
        lang: String,
        count: Number,
        percent: Number
    }],
    totalFiles: {
        type: Number,
        default: 0
    },
    fileTree: {
        type: Array,
        default: []
    },
    contributors: {
        type: Array,
        default: []
    },
    commitCount: {
        type: Number,
        default: null
    },
    releases: {
        type: Array,
        default: []
    },
    readme: {
        type: String,
        default: null
    },
    aiSummary: {
        type: Object,
        default: null
    },
    codeInsights: {
        type: Object,
        default: null
    },
    analyzedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

// Compound index for fast lookup per user and repository
repoOverviewSchema.index({ userId: 1, repoUrl: 1 }, { unique: true });

export default mongoose.model('RepoOverview', repoOverviewSchema);
