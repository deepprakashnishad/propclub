// src/app/editor/editor.component.ts
import { Component, OnDestroy, OnInit, Input, ViewChild, ElementRef } from '@angular/core';
import { Editor, JSONContent } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Heading from '@tiptap/extension-heading';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import BulletList from '@tiptap/extension-bullet-list';
import ListItem from '@tiptap/extension-list-item';
import Blockquote from '@tiptap/extension-blockquote';
import CodeBlock from '@tiptap/extension-code-block';

import { ContentService } from './content.service';
import { AiService } from './ai.service';
import sanitizeHtml from 'sanitize-html';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './editor.component.html',
  styleUrls: ['./editor.component.scss']
})
export class EditorComponent implements OnInit, OnDestroy {
  @Input() draftId?: string | null; // optional: load existing draft
  editor: Editor | null = null;
  previewMode = false;
  loading = false;
  savedMessage = '';

  @ViewChild('editorContainer', { static: true }) editorContainer!: ElementRef;

  // Optional metadata fields to show above editor
  title = '';
  subject = '';
  topic = '';
  level = 1;

  constructor(private contentService: ContentService, private aiService: AiService) {}

  ngOnInit(): void {
    this.editor = new Editor({
      element: this.editorContainer.nativeElement,   // 👈 mount tiptap to div
      extensions: [
        StarterKit,
      ],
      content: '<p>Hello World!</p>'
    });
    if (this.draftId) {
      this.loadDraft(this.draftId);
    } else {
      // if you want to pre-populate with a template:
      this.setInitialTemplate();
    }
  }

  initEditor() {
    this.editor = new Editor({
      extensions: [
        StarterKit,
        Heading.configure({ levels: [1, 2, 3] }),
        Image,
        Placeholder.configure({
          placeholder: 'Write an explanation or drop an image…'
        }),
        BulletList,
        ListItem,
        Blockquote,
        CodeBlock
      ],
      content: `<h1>${this.title || 'New Lesson'}</h1><p>Start writing here...</p>`,
      onUpdate: ({ editor }) => {
        // optional autosave or UI updates
      }
    });
  }

  setInitialTemplate() {
    if (!this.editor) return;
    const seedHtml = `
      <h1>${this.title || 'Concept title'}</h1>
      <p>Short explanation for kids (8–11) — use examples and analogies.</p>
      <h2>Key points</h2>
      <ul><li>Point 1</li><li>Point 2</li></ul>
      <h2>Activities</h2>
      <p>Hands-on idea...</p>
    `;
    this.editor.commands.setContent(seedHtml);
  }

  async loadDraft(id: string) {
    this.loading = true;
    try {
      const res = await this.contentService.loadDraft(id).toPromise();
      this.title = res.title || this.title;
      this.subject = res.subject || this.subject;
      this.topic = res.topic || this.topic;
      this.level = res.level || this.level;
      if (this.editor) {
        // Use sanitized HTML to prevent any injected scripts
        const safe = sanitizeHtml(res.html || res.contentHtml || '<p></p>', {
          allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img'])
        });
        this.editor.commands.setContent(safe);
      }
    } catch (err) {
      console.error('Failed to load draft', err);
    } finally {
      this.loading = false;
    }
  }

  async saveDraft() {
    if (!this.editor) return;
    this.loading = true;
    try {
      const html = this.editor.getHTML();
      const json = this.editor.getJSON(); // structured content
      const payload = {
        id: this.draftId,
        title: this.title,
        subject: this.subject,
        topic: this.topic,
        level: this.level,
        html,
        json
      };
      const result = await this.contentService.saveDraft(payload).toPromise();
      this.savedMessage = 'Saved';
      setTimeout(() => (this.savedMessage = ''), 2500);
      if (!this.draftId) this.draftId = result.id;
    } catch (err) {
      console.error('save failed', err);
    } finally {
      this.loading = false;
    }
  }

  // AI actions

  async refineSelection() {
    if (!this.editor) return;
    const selectionHtml = this.editor.getHTML(); // you can extract selected text if needed
    this.loading = true;
    try {
      const refined = await this.aiService.refineText({ html: selectionHtml, level: this.level }).toPromise();
      // Replace entire content or selection — here we replace whole content for simplicity
      this.editor.commands.setContent(refined.html);
    } catch (err) {
      console.error(err);
    } finally {
      this.loading = false;
    }
  }

  async generateExamples() {
    if (!this.editor) return;
    const json = this.editor.getJSON();
    this.loading = true;
    try {
      // send the current concept JSON to backend Stage-2 generator
      const res = await this.aiService.generateExamples({ contentJson: json, level: this.level }).toPromise();
      // res.examplesHtml could be returned, or res.examplePrompts; here we append example paragraphs
      const appendHtml = res.examplesHtml || (res.examples || []).map((ex: string) => `<p>${ex}</p>`).join('');
      this.editor.commands.insertContent(`<h2>Examples</h2>${appendHtml}`);
    } catch (err) {
      console.error(err);
    } finally {
      this.loading = false;
    }
  }

  async generateImagePromptsForContent() {
    if (!this.editor) return;
    const json = this.editor.getJSON();
    this.loading = true;
    try {
      const stage2like = this.transformEditorJsonToStage2(json); // helper below
      const res = await this.aiService.generateImagePrompts({ stage2Output: stage2like, level: this.level }).toPromise();
      // show the results in a sidebar or append at end
      const promptsList = (res.imagePrompts || []).map((p: any) => `<li><code>${p.prompt}</code></li>`).join('');
      this.editor.commands.insertContent(`<h2>Generated image prompts</h2><ul>${promptsList}</ul>`);
    } catch (err) {
      console.error(err);
    } finally {
      this.loading = false;
    }
  }

  transformEditorJsonToStage2(json: JSONContent) {
    // Simple heuristic to create a Stage-2-like object from editor JSON
    // You may replace with smarter extraction based on blocks
    const textContent = (this.editor) ? this.editor.getText() : '';
    // try to extract first heading and first paragraph
    const heading = (json && json.content && json.content[0] && (json.content[0] as any).type === 'heading') ? (json.content[0] as any).content?.[0]?.text : 'Concept';
    const para = (json && json.content && json.content[1] && (json.content[1] as any).type === 'paragraph') ? (json.content[1] as any).content?.[0]?.text : textContent;
    return {
      conceptTitle: heading || 'Concept',
      detailedExplanation: para || textContent,
      keyPoints: [],
      analogy: '',
      funFact: '',
      storyboardHints: []
    };
  }

  getHtmlForPreview() {
    return this.editor ? this.editor.getHTML() : '';
  }

  togglePreview() {
    this.previewMode = !this.previewMode;
  }

  ngOnDestroy(): void {
    this.editor?.destroy();
  }
}
