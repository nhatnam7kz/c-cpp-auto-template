# Change Log

All notable changes to the "c-auto-template" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [Unreleased]

### Fixed
- Template no longer inserted multiple times when a file is opened (onDidOpenTextDocument, onDidChangeActiveTextEditor and the activation check raced each other on the same empty document).
- Enabling the Competitive Programming template no longer wipes the user's `cppLibraries` Global setting; turning CP back off no longer produces a C++ template with no `#include` at all.
- Empty library selection no longer produces a template starting with blank lines.
- Template insertion now also works when the file is shown in a non-active split editor, skips non-editable documents (e.g. `git:`), and places the cursor inside `main()`.
- Fixed `eslint.config.mjs` failing with `Cannot find package 'typescript-eslint'`: added `eslint` + `typescript-eslint` to devDependencies and a `lint` script.
- Removed the broken `.vscode-test.mjs` scaffold (it referenced the uninstalled `@vscode/test-cli` and a `out/test/` folder that does not exist).
- Synced `package-lock.json` version (was 1.0.6) with `package.json` (1.0.8).

## [1.0.8]
- Initial release
