// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { SmashButtonViewProvider } from './provider/SmashButtonViewProvider';
// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {


	const provider = new SmashButtonViewProvider(context.extensionUri);
	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(
			SmashButtonViewProvider.viewType,
			provider
		)
	);
	console.log('Extension activated!')
}

// This method is called when your extension is deactivated
export function deactivate() {}
