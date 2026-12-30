import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("rcode.about", () =>
      vscode.window.showInformationMessage("RCode: aprende Rust resolviendo sus errores."),
    ),
  );
}
