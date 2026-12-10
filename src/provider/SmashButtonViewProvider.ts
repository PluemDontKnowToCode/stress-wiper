import { config } from 'process';
import * as vscode from 'vscode'
import { getNonce, getTotalErrorCount } from '../helper';
import * as path from 'node:path'
import * as fs from 'node:fs';

export class SmashButtonViewProvider implements vscode.WebviewViewProvider
{
    public static readonly viewType = 'StressWiper.view';
    readonly warnedSetting = new Set<string>();


    constructor(readonly extensionUri: vscode.Uri) {}

    resolveWebviewView(webviewView: vscode.WebviewView)
    {
        const updateResourceRoots = () => {
            webviewView.webview.options = {
                enableScripts: true,
                localResourceRoots: this.getLocalResourceRoots()
            };
        };
        updateResourceRoots();

        webviewView.webview.html = this.getHtml(webviewView.webview);

        webviewView.webview.onDidReceiveMessage((message) => {
            if(message.command === 'smash')
            {
                vscode.window.setStatusBarMessage('$(flame) Smashed!', 1500)
            }
        });

        const updateImage = () => {
            void webviewView.webview.postMessage({
                command: 'updateImage',
                imageUri: this.getImageUri(webviewView.webview).toString()
            })
        }

        const updateAssets = () => {
            void webviewView.webview.postMessage({
                command: 'updateAssets',
                imageUri: this.getImageUri(webviewView.webview).toString(),
                soundUri: this.getSoundUri(webviewView.webview).toString()
            });
        }

        const diagnosticListener = vscode.languages.onDidChangeDiagnostics(updateImage);
        const configListener = vscode.workspace.onDidChangeConfiguration((event) => {
            if(!event.affectsConfiguration('stressWiper'))
                return;

            updateResourceRoots();
            updateAssets();
        });

        const visibilityListener = webviewView.onDidChangeVisibility(() => {
            if(webviewView.visible)
                updateAssets();
        })

        webviewView.onDidDispose(() => {
            diagnosticListener.dispose()
            configListener.dispose()
            visibilityListener.dispose()
        })
    }

    private getHtml(webview: vscode.Webview): string {
        const imageUri = this.getImageUri(webview);
        const scriptUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this.extensionUri, 'media','main.js')
        );
        const styleUri = webview.asWebviewUri(
            vscode.Uri.joinPath(this.extensionUri, 'media', 'style.css')
        )
        const soundUri = this.getSoundUri(webview);
        const nonce = getNonce();

        return `
            <DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8" />
                <meta http-equiv="Content-Security-Policy"
                    content="default-src 'none';
                            img-src ${webview.cspSource} https: data:;
                            media-src ${webview.cspSource} https:;
                            style-src ${webview.cspSource} 'unsafe-inline';
                            script-src 'nonce-${nonce}';" />
                <link rel="stylesheet" href="${styleUri}" />
                <title>Smash Button</title>
            </head>
            <body data-sound-src="${soundUri}">
                <div class="wrapper">
                    <img id="smash-image" class="smash-image" src="${imageUri}" alt="Smash button" />
                </div>

                <script nonce="${nonce}" src="${scriptUri}"></script>
            </body>
            </html>`
    }

    private getImageUri(webview: vscode.Webview): vscode.Uri 
    {
        const errorCount = getTotalErrorCount();
        const imageIndex = errorCount === 0 ? 0 : errorCount < 7 ? 1 : 2;
        const settingName = ['noErrors', 'someErrors', 'manyErrors'][imageIndex]

        const configUri = this.getConfiguredAssetUri(`images.${settingName}`);
        const imageUri = configUri ?? vscode.Uri.joinPath(
            this.extensionUri, 'resources', `error${imageIndex}.jpg`
        )
        return this.getWebviewAssetUri(webview, imageUri);
    }

    private getSoundUri(webview: vscode.Webview): vscode.Uri 
    {
        const configUri = this.getConfiguredAssetUri('sound.path');
        const soundUri = configUri ?? vscode.Uri.joinPath(
            this.extensionUri, 'resources', 'sound.mp3'
        )
        return this.getWebviewAssetUri(webview, soundUri)
    }

    private getWebviewAssetUri(webview: vscode.Webview, assetUri: vscode.Uri): vscode.Uri
    {
        if(assetUri.scheme === "https")
            return assetUri;

        return webview.asWebviewUri(assetUri).with({query: `v=${Date.now()}`});
    }

    private getConfiguredAssetUri(settingName: string): vscode.Uri | undefined 
    {
        const configValue = vscode.workspace
            .getConfiguration('stressWiper')
            .get<string>(settingName, '')
            .trim()

        if(!configValue)
            return undefined

        if(/^https:\/\//i.test(configValue))
        {
            try
            {
                const remoteUri = vscode.Uri.parse(configValue)
                if(remoteUri.scheme === 'https' && remoteUri)
                    return remoteUri;

            }
            catch 
            {
                return this.warningInvalidSetting(settingName, configValue)
            }
            return this.warningInvalidSetting(settingName, configValue)
        }
        if(!path.isAbsolute(configValue))
            return this.warningInvalidSetting(settingName, configValue)

        try
        {
            if(!fs.statSync(configValue).isFile())
                return this.warningInvalidSetting(settingName, configValue)
        }
        catch
        {
            return this.warningInvalidSetting(settingName, configValue)
        }

        return vscode.Uri.file(configValue);
    } 

    private getLocalResourceRoots(): vscode.Uri[]
    {
        const roots = [
            vscode.Uri.joinPath(this.extensionUri, 'media'),
            vscode.Uri.joinPath(this.extensionUri, 'resources')
        ]

        const config = vscode.workspace.getConfiguration('stressWiper')
        const settingNames = [
            'images.noError',
            'images.someErrors',
            'images.manyErrors',
            'sound.path'
        ]

        for(const settingName of settingNames)
        {
            const configPath = config.get<string>(settingName, '').trim()

            if(!configPath)
            {
                continue;
            }

            const assetUri = this.getConfiguredAssetUri(settingName)
            if(assetUri?.scheme === 'file')
            {
                roots.push(vscode.Uri.file(path.dirname(assetUri.fsPath)))
            }
        }

        return roots;
    }

    private warningInvalidSetting(settingName: string, configuredPath: string): undefined
    {
        const warnKey = `${settingName}:${configuredPath}`;

        if(this.warnedSetting.has(warnKey))
        {
            return undefined;
        }

        this.warnedSetting.add(warnKey);
        void vscode.window.showWarningMessage(
            `Stress Wiper setting "${settingName}" must be an HTTPS URL or an absolute path to an existing file. The bundled asset will be used instead.`
        )
    }

}

