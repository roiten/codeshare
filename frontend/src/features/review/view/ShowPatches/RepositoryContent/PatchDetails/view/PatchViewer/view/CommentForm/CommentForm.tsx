import { useState } from "react";
import styles from "../../PatchViewer.module.css";

type CommentFormProps = {
  onSave: (value: string) => void;
  onCancel: () => void;
  isSaving?: boolean;
}

function CommentForm({ onSave, onCancel, isSaving = false }: CommentFormProps) {
  const [text, setText] = useState("");

  return (
    <form
      className={styles.commentForm}
      onSubmit={(event) => {
        event.preventDefault();
        onSave(text);
      }}
    >
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Write a review comment..."
        autoFocus
        disabled={isSaving}
      />
      <div>
        <button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onCancel} disabled={isSaving}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export { CommentForm };