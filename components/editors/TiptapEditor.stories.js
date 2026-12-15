import { ref } from 'vue';
import TiptapEditor from './TiptapEditor.vue';

export default {
  title: 'Components/Editors/Tiptap Editor',
  component: TiptapEditor,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Rich-text editor built on **Tiptap v3** (MIT licence, free for commercial use). Bubble menus are positioned with Floating UI.',
      },
    },
  },
  argTypes: {
    modelValue: { control: 'text' },
    height: { control: 'number' },
    editable: { control: 'boolean' },
    placeholder: { control: 'text' },
    features: { control: 'object' },
    showWordCount: { control: 'boolean' },
    voiceInput: { control: 'boolean' },
    tildaRefine: { control: 'boolean' },
  },
};

const SAMPLE_CONTENT = `
  <h2>Welcome to Tiptap</h2>
  <p>This is a fully <strong>configurable</strong> WYSIWYG editor built on <em>Tiptap</em> — no expensive licence required.</p>
  <p>You can control exactly which toolbar groups appear using the <code>features</code> prop.</p>
  <ul>
    <li>Bold, italic, underline, strikethrough</li>
    <li>Headings (H1–H4)</li>
    <li>Text alignment</li>
    <li>Bullet and numbered lists</li>
    <li>Hyperlinks</li>
    <li>Tables</li>
    <li>Fullscreen mode</li>
  </ul>
`.trim();

// ── Wrapper that wires v-model so the editor stays live in Storybook ──
const Template = (args) => ({
  components: { TiptapEditor },
  setup() {
    const content = ref(args.modelValue ?? SAMPLE_CONTENT);
    return { args, content };
  },
  template: `
    <div style="max-width: 860px; margin: 24px auto; font-family: sans-serif;">
      <TiptapEditor
        v-bind="args"
        v-model="content"
      />
      <details style="margin-top: 16px; font-size: 12px; color: #6b7280;">
        <summary style="cursor: pointer; user-select: none;">View HTML output</summary>
        <pre style="background:#f3f4f6; padding:12px; border-radius:4px; overflow:auto; margin-top:8px;">{{ content }}</pre>
      </details>
    </div>
  `,
});

// ── Stories ────────────────────────────────────────────────────────

/** All features enabled — mirrors the TinyMCE default story */
export const Default = Template.bind({});
Default.args = {
  modelValue: SAMPLE_CONTENT,
  height: 300,
  editable: true,
  placeholder: 'Start typing…',
  features: {}, // empty = all defaults on
};
Default.storyName = 'Default (all features)';

/** Text formatting only — useful for simple comment fields */
export const FormattingOnly = Template.bind({});
FormattingOnly.args = {
  modelValue: '<p>Just <strong>bold</strong>, <em>italic</em>, <u>underline</u> and <s>strikethrough</s>.</p>',
  height: 200,
  features: {
    history: true,
    formatting: true,
    headings: false,
    alignment: false,
    lists: false,
    links: false,
    tables: false,
    fullscreen: false,
  },
};
FormattingOnly.storyName = 'Formatting only';

/** Full editor minus tables */
export const NoTables = Template.bind({});
NoTables.args = {
  modelValue: SAMPLE_CONTENT,
  height: 300,
  features: {
    tables: false,
    fullscreen: false,
  },
};
NoTables.storyName = 'No tables';

/** Minimal — headings + formatting + lists, no links or tables */
export const Minimal = Template.bind({});
Minimal.args = {
  modelValue: '<h3>Minimal editor</h3><p>Headings, formatting and lists only.</p>',
  height: 250,
  features: {
    history: true,
    formatting: true,
    headings: true,
    alignment: false,
    lists: true,
    links: false,
    tables: false,
    fullscreen: false,
  },
};
Minimal.storyName = 'Minimal';

/** Read-only — renders content without any editing capability */
export const ReadOnly = Template.bind({});
ReadOnly.args = {
  modelValue: SAMPLE_CONTENT,
  height: 300,
  editable: false,
  features: {}, // toolbar is hidden when editable is false
};
ReadOnly.storyName = 'Read-only';

