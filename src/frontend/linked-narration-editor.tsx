import { useState } from "react";
import type { LinkedNarrationEditRequestBody, ShellEditableFieldDto } from "../shared/shell-contracts.js";

interface LinkedNarrationEditorProps {
  readonly field: ShellEditableFieldDto;
  readonly link: NonNullable<ShellEditableFieldDto["linkedNarration"]>;
  readonly disabled: boolean;
  readonly onSave: (body: LinkedNarrationEditRequestBody) => void;
  readonly className?: string;
  readonly displayLabel?: string;
}

export function LinkedNarrationEditor({ field, link, disabled, onSave, className, displayLabel }: LinkedNarrationEditorProps) {
  const [narration, setNarration] = useState(field.value);
  const [scriptDrafts, setScriptDrafts] = useState<Record<string, string>>({});
  const original = field.value.trim();
  const matches = original ? link.sections.filter(({ text }) => text.includes(original)) : [];
  const match = matches.length === 1 && matches[0].text.indexOf(original) === matches[0].text.lastIndexOf(original)
    ? matches[0] : undefined;
  const sections = link.sections.map(({ kind, text }) => ({
    kind,
    text: scriptDrafts[kind] ?? (match?.kind === kind && narration !== field.value
      ? text.replace(original, () => narration.trim())
      : text)
  }));
  const changed = narration !== field.value || sections.some((section, index) => section.text !== link.sections[index].text);
  const id = `field-${field.path}`;

  return (
    <div className={className}>
      <label htmlFor={id}>{displayLabel ?? field.label}</label>
      <textarea id={id} aria-label={displayLabel ? field.label : undefined} value={narration} disabled={disabled} onChange={(event) => setNarration(event.currentTarget.value)} />
      {changed ? (
        <fieldset className="vc-linked-script-preview" disabled={disabled}>
          <legend>Linked script preview</legend>
          <p>{match ? "Review the script wording before saving." : "Update the linked script text to match the scene narration before saving."}</p>
          {sections.map((section) => {
            const sectionId = `${id}-${section.kind}`;
            return (
              <div key={section.kind}>
                <label htmlFor={sectionId}>{section.kind.replaceAll("_", " ")}</label>
                <textarea id={sectionId} value={section.text} onChange={(event) => {
                  const text = event.currentTarget.value;
                  setScriptDrafts({ ...scriptDrafts, [section.kind]: text });
                }} />
              </div>
            );
          })}
          <p>Saving creates a new version. Reapprove the Research Brief, Script, and Storyboard afterward.</p>
          <button type="button" onClick={() => onSave({
            stageId: "storyboard",
            kind: "linked_scene_narration",
            path: link.sceneId,
            expectedVersion: link.expectedVersion,
            value: { narration, sections }
          })}>Save narration and script</button>
        </fieldset>
      ) : null}
    </div>
  );
}
