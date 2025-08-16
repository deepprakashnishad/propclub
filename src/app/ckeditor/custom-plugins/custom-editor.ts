import { ClassicEditor as ClassicEditorBase } from '@ckeditor/ckeditor5-editor-classic';
import { Essentials } from '@ckeditor/ckeditor5-essentials';
import { Bold, Italic, Heading } from '@ckeditor/ckeditor5-basic-styles';
import { Link } from '@ckeditor/ckeditor5-link';
import { List } from '@ckeditor/ckeditor5-list';
import { Image, ImageUpload, ImageToolbar, ImageStyle } from '@ckeditor/ckeditor5-image';
import { SimpleUploadAdapter } from '@ckeditor/ckeditor5-upload';
import { Paragraph } from '@ckeditor/ckeditor5-paragraph';
import { Undo } from '@ckeditor/ckeditor5-undo';
import { HtmlEmbed } from '@ckeditor/ckeditor5-html-embed';
import WrapDivPlugin from './wrap-div-plugin';

export default class CustomEditor extends ClassicEditorBase {
    public static override builtinPlugins = [
        Essentials,
        Bold,
        Italic,
        Heading,
        Link,
        List,
        Image,
        ImageUpload,
        ImageToolbar,
        ImageStyle,
        SimpleUploadAdapter,
        Paragraph,
        Undo,
        HtmlEmbed,
        WrapDivPlugin
    ];

    public static override defaultConfig = {
        toolbar: {
            items: [
                'heading', '|',
                'bold', 'italic', 'link', '|',
                'bulletedList', 'numberedList', '|',
                'imageUpload', '|',
                'undo', 'redo', '|',
                'highlight', 'note', 'important'
            ]
        },
        ui: {
            viewportOffset: { top: 50 },
            poweredBy: {
                forceVisible: false
            }
        },
        image: {
            toolbar: [
                'imageTextAlternative',
                'toggleImageCaption',
                'imageStyle:inline',
                'imageStyle:block',
                'imageStyle:side'
            ]
        },
        simpleUpload: {
            uploadUrl: 'https://your-upload-endpoint.com',
            headers: {
                'Authorization': 'Bearer your-token-here'
            }
        },
        htmlSupport: {
            allow: [
                {
                    name: 'div',
                    classes: ['highlight', 'note', 'important']
                }
            ]
        },
        shouldNotGroupWhenFull: true
    };
}