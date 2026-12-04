# [Unreleased]

### Changed
- Designer: add IDE documentation and README examples for registering and looking up templates, opening and closing bound dialogs, and handling message-box responses. The named exports and their signatures are unchanged (e.g. `showDialog(name, draft, onSubmit, onError, validate)` before and after); no migration is required.
- Designer: document the shared core exports, explicit namespace installation, latest-instance lookup, workbook ownership, initialization, file calls and event subscriptions (IDE documentation and README). The API remains unchanged, e.g. `new Designer(host, config?, spread?, spreadOptions?)`, `findControl(host)` and `designer.bind(event, callback)` have the same signatures before and after; no new migration is required.
- Designer: document ribbon and command configuration, including the merge rules, custom command callbacks, list types and file-code enumeration. Before/after: `new Designer(host, config)`, `designer.setConfig(config)` and `designer.executeCommand(name, propertyName?, value?)` retain the same contracts; no migration is required.
