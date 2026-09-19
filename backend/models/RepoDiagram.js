import mongoose from 'mongoose';

const repoDiagramSchema = new mongoose.Schema({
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
    totalFiles: {
        type: Number,
        default: 0
    },
    techStack: [{
        type: String
    }],
    readme: {
        type: String,
        default: null
    },
    diagrams: {
        dependency: {
            nodes: { type: Array, default: [] },
            edges: { type: Array, default: [] }
        },
        architecture: {
            nodes: { type: Array, default: [] },
            edges: { type: Array, default: [] },
            modules: { type: Array, default: [] }
        },
        uml: {
            nodes: { type: Array, default: [] },
            edges: { type: Array, default: [] }
        }
    },
    analyzedAt: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

// Compound unique index for fast lookup per user and repository
repoDiagramSchema.index({ userId: 1, repoUrl: 1 }, { unique: true });

export default mongoose.model('RepoDiagram', repoDiagramSchema);
