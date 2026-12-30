import * as vscode from "vscode";

export function activate(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand("rcode.about", () =>
      vscode.window.showInformationMessage("RCode: learn Rust by solving its errors."),
    ),
  );
}
