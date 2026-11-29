import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {

    // URIs that are currently being inserted into.
    // Opening one file fires BOTH onDidOpenTextDocument and
    // onDidChangeActiveTextEditor (plus the activation check below),
    // and all of them used to pass the "file is empty" check before
    // any edit landed — so the template got inserted 2-3 times.
    // This set is filled synchronously, before the first await,
    // so concurrent calls for the same document bail out.
    const inserting = new Set<string>();

    async function tryInsert(doc: vscode.TextDocument) {

        const lang = doc.languageId;

        if (lang !== "c" && lang !== "cpp") {return;}

        // Only real editable documents — skip git:, output:, etc.
        if (doc.uri.scheme !== "file" && doc.uri.scheme !== "untitled") {return;}

        if (doc.getText().trim().length !== 0) {return;}

        const key = doc.uri.toString();
        if (inserting.has(key)) {return;}

        // The document may be open in a split editor that is not the
        // active one; use the editor that actually shows this document.
        const editor = vscode.window.visibleTextEditors.find(
            e => e.document.uri.toString() === key
        ) ?? (vscode.window.activeTextEditor?.document.uri.toString() === key
            ? vscode.window.activeTextEditor
            : undefined);
        if (!editor) {return;}

        const config = vscode.workspace.getConfiguration("ccAutoTemplate");

        let template = "";

        const cpTemplate = config.get<boolean>("enableCPTemplate", false);

        // ---------- C++ ----------
        if (lang === "cpp") {

            if (cpTemplate) {

                template =
`#include <bits/stdc++.h>
using namespace std;

int main() {

    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    

    return 0;
}
`;

            } else {

                const libs = config.get<string[]>("cppLibraries", ["iostream"]);
                const includes = libs.map(lib => `#include <${lib}>`).join("\n");
                // No libraries selected -> no leading blank lines,
                // instead of a template that starts with empty lines.
                const header = includes ? `${includes}\n\nusing namespace std;\n\n` : "";

                template =
`${header}int main() {
    

    return 0;
}
`;
            }
        }

        // ---------- C ----------
        if (lang === "c") {

            const libs = config.get<string[]>("cLibraries", ["stdio.h"]);
            const includes = libs.map(lib => `#include <${lib}>`).join("\n");
            const header = includes ? `${includes}\n\n` : "";

            template =
`${header}int main() {
    

    return 0;
}
`;
        }

        if (!template) {return;}

        inserting.add(key);
        try {
            // Re-check right before editing: the user (or another
            // event) may have put content in while we were preparing.
            if (doc.getText().trim().length !== 0) {return;}

            const inserted = await editor.edit(editBuilder => {
                editBuilder.insert(new vscode.Position(0, 0), template);
            });
            if (!inserted) {return;}

            // Put the cursor on the empty line inside main(),
            // ready to type, instead of leaving it at (0, 0).
            for (let line = 0; line < doc.lineCount; line++) {
                if (doc.lineAt(line).text.includes("int main()")) {
                    const target = Math.min(line + 1, doc.lineCount - 1);
                    const pos = new vscode.Position(target, 4);
                    editor.selection = new vscode.Selection(pos, pos);
                    break;
                }
            }
        } finally {
            inserting.delete(key);
        }
    }

    // file open
    context.subscriptions.push(
        vscode.workspace.onDidOpenTextDocument(async (doc) => {
            await tryInsert(doc);
        })
    );

    // editor change
    context.subscriptions.push(
        vscode.window.onDidChangeActiveTextEditor(async (editor) => {
            if (!editor) {return;}
            await tryInsert(editor.document);
        })
    );

    // NOTE: there is deliberately no onDidChangeConfiguration handler
    // that clears cppLibraries when the CP template is turned on.
    // The old handler updated the user's Global settings to [],
    // permanently wiping their library selection — and after turning
    // CP back off, every new .cpp file got a template with no
    // #include at all. The CP branch above already ignores the
    // library list while it is enabled, so clearing it is both
    // unnecessary and destructive.

    // run when extension starts
    if (vscode.window.activeTextEditor) {
        void tryInsert(vscode.window.activeTextEditor.document);
    }
}

export function deactivate() {}
