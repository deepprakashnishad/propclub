// wrap-div-plugin.ts
import { Plugin } from '@ckeditor/ckeditor5-core';
import { ButtonView } from '@ckeditor/ckeditor5-ui';

export default class WrapDivPlugin extends Plugin {
    static get pluginName() {
        return 'WrapDivPlugin';
    }

    static get requires() {
        return [] as const; // Add any required plugins if needed
    }

    init() {
        const editor = this.editor;

        // Add text-only buttons
        this.createTextButton('highlight', 'HIGHLIGHT');
        this.createTextButton('note', 'NOTE');
        this.createTextButton('important', 'IMPORTANT');
    }

    private createTextButton(commandName: string, label: string) {
        const editor = this.editor;

        editor.ui.componentFactory.add(commandName, locale => {
            const buttonView = new ButtonView(locale);
            const command = editor.commands.get(commandName);

            buttonView.set({
                label,
                withText: true,
                tooltip: true,
                isToggleable: true,
                class: 'ck-text-button'
            });

            buttonView.on('execute', () => {
                editor.execute(commandName);
                editor.editing.view.focus();
            });

            buttonView.bind('isOn').to(command, 'value', (value: unknown) => !!value);
            buttonView.bind('isEnabled').to(command, 'isEnabled');

            return buttonView;
        });
    }
}