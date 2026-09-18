import fs from 'fs-extra';
import path from 'path';
import * as babelParser from '@babel/parser';
import traverseModule from '@babel/traverse';

// Handle CommonJS / ES Module interop for @babel/traverse
const traverse = traverseModule.default || traverseModule;

const IGNORED_DIRS = new Set([
    'node_modules',
    '.git',
    'dist',
    'build',
    '.next',
    'coverage'
]);

const VALID_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx']);

/**
 * Parses a single file and extracts its AST and import metadata.
 */
async function parseFile(filePath, repoPath) {
    try {
        const code = await fs.readFile(filePath, 'utf-8');
        
        // Parse the code into an AST
        const ast = babelParser.parse(code, {
            sourceType: 'module',
            plugins: ['jsx', 'typescript', 'classProperties', 'decorators-legacy'],
            errorRecovery: true // Continue parsing even if there are syntax errors
        });

        const imports = [];
        const entities = [];
        
        // Traverse the AST to find all import declarations
        traverse(ast, {
            ImportDeclaration(pathNode) {
                imports.push({
                    source: pathNode.node.source.value
                });
            },
            ClassDeclaration(pathNode) {
                const className = pathNode.node.id?.name;
                if (!className) return;

                const methods = pathNode.node.body.body
                    .filter((member) => member.type === 'ClassMethod' || member.type === 'ClassPrivateMethod')
                    .map((member) => {
                        const prefix = member.type === 'ClassPrivateMethod' ? '-' : '+';
                        const name = member.key?.name || 'method';
                        const params = member.params?.map(p => p.name || p.left?.name || 'arg').filter(Boolean).join(', ') || '';
                        return `${prefix} ${name}(${params})`;
                    });

                const properties = pathNode.node.body.body
                    .filter((member) => member.type === 'ClassProperty' || member.type === 'ClassPrivateProperty')
                    .map((member) => {
                        const prefix = member.type === 'ClassPrivateProperty' ? '-' : '+';
                        const name = member.key?.name || 'prop';
                        return `${prefix} ${name}`;
                    });

                entities.push({
                    name: className,
                    type: 'class',
                    methods,
                    properties,
                    extends: pathNode.node.superClass?.name || null,
                    implements: pathNode.node.implements?.map((item) => item.id?.name).filter(Boolean) || []
                });
            },
            TSInterfaceDeclaration(pathNode) {
                const ifaceName = pathNode.node.id?.name;
                if (!ifaceName) return;

                const methods = pathNode.node.body.body
                    .filter((member) => member.type === 'TSMethodSignature')
                    .map((member) => `+ ${member.key?.name || 'method'}()`);

                const properties = pathNode.node.body.body
                    .filter((member) => member.type === 'TSPropertySignature')
                    .map((member) => `+ ${member.key?.name || 'prop'}`);

                entities.push({
                    name: ifaceName,
                    type: 'interface',
                    methods,
                    properties,
                    extends: pathNode.node.extends?.map((item) => item.expression?.name).filter(Boolean) || [],
                    implements: []
                });
            },
            FunctionDeclaration(pathNode) {
                const functionName = pathNode.node.id?.name;
                if (!functionName) return;

                const isCapitalized = /^[A-Z]/.test(functionName);
                const isExported = pathNode.parent.type === 'ExportNamedDeclaration' || pathNode.parent.type === 'ExportDefaultDeclaration';

                // Keep only exported functions or capitalized Component/Constructors
                if (!isExported && !isCapitalized) return;

                const params = pathNode.node.params?.map(p => p.name || p.left?.name || 'param').filter(Boolean).join(', ') || '';
                const methods = [`+ execute(${params})`];

                entities.push({
                    name: functionName,
                    type: isCapitalized ? 'component' : 'function',
                    methods,
                    properties: [],
                    extends: null,
                    implements: []
                });
            },
            VariableDeclarator(pathNode) {
                const initializer = pathNode.node.init;
                const isFunction = initializer?.type === 'ArrowFunctionExpression' || initializer?.type === 'FunctionExpression';
                const variableName = pathNode.node.id?.name;

                if (!isFunction || !variableName) return;

                const isCapitalized = /^[A-Z]/.test(variableName);
                const isExported = pathNode.parentPath?.parent?.type === 'ExportNamedDeclaration';

                // Only keep capitalized components (e.g. React components) or exported functions, ignore internal helper callbacks
                if (!isExported && !isCapitalized) return;

                const params = initializer.params?.map(p => p.name || p.left?.name || 'param').filter(Boolean).join(', ') || '';
                const methods = [`+ render(${params})`];

                entities.push({
                    name: variableName,
                    type: isCapitalized ? 'component' : 'function',
                    methods,
                    properties: [],
                    extends: null,
                    implements: []
                });
            }
        });

        // Return relative path to the repo root for cleaner diagram IDs
        const relativePath = path.relative(repoPath, filePath);
        
        return {
            path: relativePath,
            imports,
            entities,
            content: code
        };
    } catch (error) {
        // If a file fails to parse entirely, we log a warning and skip it
        console.warn(`Failed to parse ${filePath}: ${error.message}`);
        return null;
    }
}

/**
 * Recursively scans directory for JS/TS files.
 */
async function scanDirectory(dirPath, repoPath, parsedFiles) {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
            if (!IGNORED_DIRS.has(entry.name)) {
                await scanDirectory(fullPath, repoPath, parsedFiles);
            }
        } else {
            const ext = path.extname(entry.name);
            if (VALID_EXTENSIONS.has(ext)) {
                const parsedData = await parseFile(fullPath, repoPath);
                if (parsedData) {
                    parsedFiles.push(parsedData);
                }
            }
        }
    }
}

/**
 * Parses the cloned repository to extract AST and analyze code.
 * @param {string} repoPath - The path to the cloned repository.
 * @returns {Promise<Array>} - The parsed repository data (file dependencies).
 */
export async function parseRepository(repoPath) {
    const parsedFiles = [];
    await scanDirectory(repoPath, repoPath, parsedFiles);
    return parsedFiles;
}
