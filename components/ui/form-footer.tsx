interface FormFooterProps {
  saving: boolean;
  submitLabel: string;
  onCancel: () => void;
}

export function FormFooter({ saving, submitLabel, onCancel }: FormFooterProps) {
  return (
    <div className="flex flex-wrap justify-end gap-2 pt-1">
      <button type="button" className="btn-secondary" onClick={onCancel}>
        Cancel
      </button>
      <button type="submit" className="btn-primary" disabled={saving}>
        {saving ? "Saving…" : submitLabel}
      </button>
    </div>
  );
}
