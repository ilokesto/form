import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import ts from 'typescript';

function checkDeclarationDocs(fileName, text) {
  const file = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true);
  assert.equal(file.parseDiagnostics.length, 0, `${fileName}: invalid declaration syntax`);
  const exported = new Set(file.statements.filter(ts.isExportDeclaration)
    .filter(statement => !statement.isTypeOnly && !statement.moduleSpecifier)
    .flatMap(statement => statement.exportClause && ts.isNamedExports(statement.exportClause)
      ? statement.exportClause.elements.filter(element => !element.isTypeOnly)
        .map(element => (element.propertyName ?? element.name).text)
      : []));
  const targets = new Map();
  const record = (name, node) => {
    const declarations = targets.get(name) ?? [];
    declarations.push(node);
    targets.set(name, declarations);
  };

  for (const statement of file.statements) {
    if (!(ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement)) ||
      !(exported.has(statement.name?.text) ||
        statement.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.ExportKeyword))) {
      continue;
    }
    const name = statement.name?.text ?? 'default';
    record(name, statement);
    if (ts.isClassDeclaration(statement)) {
      for (const member of statement.members) {
        if (member.modifiers?.some(modifier =>
          modifier.kind === ts.SyntaxKind.PrivateKeyword || modifier.kind === ts.SyntaxKind.ProtectedKeyword) ||
          (member.name && ts.isPrivateIdentifier(member.name))) {
          continue;
        }
        if (ts.isConstructorDeclaration(member)) {
          record(`${name}.constructor`, member);
        } else if (ts.isMethodDeclaration(member) || ts.isGetAccessorDeclaration(member) ||
          ts.isSetAccessorDeclaration(member) ||
          (ts.isPropertyDeclaration(member) && member.type && ts.isFunctionTypeNode(member.type))) {
          record(`${name}.${member.name.getText(file)}`, member);
        }
      }
    }
  }

  assert.ok(targets.size > 0, `${fileName}: no public runtime declarations discovered`);
  for (const [name, declarations] of targets) {
    assert.ok(declarations.some(declaration => {
      const tags = ts.getJSDocTags(declaration).map(tag => tag.tagName.text);
      return tags.includes('description') && tags.includes('example');
    }), `${fileName}: ${name} must retain @description and @example`);
  }
  return new Set(targets.keys());
}

test('declaration build: CreateForm and its public methods -> retain machine-readable JSDoc tags', async () => {
  const file = 'index.d.ts';
  const text = await readFile(new URL(`../../dist/${file}`, import.meta.url), 'utf8');

  const discovered = checkDeclarationDocs(file, text);

  for (const name of ['CreateForm', ...[
    'constructor', 'getState', 'subscribe', 'registerFieldSchema', 'getFieldState',
    'getValue', 'getValues', 'setValue', 'blur', 'focus', 'setErrors', 'clearErrors',
    'trigger', 'array', 'reset', 'submit',
  ].map(member => `CreateForm.${member}`)]) {
    assert.ok(discovered.has(name), `Missing runtime declaration: ${name}`);
  }
});

for (const adapter of ['react', 'solid', 'svelte', 'vue']) {
  test(`declaration build: ${adapter} useForm overloads -> retain shared JSDoc tags`, async () => {
    const file = `${adapter}/index.d.ts`;
    const text = await readFile(new URL(`../../dist/${file}`, import.meta.url), 'utf8');

    const discovered = checkDeclarationDocs(file, text);

    assert.ok(discovered.has('useForm'), `${file}: missing runtime declaration useForm`);
  });
}

test('declaration build: a public method missing its example -> identifies the declaration', () => {
  const source = `
/** @description A form. @example new Form() */
declare class Form {
  private hidden;
  /**
   * @description Resets the form.
   * @example form.reset()
   */
  reset(): void;
  reset(values: object): void;
}
export { Form };
`;
  assert.deepEqual(checkDeclarationDocs('index.d.ts', source), new Set(['Form', 'Form.reset']));

  const missingExample = source.replace('   * @example form.reset()\n', '');

  assert.throws(() => checkDeclarationDocs('index.d.ts', missingExample), /Form\.reset must retain/);
});