/** Custom toolbar slot — demonstrates injecting extra buttons that call Vue actions */
export const CustomToolbar = (args) => ({
  components: { TiptapEditor },
  setup() {
    const content = ref(args.modelValue ?? SAMPLE_CONTENT);
    const saved = ref(false);

    const handleSave = (editor) => {
      // Example: call any Vue action here — API call, emit, store dispatch, etc.
      console.log('Saved HTML:', editor.getHTML());
      saved.value = true;
      setTimeout(() => { saved.value = false; }, 2000);
    };

    const handleClear = (editor) => {
      editor.chain().focus().clearContent().run();
    };

    return { args, content, saved, handleSave, handleClear };
  },
  template: `
    <div style="max-width: 860px; margin: 24px auto; font-family: sans-serif;">
      <TiptapEditor v-bind="args" v-model="content">
        <template #toolbar-actions="{ editor }">
          <button
            style="display:inline-flex;align-items:center;gap:5px;padding:0 10px;height:28px;border-radius:6px;border:1px solid #e5e7eb;background:white;font-size:12px;font-weight:500;cursor:pointer;color:#374151;"
            @mousedown.prevent="handleSave(editor)"
          >
            {{ saved ? '✓ Saved' : 'Save draft' }}
          </button>
          <button
            style="display:inline-flex;align-items:center;gap:5px;padding:0 10px;height:28px;border-radius:6px;border:1px solid #fecaca;background:#fff5f5;font-size:12px;font-weight:500;cursor:pointer;color:#dc2626;margin-left:4px;"
            @mousedown.prevent="handleClear(editor)"
          >
            Clear
          </button>
        </template>
      </TiptapEditor>
      <details style="margin-top: 16px; font-size: 12px; color: #6b7280;">
        <summary style="cursor: pointer; user-select: none;">View HTML output</summary>
        <pre style="background:#f3f4f6; padding:12px; border-radius:4px; overflow:auto; margin-top:8px;">{{ content }}</pre>
      </details>
    </div>
  `,
});
CustomToolbar.args = {
  modelValue: SAMPLE_CONTENT,
  height: 300,
  editable: true,
  placeholder: 'Start typing…',
  features: {},
};
CustomToolbar.storyName = 'Custom toolbar slot';

/** Speech — dictation mic in the editor box (voiceInput prop). Uses the Web Speech API; hidden in unsupported browsers */
export const Speech = Template.bind({});
Speech.args = {
  modelValue: SAMPLE_CONTENT,
  height: 300,
  editable: true,
  placeholder: 'Start typing or press the mic to dictate…',
  features: {},
  voiceInput: true,
};
Speech.storyName = 'Speech';
Speech.parameters = {
  docs: {
    description: {
      story: 'Set `voice-input` to show the VoiceInput microphone in the bottom-right of the editor box, as in Perspective: `<TiptapEditor v-model="html" voice-input />`. Click it and speak — finished phrases are inserted at the cursor. Uses the Web Speech API (Chrome, Edge and Safari); the mic is hidden in unsupported browsers and when the editor is read-only.',
    },
  },
};
/** TildaRefine — purple frame + the TILDA refine button and prompt (tildaRefine prop) */
export const TildaRefine = (args) => ({
  components: { TiptapEditor },
  setup() {
    const content = ref(args.modelValue ?? SAMPLE_CONTENT);

    // Example: send instruction + html to TILDA, update content, then close()
    const handleRefine = ({ instruction, html }) => {
      console.log('Refining with instruction:', instruction, html);
    };

    return { args, content, handleRefine };
  },
  template: `
    <div style="max-width: 860px; margin: 24px auto; font-family: sans-serif;">
      <!-- Tilda purple (Perspective tilda--base #9d32e6) for the outline + focus ring -->
      <TiptapEditor
        v-bind="args"
        v-model="content"
        style="--te-border:#9d32e6;--te-accent:#9d32e6;--te-accent-dark:#7e28b8;--te-accent-bg:#f5ebfd;--te-accent-bg2:#ebd6fa;--te-accent-ring:rgba(157,50,230,0.15);--te-accent-cell:rgba(157,50,230,0.06);--te-accent-border:rgba(157,50,230,0.25);"
        @on-tilda-refine="handleRefine"
      />

      <details style="margin-top: 16px; font-size: 12px; color: #6b7280;">
        <summary style="cursor: pointer; user-select: none;">View HTML output</summary>
        <pre style="background:#f3f4f6; padding:12px; border-radius:4px; overflow:auto; margin-top:8px;">{{ content }}</pre>
      </details>
    </div>
  `,
});
TildaRefine.args = {
  modelValue: SAMPLE_CONTENT,
  height: 300,
  editable: true,
  placeholder: 'Start typing…',
  features: {},
  tildaRefine: true,
};
TildaRefine.storyName = 'TildaRefine';
