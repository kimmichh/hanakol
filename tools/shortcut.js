// Writes the iPhone shortcut behind «نزّليها في الريمايندرز» as an unsigned file.
// .github/workflows/shortcut.yml signs it on a Mac; iPhones refuse an unsigned one.
// A "#heading" line becomes a reminder in the chosen list, and the lines after it go under it.
const fs = require('fs');

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function plist(v) {
  if (Array.isArray(v)) return `<array>${v.map(plist).join('')}</array>`;
  if (typeof v === 'boolean') return v ? '<true/>' : '<false/>';
  if (typeof v === 'number') return `<integer>${v}</integer>`;
  if (typeof v === 'string') return `<string>${esc(v)}</string>`;
  return `<dict>${Object.entries(v)
    .map(([k, x]) => `<key>${esc(k)}</key>${plist(x)}`)
    .join('')}</dict>`;
}

const id = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`,
  SPLIT = id(1),
  TITLE = id(2),
  HEADING = id(3),
  LOOP = id(4),
  IF = id(5);
const attach = Value => ({ Value, WFSerializationType: 'WFTextTokenAttachment' }),
  output = (OutputUUID, OutputName) => ({ Type: 'ActionOutput', OutputUUID, OutputName }),
  variable = VariableName => ({ Type: 'Variable', VariableName }),
  // a text field holding nothing but one variable
  text = v => ({
    Value: { string: '\ufffc', attachmentsByRange: { '{0, 1}': v } },
    WFSerializationType: 'WFTextTokenString',
  }),
  action = (name, params) => ({
    WFWorkflowActionIdentifier: 'is.workflow.actions.' + name,
    WFWorkflowActionParameters: params,
  });

const item = variable('Repeat Item');
const actions = [
  action('text.split', { UUID: SPLIT, text: attach({ Type: 'ExtensionInput' }), WFTextSeparator: 'New Lines' }),
  action('repeat.each', {
    GroupingIdentifier: LOOP,
    WFControlFlowMode: 0,
    WFInput: attach(output(SPLIT, 'Split Text')),
  }),
  action('conditional', {
    GroupingIdentifier: IF,
    WFControlFlowMode: 0,
    WFInput: { Type: 'Variable', Variable: attach(item) },
    WFCondition: 8, // begins with
    WFConditionalActionString: '#',
  }),
  action('text.replace', {
    UUID: TITLE,
    WFInput: text(item),
    WFReplaceTextFind: '#',
    WFReplaceTextReplace: '',
  }),
  action('addnewreminder', {
    UUID: HEADING,
    WFCalendarItemTitle: text(output(TITLE, 'Updated Text')),
    WFAlertEnabled: 'No Alert',
  }),
  action('setvariable', { WFVariableName: 'Section', WFInput: attach(output(HEADING, 'New Reminder')) }),
  action('conditional', { GroupingIdentifier: IF, WFControlFlowMode: 1 }),
  action('addnewreminder', {
    WFCalendarItemTitle: text(item),
    WFCalendarDescriptor: attach(variable('Section')),
    WFAlertEnabled: 'No Alert',
  }),
  action('conditional', { GroupingIdentifier: IF, WFControlFlowMode: 2 }),
  action('repeat.each', { GroupingIdentifier: LOOP, WFControlFlowMode: 2 }),
];

const shortcut = {
  WFWorkflowActions: actions,
  WFWorkflowClientVersion: '2302.0.4',
  WFWorkflowHasShortcutInputVariables: true,
  WFWorkflowIcon: { WFWorkflowIconGlyphNumber: 59511, WFWorkflowIconStartColor: 4251333119 },
  // asked once, when the shortcut is added
  WFWorkflowImportQuestions: [
    {
      ActionIndex: actions.findIndex(a => a.WFWorkflowActionParameters.UUID === HEADING),
      Category: 'Parameter',
      ParameterKey: 'WFCalendarDescriptor',
      Text: 'تنزل في أنهي ليستة؟',
    },
  ],
  WFWorkflowInputContentItemClasses: ['WFStringContentItem'],
  WFWorkflowMinimumClientVersion: 900,
  WFWorkflowMinimumClientVersionString: '900',
  WFWorkflowTypes: ['ActionExtension'],
};

fs.writeFileSync(
  process.argv[2],
  `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">${plist(shortcut)}</plist>
`,
);
