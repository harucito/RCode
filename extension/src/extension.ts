import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("rustcd.about", () =>
      vscode.window.showInformationMessage("rustCD: learn Rust by solving its errors."),
    ),
  );
}
