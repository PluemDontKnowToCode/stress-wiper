# Stress Wiper

Stress Wiper is a VS Code extension that gives you a virtual smashable stress ball in the Activity Bar. It changes with the number of errors in your workspace and plays a sound whenever you smash it.

## Features

- A clickable smash button in the VS Code sidebar
- Bundled visual states that reflect the current diagnostic error count:
  - No errors
  - 1-6 errors
  - 7 or more errors
- Automatic visual updates as diagnostics change
- A smash animation and status-bar feedback
- Customizable images and sound

## Getting Started

1. Open the Extensions view in VS Code.
2. Look for the **Stress Wiper** icon in the Activity Bar.
3. Select **Smash Button** to open the stress ball.
4. Click the image to smash it.

The displayed image updates automatically based on Error diagnostics across the workspace.

## Extension Settings

You can customize every asset through `settings.json`:

| Setting | Default | Description |
| --- | --- | --- |
| `stressWiper.images.noErrors` | Bundled image | Used when there are no Error diagnostics |
| `stressWiper.images.someErrors` | Bundled image | Used when there are 1-6 Error diagnostics |
| `stressWiper.images.manyErrors` | Bundled image | Used when there are 7 or more Error diagnostics |
| `stressWiper.sound.path` | Bundled sound | Played when the image is clicked |

Each asset setting accepts an HTTPS URL or an absolute path to an existing local file.

```json
{
  "stressWiper.images.noErrors": "C:\\Users\\You\\Pictures\\calm.png",
  "stressWiper.images.someErrors": "C:\\Users\\You\\Pictures\\stressed.png",
  "stressWiper.images.manyErrors": "C:\\Users\\You\\Pictures\\very-stressed.png",
  "stressWiper.sound.path": "C:\\Users\\You\\Audio\\smash.mp3"
}
```

If a setting is empty or invalid, Stress Wiper uses the bundled asset and shows a warning for unsupported paths.

## Development

```powershell
yarn install
yarn watch
```

Press `F5` in VS Code to launch an Extension Development Host. Use `yarn compile` to run a build and `yarn lint` to check the source.

## Disclaimer

Rights for bundled visual and audio assets belong to their respective owners.

If you are a rights holder and want an asset removed or replaced, please open an [issue](https://github.com/PluemDontKnowToCode/stress-wiper/issues).

## Author

Created by [ME](https://github.com/PluemDontKnowToCode).
