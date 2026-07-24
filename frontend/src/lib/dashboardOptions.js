import { FiActivity, FiBox, FiGitBranch, FiHeart, FiFileText } from 'react-icons/fi';

export const dashboardOptions = [
    { id: 'dashboard', label: 'DashBoard', description: 'User DashBoard', icon: FiFileText, diagramType: 'dashboard', active: true, path: '/home' },
    { id: 'overview', label: 'Overview', description: 'Tech stack and details', icon: FiFileText, diagramType: 'overview', active: true, path: '/home/overview' },
    { id: 'dependency', label: 'Dependency Graph', description: 'Map files and imports', icon: FiGitBranch, diagramType: 'dependency', active: true, path: '/home/dependency' },
    { id: 'architecture', label: 'Architecture Diagram', description: 'Group modules and folders', icon: FiBox, diagramType: 'architecture', active: true, path: '/home/architecture' },
    { id: 'uml', label: 'UML Class Diagram', description: 'Explore classes and interfaces', icon: FiActivity, diagramType: 'uml', active: true, path: '/home/uml' },
    { id: 'quality', label: 'Code Quality', description: 'Track quality signals', icon: FiHeart, path: '/home/quality' }
];
